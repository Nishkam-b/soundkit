import type { FilterKind } from '@/types/sound';

export interface FilterSweepConfig {
  type: FilterKind;
  startFreq: number;
  endFreq: number;
  midFreq?: number;
  midPosition?: number;
  startTime: number;
  duration: number;
  qStart?: number;
  qEnd?: number;
}

export function createDynamicFilter(
  ctx: BaseAudioContext,
  config: FilterSweepConfig
): BiquadFilterNode {
  const filter = ctx.createBiquadFilter();
  filter.type = config.type;

  const t0 = config.startTime;
  const dur = Math.max(0.02, config.duration);
  const f0 = Math.max(20, Math.min(19500, config.startFreq));
  const f1 = Math.max(20, Math.min(19500, config.endFreq));

  filter.frequency.setValueAtTime(f0, t0);

  if (config.midFreq !== undefined) {
    const pos = Math.min(0.9, Math.max(0.1, config.midPosition ?? 0.5));
    const fMid = Math.max(20, Math.min(19500, config.midFreq));
    filter.frequency.exponentialRampToValueAtTime(fMid, t0 + dur * pos);
  }
  filter.frequency.exponentialRampToValueAtTime(f1, t0 + dur);

  const q0 = Math.max(0.1, config.qStart ?? 1.2);
  filter.Q.setValueAtTime(q0, t0);
  if (config.qEnd !== undefined) {
    filter.Q.linearRampToValueAtTime(Math.max(0.1, config.qEnd), t0 + dur);
  }

  return filter;
}
