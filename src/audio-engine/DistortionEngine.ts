export function createDistortionCurve(driveAmount: number): Float32Array {
  const k = Math.max(0, driveAmount) * 2.5;
  const nSamples = 2048;
  const curve = new Float32Array(nSamples);
  const deg = Math.PI / 180;

  if (k < 0.01) {
    for (let i = 0; i < nSamples; i++) {
      curve[i] = (i * 2) / nSamples - 1;
    }
    return curve;
  }

  for (let i = 0; i < nSamples; i++) {
    const x = (i * 2) / nSamples - 1;
    curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
  }
  return curve;
}

export function createBitcrushCurve(bits: number): Float32Array {
  const safeBits = Math.max(2, Math.min(16, Math.round(bits)));
  const levels = Math.pow(2, safeBits);
  const nSamples = 4096;
  const curve = new Float32Array(nSamples);

  for (let i = 0; i < nSamples; i++) {
    const x = (i * 2) / nSamples - 1;
    curve[i] = Math.round(x * (levels / 2)) / (levels / 2);
  }
  return curve;
}

export function createDistortionNode(
  ctx: BaseAudioContext,
  drive: number
): WaveShaperNode {
  const shaper = ctx.createWaveShaper();
  shaper.curve = createDistortionCurve(drive) as Float32Array<ArrayBuffer>;
  shaper.oversample = '2x';
  return shaper;
}

export function createBitcrushNode(
  ctx: BaseAudioContext,
  bits: number
): WaveShaperNode {
  const shaper = ctx.createWaveShaper();
  shaper.curve = createBitcrushCurve(bits) as Float32Array<ArrayBuffer>;
  shaper.oversample = 'none';
  return shaper;
}
