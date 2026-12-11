import type {
  FilterKind,
  LayerType,
  NoiseColor,
  RecipeLayer,
  RecipeParameters,
  SoundCategory,
  SoundRecipe,
  SoundType,
  WaveformType,
} from '@/types/sound';

const VALID_CATEGORIES = new Set<SoundCategory>([
  'cinematic',
  'transitions',
  'technology',
  'ui',
  'cartoon',
  'fantasy',
  'environment',
  'mechanical',
  'foley',
  'gaming',
]);

const VALID_SOUND_TYPES = new Set<SoundType>([
  'whoosh',
  'impact',
  'riser',
  'glitch',
  'drone',
  'ui',
  'cartoon',
  'fantasy',
  'environment',
  'mechanical',
  'foley',
  'gaming',
]);

const VALID_LAYER_TYPES = new Set<LayerType>([
  'filtered_noise',
  'oscillator',
  'noise_burst',
  'fm_synth',
  'metallic',
  'bitcrush',
  'reverb',
  'delay',
  'distortion',
]);

const VALID_WAVEFORMS = new Set<WaveformType>([
  'sine',
  'square',
  'triangle',
  'sawtooth',
]);

const VALID_NOISE_COLORS = new Set<NoiseColor>(['white', 'pink', 'brown']);
const VALID_FILTER_KINDS = new Set<FilterKind>([
  'lowpass',
  'highpass',
  'bandpass',
  'notch',
]);

export const MAX_RECIPE_DURATION = 30;
export const MIN_RECIPE_DURATION = 0.05;
export const MAX_LAYER_COUNT = 24;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  sanitized?: SoundRecipe;
}

function clamp(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, val));
}

function sanitizeString(val: unknown, fallback: string, maxLen = 120): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

