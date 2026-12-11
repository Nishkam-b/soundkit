import type { SoundRecipe } from '@/types/sound';

export function randomiseRecipe(recipe: SoundRecipe): SoundRecipe {
  const randInt = (min: number, max: number) =>
    Math.floor(min + Math.random() * (max - min + 1));

  const nextSeed = randInt(10000, 999999);
  const p = { ...recipe.parameters };

  p.intensity = randInt(48, 92);
  p.pitch = randInt(28, 78);
  p.reverb = randInt(15, 72);

  if (p.stereoWidth !== undefined) p.stereoWidth = randInt(35, 95);
  if (p.brightness !== undefined) p.brightness = randInt(30, 90);
  if (p.noiseAmount !== undefined) p.noiseAmount = randInt(40, 95);
  if (p.sweepDirection !== undefined) {
    const dirs = ['forward', 'reverse', 'bidirectional'] as const;
    p.sweepDirection = dirs[randInt(0, 2)];
  }
  if (p.impactStrength !== undefined) p.impactStrength = randInt(55, 96);
  if (p.bass !== undefined) p.bass = randInt(55, 95);
  if (p.metallicTexture !== undefined) p.metallicTexture = randInt(10, 75);
  if (p.decay !== undefined) p.decay = randInt(35, 90);
  if (p.pitchRange !== undefined) p.pitchRange = randInt(45, 95);
  if (p.buildSpeed !== undefined) p.buildSpeed = randInt(30, 85);
  if (p.glitchDensity !== undefined) p.glitchDensity = randInt(38, 92);
  if (p.randomness !== undefined) p.randomness = randInt(25, 80);
  if (p.distortion !== undefined) p.distortion = randInt(25, 82);

  let duration = recipe.duration;
  if (recipe.soundType === 'whoosh') {
    duration = Number((0.8 + Math.random() * 1.8).toFixed(2));
  } else if (recipe.soundType === 'impact') {
    duration = Number((1.2 + Math.random() * 2.0).toFixed(2));
  } else if (recipe.soundType === 'riser') {
    duration = Number((1.6 + Math.random() * 2.8).toFixed(2));
  } else if (recipe.soundType === 'glitch') {
    duration = Number((0.45 + Math.random() * 0.95).toFixed(2));
  }

  return {
    ...recipe,
    seed: nextSeed,
    duration,
    parameters: p,
  };
}
