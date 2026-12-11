export interface PeakAnalysis {
  peakLinear: number;
  peakDb: number;
  clippedSamples: number;
  rmsDb: number;
}

export function analyzeAudioBuffer(buffer: AudioBuffer): PeakAnalysis {
  let peakLinear = 0;
  let clippedSamples = 0;
  let sumSq = 0;
  let totalSamples = 0;

  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      if (abs > peakLinear) peakLinear = abs;
      if (abs >= 0.999) clippedSamples++;
      sumSq += data[i] * data[i];
      totalSamples++;
    }
  }

  const peakDb = peakLinear > 1e-8 ? 20 * Math.log10(peakLinear) : -120;
  const rms = totalSamples > 0 ? Math.sqrt(sumSq / totalSamples) : 0;
  const rmsDb = rms > 1e-8 ? 20 * Math.log10(rms) : -120;

  return { peakLinear, peakDb, clippedSamples, rmsDb };
}

/**
 * Removes DC offset, applies micro edge fades (prevents start/end clicks),
 * soft-limits peaks > 0.99, and optionally normalizes to targetPeakDb.
 */
export function processAndNormalizeBuffer(
  buffer: AudioBuffer,
  options: {
    normalize: boolean;
    targetPeakDb?: number;
    fadeEdgeMs?: number;
  }
): PeakAnalysis {
  const sampleRate = buffer.sampleRate;
  const fadeSamples = Math.min(
    Math.floor(buffer.length / 4),
    Math.max(16, Math.floor(((options.fadeEdgeMs ?? 4) / 1000) * sampleRate))
  );

  // 1. Remove DC offset & apply clean fade-in/fade-out edges
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    let mean = 0;
    for (let i = 0; i < data.length; i++) {
      mean += data[i];
    }
    mean /= Math.max(1, data.length);

    for (let i = 0; i < data.length; i++) {
      data[i] -= mean;
    }

    for (let i = 0; i < fadeSamples; i++) {
      const gainIn = i / fadeSamples;
      const gainOut = i / fadeSamples;
      data[i] *= gainIn;
      data[data.length - 1 - i] *= gainOut;
    }
  }

  // 2. Measure peak and normalize or apply safety ceiling
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < data.length; i++) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
    }
  }

  const targetDb = options.targetPeakDb ?? -1.0;
  const targetLinear = Math.pow(10, targetDb / 20);

  if (peak > 1e-6) {
    const scale = options.normalize
      ? targetLinear / peak
      : peak > 0.98
        ? 0.98 / peak
        : 1;

    if (Math.abs(scale - 1) > 1e-4) {
      for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
        const data = buffer.getChannelData(ch);
        for (let i = 0; i < data.length; i++) {
          // Soft ceiling guard
          const scaled = data[i] * scale;
          data[i] = Math.max(-0.995, Math.min(0.995, scaled));
        }
      }
    }
  }

  return analyzeAudioBuffer(buffer);
}
