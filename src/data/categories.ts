import type { SoundCategory } from '@/types/sound';

export interface CategoryMeta {
  id: SoundCategory;
  name: string;
  description: string;
  accentHint: string;
}

export const SOUND_CATEGORIES: CategoryMeta[] = [
  {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Whooshes, deep impacts, trailer hits, risers and dark drones.',
    accentHint: 'Trailer & Film',
  },
  {
    id: 'transitions',
    name: 'Transitions',
    description: 'Fast swipes, reverse sweeps, air passes and scene cuts.',
    accentHint: 'Editing & Cuts',
  },
  {
    id: 'technology',
    name: 'Technology',
    description: 'Digital glitches, scanners, data streams and cybernetic pulses.',
    accentHint: 'Sci-Fi & Tech',
  },
  {
    id: 'ui',
    name: 'UI Sounds',
    description: 'Clean clicks, toggles, alerts, confirmations and micro-interactions.',
    accentHint: 'Apps & Motion',
  },
  {
    id: 'cartoon',
    name: 'Cartoon',
    description: 'Playful boings, pops, squeaks, springs and comedic hits.',
    accentHint: 'Animation',
  },
  {
    id: 'fantasy',
    name: 'Fantasy',
    description: 'Magic sparkles, spell casts, shimmering portals and energy charges.',
    accentHint: 'Magic & Lore',
  },
  {
    id: 'environment',
    name: 'Environment',
    description: 'Procedural wind, rain textures, distant thunder and ambient beds.',
    accentHint: 'Atmosphere',
  },
  {
    id: 'mechanical',
    name: 'Mechanical',
    description: 'Tactile switches, motor starts, metal creaks and latches.',
    accentHint: 'Hardware',
  },
  {
    id: 'foley',
    name: 'Foley',
    description: 'Synthesized accents and licensed sample slots for real-world foley.',
    accentHint: 'Props & Surface',
  },
  {
    id: 'gaming',
    name: 'Gaming',
    description: 'Power-ups, pickups, hits, shields and retro arcade signals.',
    accentHint: 'Interactive',
  },
];

export function getCategoryMeta(id: SoundCategory): CategoryMeta {
  return (
    SOUND_CATEGORIES.find((c) => c.id === id) ?? {
      id,
      name: id.charAt(0).toUpperCase() + id.slice(1),
      description: '',
      accentHint: '',
    }
  );
}
