import { describe, expect, it } from 'vitest';
import {
  parseRecipeJson,
  serializeRecipeJson,
  validateRecipe,
} from '../RecipeValidator';
import { generateNoiseSamples } from '../NoiseGenerator';
import { processAndNormalizeBuffer, analyzeAudioBuffer } from '../AudioNormalizer';
import { encodePcmWav, parseWavHeader } from '../WAVEncoder';
import { createBitcrushCurve, createDistortionCurve } from '../DistortionEngine';
import type { SoundRecipe } from '@/types/sound';

const SAMPLE_RECIPE: SoundRecipe = {
  id: 'cinematic_whoosh_001',
  name: 'Cinematic Whoosh',
  category: 'cinematic',
  soundType: 'whoosh',
  description: 'Layered cinematic air sweep with sub swell and shimmer.',
  tags: ['whoosh', 'cinematic', 'transition'],
  engine: 'procedural',
  version: 1,
  duration: 1.5,
  seed: 12345,
  parameters: {
    intensity: 70,
    pitch: 55,
    reverb: 45,
    stereoWidth: 75,
    brightness: 65,
    noiseAmount: 80,
    sweepDirection: 'forward',
  },
  layers: [
    { type: 'filtered_noise', role: 'air_sweep' },
    { type: 'oscillator', waveform: 'sine', role: 'sub_bass' },
    { type: 'noise_burst', role: 'transient' },
    { type: 'reverb', role: 'spatial_tail' },
  ],
};

function createMockAudioBuffer(channelsData: Float32Array[], sampleRate: number): AudioBuffer {
  const length = channelsData[0].length;
  return {
    sampleRate,
    length,
    duration: length / sampleRate,
    numberOfChannels: channelsData.length,
    getChannelData: (ch: number) => channelsData[ch],
    copyFromChannel: () => {},
    copyToChannel: () => {},
  } as unknown as AudioBuffer;
}

describe('RecipeValidator', () => {
  it('validates a well-formed recipe', () => {
    const res = validateRecipe(SAMPLE_RECIPE);
    expect(res.valid).toBe(true);
    expect(res.errors).toHaveLength(0);
    expect(res.sanitized?.duration).toBe(1.5);
    expect(res.sanitized?.seed).toBe(12345);
  });

  it('rejects out-of-range duration and too many layers', () => {
    const bad = {
      ...SAMPLE_RECIPE,
      duration: 99,
      layers: Array.from({ length: 30 }, () => ({
        type: 'oscillator',
        role: 'tone',
      })),
    };
    const res = validateRecipe(bad);
    expect(res.valid).toBe(false);
    expect(res.errors.length).toBeGreaterThanOrEqual(2);
  });

  it('clamps parameters and strips non-JSON / unknown properties safely', () => {
    const json = JSON.stringify({
      ...SAMPLE_RECIPE,
      parameters: { intensity: 999, pitch: -40, reverb: 45 },
      maliciousScript: 'alert(1)',
    });
    const res = parseRecipeJson(json);
    expect(res.valid).toBe(true);
    expect(res.sanitized?.parameters.intensity).toBe(100);
    expect(res.sanitized?.parameters.pitch).toBe(0);
    expect((res.sanitized as unknown as Record<string, unknown>).maliciousScript).toBeUndefined();
  });

  it('round-trips JSON cleanly', () => {
    const serialized = serializeRecipeJson(SAMPLE_RECIPE);
    const parsed = parseRecipeJson(serialized);
    expect(parsed.valid).toBe(true);
    expect(parsed.sanitized?.name).toBe('Cinematic Whoosh');
  });
});

