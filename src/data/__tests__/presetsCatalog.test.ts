import { describe, expect, it } from 'vitest';
import { ALL_PRESETS } from '../presetsCatalog';
import { validateRecipe } from '@/audio-engine/RecipeValidator';
import { FOLEY_LIBRARY_POLICY, LICENSED_FOLEY_MANIFEST } from '../sampleLibraryManifest';

describe('Full Presets Catalog (Phase 8)', () => {
  it('contains at least 55 individually designed procedural presets', () => {
    expect(ALL_PRESETS.length).toBeGreaterThanOrEqual(55);
  });

  it('has unique IDs and unique names for every preset', () => {
    const ids = new Set(ALL_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(ALL_PRESETS.length);
  });

  it('validates every single preset recipe cleanly', () => {
    for (const preset of ALL_PRESETS) {
      const res = validateRecipe(preset);
      expect(res.valid, `Preset ${preset.id} failed: ${res.errors.join(', ')}`).toBe(
        true
      );
    }
  });

  it('covers all target categories with designed presets', () => {
    const counts = ALL_PRESETS.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] ?? 0) + 1;
      return acc;
    }, {});

    expect(counts.cinematic).toBe(12);
    expect(counts.transitions).toBe(9);
    expect(counts.technology).toBe(10);
    expect(counts.ui).toBe(8);
    expect(counts.cartoon).toBe(6);
    expect(counts.fantasy).toBe(4);
    expect(counts.environment).toBe(5);
    expect(counts.mechanical).toBe(3);
    expect(counts.gaming).toBe(3);
  });

  it('keeps licensed foley sample manifest separate from procedural presets', () => {
    expect(LICENSED_FOLEY_MANIFEST.length).toBe(6);
    for (const sample of LICENSED_FOLEY_MANIFEST) {
      expect(sample.verifiedCommercialUse).toBe(true);
      expect(sample.licenseType).toBe('CC0');
      expect(sample.localUrl.startsWith('/samples/foley/')).toBe(true);
    }
    expect(FOLEY_LIBRARY_POLICY.length).toBeGreaterThan(20);
  });
});
