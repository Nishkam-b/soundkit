import { beforeEach, describe, expect, it } from 'vitest';
import {
  loadFavourites,
  loadStudioSettings,
  saveFavourites,
  saveStudioSettings,
} from '../IndexedDbStore';
import { DEFAULT_STUDIO_SETTINGS } from '@/types/sound';

describe('Studio LocalStorage persistence', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('saves and restores studio settings', () => {
    const custom = {
      ...DEFAULT_STUDIO_SETTINGS,
      sampleRate: 44100 as const,
      bitDepth: 16 as const,
      normalizeOnExport: false,
    };
    saveStudioSettings(custom);
    const loaded = loadStudioSettings();
    expect(loaded.sampleRate).toBe(44100);
    expect(loaded.bitDepth).toBe(16);
    expect(loaded.normalizeOnExport).toBe(false);
  });

  it('saves and restores favourites set', () => {
    const favs = new Set(['cinematic_whoosh_001', 'digital_glitch_004']);
    saveFavourites(favs);
    const loaded = loadFavourites();
    expect(loaded.has('cinematic_whoosh_001')).toBe(true);
    expect(loaded.has('digital_glitch_004')).toBe(true);
    expect(loaded.size).toBe(2);
  });
});
