import { createRng } from './SeededRandom';

export interface ReverbConfig {
  decaySeconds: number;
  damping?: number; // 0..1 (higher = darker tail)
  preDelaySeconds?: number;
  wetMix: number; // 0..1
  seed: number;
}

/**
 * Generates a deterministic stereo impulse response for ConvolverNode.
 */
export function createImpulseResponse(
  ctx: BaseAudioContext,
  decaySeconds: number,
  damping = 0.45,
  preDelaySeconds = 0.012,
  seed = 4242
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const totalSec = Math.max(0.15, Math.min(8.0, decaySeconds + preDelaySeconds));
  const length = Math.ceil(totalSec * sampleRate);
  const preDelaySamples = Math.floor(Math.max(0, preDelaySeconds) * sampleRate);
  const channels = 2;
  const buffer = ctx.createBuffer(channels, length, sampleRate);

  const dampAlpha = Math.max(0.05, Math.min(0.95, 1 - damping * 0.75));

  for (let ch = 0; ch < channels; ch++) {
    const data = buffer.getChannelData(ch);
    const rng = createRng(seed + ch * 1337);
    let lp = 0;

    for (let i = preDelaySamples; i < length; i++) {
      const t = (i - preDelaySamples) / sampleRate;
      const env = Math.exp((-3.8 * t) / Math.max(0.1, decaySeconds));
      // Early reflection density boost in first 45ms
      const earlyBoost = t < 0.045 ? 1.35 : 1.0;
      const white = rng.next() * 2 - 1;
      lp = lp + dampAlpha * (white - lp);
      data[i] = lp * env * earlyBoost * 0.55;
    }
  }

  return buffer;
}

export function createReverbBus(
  ctx: BaseAudioContext,
  destination: AudioNode,
  config: ReverbConfig
): { input: GainNode; wetGain: GainNode; dryGain: GainNode } {
  const input = ctx.createGain();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();

  const wet = Math.max(0, Math.min(1, config.wetMix));
  dryGain.gain.value = 1 - wet * 0.35;
  wetGain.gain.value = wet;

  input.connect(dryGain);
  dryGain.connect(destination);

  if (wet > 0.005) {
    const convolver = ctx.createConvolver();
    convolver.normalize = true;
    convolver.buffer = createImpulseResponse(
      ctx,
      config.decaySeconds,
      config.damping ?? 0.45,
      config.preDelaySeconds ?? 0.012,
      config.seed
    );
    input.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(destination);
  }

  return { input, wetGain, dryGain };
}
