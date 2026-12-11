export function createStereoSweepPanner(
  ctx: BaseAudioContext,
  startPan: number,
  endPan: number,
  startTime: number,
  duration: number
): StereoPannerNode {
  const panner = ctx.createStereoPanner();
  const s = Math.max(-1, Math.min(1, startPan));
  const e = Math.max(-1, Math.min(1, endPan));
  panner.pan.setValueAtTime(s, startTime);
  panner.pan.linearRampToValueAtTime(e, startTime + Math.max(0.01, duration));
  return panner;
}

export function createStaticPanner(
  ctx: BaseAudioContext,
  pan: number
): StereoPannerNode {
  const panner = ctx.createStereoPanner();
  panner.pan.value = Math.max(-1, Math.min(1, pan));
  return panner;
}