describe('NoiseGenerator determinism', () => {
  it('produces identical samples for the same seed across white, pink and brown', () => {
    for (const color of ['white', 'pink', 'brown'] as const) {
      const a = generateNoiseSamples(1024, color, 98765);
      const b = generateNoiseSamples(1024, color, 98765);
      const c = generateNoiseSamples(1024, color, 11111);
      expect(Array.from(a)).toEqual(Array.from(b));
      expect(Array.from(a)).not.toEqual(Array.from(c));
    }
  });

  it('stays within [-1, 1] bounds', () => {
    for (const color of ['white', 'pink', 'brown'] as const) {
      const buf = generateNoiseSamples(4096, color, 555);
      for (let i = 0; i < buf.length; i++) {
        expect(buf[i]).toBeGreaterThanOrEqual(-1);
        expect(buf[i]).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('AudioNormalizer', () => {
  it('normalizes peaks to target dBFS without clipping and fades edges cleanly', () => {
    const sr = 48000;
    const len = 4800; // 0.1s
    const ch0 = new Float32Array(len);
    const ch1 = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      ch0[i] = 0.25 * Math.sin((2 * Math.PI * 440 * i) / sr);
      ch1[i] = 0.2 * Math.sin((2 * Math.PI * 440 * i) / sr);
    }
    const buf = createMockAudioBuffer([ch0, ch1], sr);
    const stats = processAndNormalizeBuffer(buf, {
      normalize: true,
      targetPeakDb: -1.0,
      fadeEdgeMs: 4,
    });

    expect(stats.peakDb).toBeGreaterThan(-1.2);
    expect(stats.peakDb).toBeLessThanOrEqual(-0.9);
    expect(stats.clippedSamples).toBe(0);
    expect(Math.abs(ch0[0])).toBeLessThan(0.001);
    expect(Math.abs(ch0[len - 1])).toBeLessThan(0.001);
  });

  it('prevents clipping when normalize is false and input exceeds 1.0', () => {
    const sr = 44100;
    const ch0 = new Float32Array([0, 1.8, -1.7, 0.5, 0]);
    const buf = createMockAudioBuffer([ch0], sr);
    const stats = processAndNormalizeBuffer(buf, { normalize: false });
    expect(stats.peakLinear).toBeLessThanOrEqual(0.995);
    expect(analyzeAudioBuffer(buf).clippedSamples).toBe(0);
  });
});

describe('WAVEncoder', () => {
  it('encodes 16-bit stereo 48kHz WAV with exact header and byte length', () => {
    const frames = 480;
    const left = new Float32Array(frames).fill(0.5);
    const right = new Float32Array(frames).fill(-0.5);
    const ab = encodePcmWav([left, right], 48000, 16);
    expect(ab.byteLength).toBe(44 + frames * 2 * 2);

    const header = parseWavHeader(ab);
    expect(header.riff).toBe('RIFF');
    expect(header.wave).toBe('WAVE');
    expect(header.channels).toBe(2);
    expect(header.sampleRate).toBe(48000);
    expect(header.bitDepth).toBe(16);
    expect(header.dataBytes).toBe(frames * 4);
  });

  it('encodes 24-bit mono 44.1kHz WAV with exact header and byte length', () => {
    const frames = 441;
    const mono = new Float32Array(frames).fill(0.25);
    const ab = encodePcmWav([mono], 44100, 24);
    expect(ab.byteLength).toBe(44 + frames * 3);

    const header = parseWavHeader(ab);
    expect(header.channels).toBe(1);
    expect(header.sampleRate).toBe(44100);
    expect(header.bitDepth).toBe(24);
    expect(header.dataBytes).toBe(frames * 3);
  });
});

describe('DistortionEngine', () => {
  it('generates bounded curves for distortion and bitcrusher', () => {
    const dist = createDistortionCurve(40);
    const crush = createBitcrushCurve(4);
    expect(dist.length).toBe(2048);
    expect(crush.length).toBe(4096);
    for (let i = 0; i < dist.length; i++) {
      expect(dist[i]).toBeGreaterThanOrEqual(-1.05);
      expect(dist[i]).toBeLessThanOrEqual(1.05);
    }
  });
});