export function validateRecipe(input: unknown): ValidationResult {
  const errors: string[] = [];

  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, errors: ['Recipe must be a JSON object.'] };
  }

  const raw = input as Record<string, unknown>;

  if (raw.engine !== undefined && raw.engine !== 'procedural') {
    errors.push('Only "procedural" engine recipes are supported.');
  }

  if (typeof raw.duration !== 'number' || !Number.isFinite(raw.duration)) {
    errors.push('Recipe duration must be a valid number.');
  } else if (
    raw.duration < MIN_RECIPE_DURATION ||
    raw.duration > MAX_RECIPE_DURATION
  ) {
    errors.push(
      `Duration must be between ${MIN_RECIPE_DURATION}s and ${MAX_RECIPE_DURATION}s.`
    );
  }

  if (!Array.isArray(raw.layers) || raw.layers.length === 0) {
    errors.push('Recipe must include at least 1 layer.');
  } else if (raw.layers.length > MAX_LAYER_COUNT) {
    errors.push(`Layer count cannot exceed ${MAX_LAYER_COUNT}.`);
  }

  const category: SoundCategory = VALID_CATEGORIES.has(
    raw.category as SoundCategory
  )
    ? (raw.category as SoundCategory)
    : 'cinematic';

  if (raw.category !== undefined && !VALID_CATEGORIES.has(raw.category as SoundCategory)) {
    errors.push(`Invalid category "${String(raw.category)}".`);
  }

  const soundType: SoundType = VALID_SOUND_TYPES.has(raw.soundType as SoundType)
    ? (raw.soundType as SoundType)
    : 'whoosh';

  if (raw.soundType !== undefined && !VALID_SOUND_TYPES.has(raw.soundType as SoundType)) {
    errors.push(`Invalid soundType "${String(raw.soundType)}".`);
  }

  const rawParams =
    raw.parameters && typeof raw.parameters === 'object' && !Array.isArray(raw.parameters)
      ? (raw.parameters as Record<string, unknown>)
      : {};

  const parameters: RecipeParameters = {
    intensity: clamp(rawParams.intensity, 0, 100, 70),
    pitch: clamp(rawParams.pitch, 0, 100, 50),
    reverb: clamp(rawParams.reverb, 0, 100, 35),
    volume: clamp(rawParams.volume, 0, 100, 85),
    stereoWidth:
      rawParams.stereoWidth !== undefined
        ? clamp(rawParams.stereoWidth, 0, 100, 70)
        : undefined,
    brightness:
      rawParams.brightness !== undefined
        ? clamp(rawParams.brightness, 0, 100, 60)
        : undefined,
    noiseAmount:
      rawParams.noiseAmount !== undefined
        ? clamp(rawParams.noiseAmount, 0, 100, 70)
        : undefined,
    sweepDirection:
      rawParams.sweepDirection === 'forward' ||
      rawParams.sweepDirection === 'reverse' ||
      rawParams.sweepDirection === 'bidirectional'
        ? rawParams.sweepDirection
        : undefined,
    impactStrength:
      rawParams.impactStrength !== undefined
        ? clamp(rawParams.impactStrength, 0, 100, 80)
        : undefined,
    bass:
      rawParams.bass !== undefined
        ? clamp(rawParams.bass, 0, 100, 80)
        : undefined,
    metallicTexture:
      rawParams.metallicTexture !== undefined
        ? clamp(rawParams.metallicTexture, 0, 100, 35)
        : undefined,
    decay:
      rawParams.decay !== undefined
        ? clamp(rawParams.decay, 0, 100, 65)
        : undefined,
    pitchRange:
      rawParams.pitchRange !== undefined
        ? clamp(rawParams.pitchRange, 0, 100, 75)
        : undefined,
    buildSpeed:
      rawParams.buildSpeed !== undefined
        ? clamp(rawParams.buildSpeed, 0, 100, 55)
        : undefined,
    finalImpact:
      typeof rawParams.finalImpact === 'boolean'
        ? rawParams.finalImpact
        : undefined,
    glitchDensity:
      rawParams.glitchDensity !== undefined
        ? clamp(rawParams.glitchDensity, 0, 100, 65)
        : undefined,
    randomness:
      rawParams.randomness !== undefined
        ? clamp(rawParams.randomness, 0, 100, 50)
        : undefined,
    distortion:
      rawParams.distortion !== undefined
        ? clamp(rawParams.distortion, 0, 100, 55)
        : undefined,
  };

  const sanitizedLayers: RecipeLayer[] = [];
  if (Array.isArray(raw.layers)) {
    raw.layers.slice(0, MAX_LAYER_COUNT).forEach((item, index) => {
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`Layer ${index} must be an object.`);
        return;
      }
      const l = item as Record<string, unknown>;
      if (!VALID_LAYER_TYPES.has(l.type as LayerType)) {
        errors.push(`Layer ${index} has unsupported type "${String(l.type)}".`);
        return;
      }

      sanitizedLayers.push({
        id: l.id ? sanitizeString(l.id, `layer_${index}`, 48) : undefined,
        type: l.type as LayerType,
        role: sanitizeString(l.role, `layer_${index}`, 64),
        enabled: typeof l.enabled === 'boolean' ? l.enabled : true,
        waveform: VALID_WAVEFORMS.has(l.waveform as WaveformType)
          ? (l.waveform as WaveformType)
          : undefined,
        noiseColor: VALID_NOISE_COLORS.has(l.noiseColor as NoiseColor)
          ? (l.noiseColor as NoiseColor)
          : undefined,
        filterType: VALID_FILTER_KINDS.has(l.filterType as FilterKind)
          ? (l.filterType as FilterKind)
          : undefined,
        gain: l.gain !== undefined ? clamp(l.gain, 0, 2, 1) : undefined,
        pan: l.pan !== undefined ? clamp(l.pan, -1, 1, 0) : undefined,
        startOffset:
          l.startOffset !== undefined
            ? clamp(l.startOffset, 0, MAX_RECIPE_DURATION, 0)
            : undefined,
        durationRatio:
          l.durationRatio !== undefined
            ? clamp(l.durationRatio, 0.01, 1, 1)
            : undefined,
        freqStart:
          l.freqStart !== undefined ? clamp(l.freqStart, 10, 20000, 120) : undefined,
        freqEnd:
          l.freqEnd !== undefined ? clamp(l.freqEnd, 10, 20000, 1200) : undefined,
        q: l.q !== undefined ? clamp(l.q, 0.1, 24, 1.5) : undefined,
        attack: l.attack !== undefined ? clamp(l.attack, 0.001, 15, 0.05) : undefined,
        decay: l.decay !== undefined ? clamp(l.decay, 0.005, 15, 0.3) : undefined,
        sustain: l.sustain !== undefined ? clamp(l.sustain, 0, 1, 0.5) : undefined,
        release: l.release !== undefined ? clamp(l.release, 0.005, 15, 0.25) : undefined,
        modulationRate:
          l.modulationRate !== undefined
            ? clamp(l.modulationRate, 0.1, 2000, 12)
            : undefined,
        modulationDepth:
          l.modulationDepth !== undefined
            ? clamp(l.modulationDepth, 0, 5000, 100)
            : undefined,
        bitDepth:
          l.bitDepth !== undefined ? clamp(l.bitDepth, 2, 16, 6) : undefined,
        drive: l.drive !== undefined ? clamp(l.drive, 0, 100, 30) : undefined,
      });
    });
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const tags = Array.isArray(raw.tags)
    ? raw.tags
        .filter((t): t is string => typeof t === 'string')
        .map((t) => t.trim().slice(0, 32))
        .filter(Boolean)
        .slice(0, 12)
    : [category, soundType];

  const sanitized: SoundRecipe = {
    id: sanitizeString(raw.id, `recipe_${Date.now()}`, 80),
    name: sanitizeString(raw.name, 'Imported Sound', 80),
    category,
    soundType,
    description: sanitizeString(
      raw.description,
      'Procedural sound effect recipe.',
      280
    ),
    tags,
    engine: 'procedural',
    version: typeof raw.version === 'number' && raw.version > 0 ? Math.floor(raw.version) : 1,
    duration: clamp(raw.duration, MIN_RECIPE_DURATION, MAX_RECIPE_DURATION, 1.5),
    seed:
      typeof raw.seed === 'number' && Number.isFinite(raw.seed)
        ? Math.abs(Math.floor(raw.seed)) || 12345
        : 12345,
    parameters,
    layers: sanitizedLayers,
    featured: typeof raw.featured === 'boolean' ? raw.featured : false,
  };

  return { valid: true, errors: [], sanitized };
}

export function parseRecipeJson(jsonText: string): ValidationResult {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    return validateRecipe(parsed);
  } catch {
    return {
      valid: false,
      errors: ['Invalid JSON syntax. Could not parse recipe file.'],
    };
  }
}

export function serializeRecipeJson(recipe: SoundRecipe): string {
  const clean = validateRecipe(recipe);
  return JSON.stringify(clean.sanitized ?? recipe, null, 2);
}
