import type { WaveformType } from '@/types/sound';

export interface OscSweepConfig {
  waveform: WaveformType;
  startFreq: number;
  endFreq: number;
  startTime: number;
  duration: number;
  curve?: 'exponential' | 'linear';
  detuneCents?: number;
}

export function createSweepOscillator(
  ctx: BaseAudioContext,
  config: OscSweepConfig
): OscillatorNode {
  const osc = ctx.createOscillator();
  osc.type = config.waveform;
  if (config.detuneCents) {
    osc.detune.setValueAtTime(config.detuneCents, config.startTime);
  }

  const fStart = Math.max(12, config.startFreq);
  const fEnd = Math.max(12, config.endFreq);
  const endTime = config.startTime + Math.max(0.01, config.duration);

  osc.frequency.setValueAtTime(fStart, config.startTime);
  if (config.curve === 'linear') {
    osc.frequency.linearRampToValueAtTime(fEnd, endTime);
  } else {
    osc.frequency.exponentialRampToValueAtTime(fEnd, endTime);
  }

  return osc;
}

export interface FmPairConfig {
  carrierWaveform: WaveformType;
  modulatorWaveform: WaveformType;
  carrierFreq: number;
  carrierEndFreq?: number;
  modFreq: number;
  modDepth: number;
  startTime: number;
  duration: number;
}

export function createFmPair(
  ctx: BaseAudioContext,
  config: FmPairConfig
): {
  carrier: OscillatorNode;
  modulator: OscillatorNode;
  modGain: GainNode;
} {
  const carrier = ctx.createOscillator();
  carrier.type = config.carrierWaveform;
  carrier.frequency.setValueAtTime(Math.max(15, config.carrierFreq), config.startTime);
  if (config.carrierEndFreq && config.carrierEndFreq !== config.carrierFreq) {
    carrier.frequency.exponentialRampToValueAtTime(
      Math.max(15, config.carrierEndFreq),
      config.startTime + Math.max(0.01, config.duration)
    );
  }

  const modulator = ctx.createOscillator();
  modulator.type = config.modulatorWaveform;
  modulator.frequency.setValueAtTime(Math.max(0.1, config.modFreq), config.startTime);

  const modGain = ctx.createGain();
  modGain.gain.setValueAtTime(config.modDepth, config.startTime);

  modulator.connect(modGain);
  modGain.connect(carrier.frequency);

  return { carrier, modulator, modGain };
}
