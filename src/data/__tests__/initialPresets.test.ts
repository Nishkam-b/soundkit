import { describe, expect, it } from 'vitest';
import { INITIAL_FOUR_PRESETS } from '../initialPresets';
import { validateRecipe } from '@/audio-engine/RecipeValidator';
import { randomiseRecipe } from '@/audio-engine/Randomiser';

describe('Initial Four Presets', () => {
  it('matches exact default configuration for Preset 001: Cinematic Whoosh', () => {
    const whoosh = INITIAL_FOUR_PRESETS[0];
    expect(whoosh.id).toBe('cinematic_whoosh_001');
    expect(whoosh.duration).toBe(1.5);
    expect(whoosh.parameters.intensity).toBe(70);
    expect(whoosh.parameters.pitch).toBe(55);
    expect(whoosh.parameters.reverb).toBe(45);
  });

  it('validates all four initial presets cleanly', () => {
    expect(INITIAL_FOUR_PRESETS).toHaveLength(4);
    for (const preset of INITIAL_FOUR_PRESETS) {
      const res = validateRecipe(preset);
      expect(res.valid).toBe(true);
      expect(res.errors).toHaveLength(0);
    }
  });

  it('randomises presets into valid variations', () => {
    for (const preset of INITIAL_FOUR_PRESETS) {
      const varied = randomiseRecipe(preset);
      const res = validateRecipe(varied);
      expect(res.valid).toBe(true);
      expect(varied.seed).not.toBe(preset.seed);
    }
  });
});
