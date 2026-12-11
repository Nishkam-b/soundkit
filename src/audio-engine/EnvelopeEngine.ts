export interface AdsrConfig {
  startTime: number;
  duration: number;
  peakGain: number;
  attack: number;
  decay: number;
  sustain: number; // 0..1 of peakGain
  release: number;
}

const MIN_GAIN = 0.0001;

export function applyAdsrEnvelope(
  gainParam: AudioParam,
  config: AdsrConfig
): void {
  const { startTime, duration, peakGain } = config;
  const safeDuration = Math.max(0.02, duration);
  const attack = Math.min(safeDuration * 0.6, Math.max(0.003, config.attack));
  const release = Math.min(safeDuration * 0.5, Math.max(0.004, config.release));
  const decay = Math.min(
    Math.max(0.005, safeDuration - attack - release),
    Math.max(0.005, config.decay)
  );
  const peak = Math.max(MIN_GAIN, peakGain);
  const sustainVal = Math.max(MIN_GAIN, peak * Math.max(0, Math.min(1, config.sustain)));

  const attackEnd = startTime + attack;
  const decayEnd = attackEnd + decay;
  const releaseStart = Math.max(decayEnd, startTime + safeDuration - release);
  const endTime = startTime + safeDuration;

  gainParam.setValueAtTime(MIN_GAIN, startTime);
  gainParam.linearRampToValueAtTime(peak, attackEnd);
  gainParam.exponentialRampToValueAtTime(sustainVal, decayEnd);
  if (releaseStart > decayEnd) {
    gainParam.setValueAtTime(sustainVal, releaseStart);
  }
  gainParam.exponentialRampToValueAtTime(MIN_GAIN, endTime);
  gainParam.setValueAtTime(0, endTime + 0.001);
}

/**
 * Applies a symmetric or asymmetric bell swell envelope (e.g., for cinematic whooshes).
 */
export function applySwellEnvelope(
  gainParam: AudioParam,
  startTime: number,
  duration: number,
  peakGain: number,
  peakPosition = 0.5
): void {
  const safeDuration = Math.max(0.04, duration);
  const peakTime = startTime + safeDuration * Math.min(0.85, Math.max(0.15, peakPosition));
  const endTime = startTime + safeDuration;
  const peak = Math.max(MIN_GAIN, peakGain);

  gainParam.setValueAtTime(MIN_GAIN, startTime);
  gainParam.exponentialRampToValueAtTime(peak, peakTime);
  gainParam.exponentialRampToValueAtTime(MIN_GAIN, endTime);
  gainParam.setValueAtTime(0, endTime + 0.001);
}

/**
 * Exponential riser envelope that builds smoothly to a climax.
 */
export function applyRiserEnvelope(
  gainParam: AudioParam,
  startTime: number,
  duration: number,
  peakGain: number,
  tailCut = 0.015
): void {
  const safeDuration = Math.max(0.05, duration);
  const peakTime = startTime + Math.max(0.02, safeDuration - tailCut);
  const endTime = startTime + safeDuration;

  gainParam.setValueAtTime(MIN_GAIN, startTime);
  gainParam.exponentialRampToValueAtTime(Math.max(MIN_GAIN, peakGain), peakTime);
  gainParam.linearRampToValueAtTime(0, endTime);
}
