/**
 * Deterministic PRNG (Mulberry32) for reproducible procedural audio synthesis.
 */
export interface SeededRng {
  next: () => number;
  range: (min: number, max: number) => number;
  int: (min: number, maxInclusive: number) => number;
  chance: (probability: number) => boolean;
}

export function normalizeSeed(seed: number): number {
  if (!Number.isFinite(seed)) return 12345;
  return (Math.abs(Math.floor(seed)) >>> 0) || 12345;
}

export function createRng(seed: number): SeededRng {
  let state = normalizeSeed(seed);

  const next = (): number => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  return {
    next,
    range: (min: number, max: number) => min + (max - min) * next(),
    int: (min: number, maxInclusive: number) =>
      Math.floor(min + next() * (maxInclusive - min + 1)),
    chance: (probability: number) => next() < probability,
  };
}
