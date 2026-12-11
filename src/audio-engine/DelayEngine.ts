export interface DelayConfig {
  delayTime: number; // seconds (0.01..1.5)
  feedback: number; // 0..0.85
  wetMix: number; // 0..1
  dampingFreq?: number; // Hz
}

export function createDelayBus(
  ctx: BaseAudioContext,
  destination: AudioNode,
  config: DelayConfig
): { input: GainNode } {
  const input = ctx.createGain();
  const dryGain = ctx.createGain();
  const wetGain = ctx.createGain();

  const wet = Math.max(0, Math.min(1, config.wetMix));
  dryGain.gain.value = 1;
  wetGain.gain.value = wet;

  input.connect(dryGain);
  dryGain.connect(destination);

  if (wet > 0.005) {
    const delayNode = ctx.createDelay(2.0);
    delayNode.delayTime.value = Math.max(0.01, Math.min(1.5, config.delayTime));

    const feedbackGain = ctx.createGain();
    feedbackGain.gain.value = Math.max(0, Math.min(0.85, config.feedback));

    const damping = ctx.createBiquadFilter();
    damping.type = 'lowpass';
    damping.frequency.value = config.dampingFreq ?? 3200;

    input.connect(delayNode);
    delayNode.connect(damping);
    damping.connect(feedbackGain);
    feedbackGain.connect(delayNode);

    damping.connect(wetGain);
    wetGain.connect(destination);
  }

  return { input };
}
