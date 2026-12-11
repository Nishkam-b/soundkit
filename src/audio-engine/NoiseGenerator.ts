import type { NoiseColor } from '@/types/sound';
import { createRng } from './SeededRandom';

/**
 * Generates deterministic mono noise samples (white, pink, or brown) using a seeded PRNG.
 */
export function generateNoiseSamples(
  length: number,
  color: NoiseColor,
  seed: number
): Float32Array {
  const out = new Float32Array(length);
  const rng = createRng(seed);

  if (color === 'white') {
    for (let i = 0; i < length; i++) {
      out[i] = rng.next() * 2 - 1;
    }
    return out;
  }

  if (color === 'pink') {
    // Paul Kellet's refined pink noise filter
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = rng.next() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
      out[i] = Math.max(-1, Math.min(1, sample));
    }
    return out;
  }

  // Brown (Brownian) noise
  let lastOut = 0;
  for (let i = 0; i < length; i++) {
    const white = rng.next() * 2 - 1;
    lastOut = (lastOut + 0.02 * white) / 1.02;
    out[i] = Math.max(-1, Math.min(1, lastOut * 3.2));
  }
  return out;
}

export function createNoiseBuffer(
  ctx: BaseAudioContext,
  duration: number,
  color: NoiseColor,
  seed: number,
  stereo = true
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.max(1, Math.ceil(duration * sampleRate));
  const channels = stereo ? 2 : 1;
  const buffer = ctx.createBuffer(channels, frameCount, sampleRate);

  const left = generateNoiseSamples(frameCount, color, seed);
  buffer.copyToChannel(left as Float32Array<ArrayBuffer>, 0);

  if (stereo) {
    // Independent decorrelated right channel derived deterministically from seed
    const right = generateNoiseSamples(frameCount, color, seed + 7919);
    buffer.copyToChannel(right as Float32Array<ArrayBuffer>, 1);
  }

  return buffer;
}

export function createNoiseSource(
  ctx: BaseAudioContext,
  duration: number,
  color: NoiseColor,
  seed: number,
  stereo = true
): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, duration, color, seed, stereo);
  return src;
}
