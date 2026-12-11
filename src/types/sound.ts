export type NavSection =
  | 'home'
  | 'library'
  | 'generator'
  | 'editor'
  | 'creations'
  | 'favourites'
  | 'settings';

export type SoundCategory =
  | 'cinematic'
  | 'transitions'
  | 'technology'
  | 'ui'
  | 'cartoon'
  | 'fantasy'
  | 'environment'
  | 'mechanical'
  | 'foley'
  | 'gaming';

export type SoundType =
  | 'whoosh'
  | 'impact'
  | 'riser'
  | 'glitch'
  | 'drone'
  | 'ui'
  | 'cartoon'
  | 'fantasy'
  | 'environment'
  | 'mechanical'
  | 'foley'
  | 'gaming';

export type LayerType =
  | 'filtered_noise'
  | 'oscillator'
  | 'noise_burst'
  | 'fm_synth'
  | 'metallic'
  | 'bitcrush'
  | 'reverb'
  | 'delay'
  | 'distortion';

export type WaveformType = 'sine' | 'square' | 'triangle' | 'sawtooth';
export type NoiseColor = 'white' | 'pink' | 'brown';
export type FilterKind = 'lowpass' | 'highpass' | 'bandpass' | 'notch';

export interface RecipeLayer {
  id?: string;
  type: LayerType;
  role: string;
  enabled?: boolean;
  waveform?: WaveformType;
  noiseColor?: NoiseColor;
  filterType?: FilterKind;
  gain?: number; // 0..1
  pan?: number; // -1..1
  startOffset?: number; // seconds
  durationRatio?: number; // 0..1 of total duration
  freqStart?: number;
  freqEnd?: number;
  q?: number;
  attack?: number;
  decay?: number;
  sustain?: number;
  release?: number;
  modulationRate?: number;
  modulationDepth?: number;
  bitDepth?: number;
  drive?: number;
}

export interface RecipeParameters {
  intensity: number; // 0..100
  pitch: number; // 0..100
  reverb: number; // 0..100
  volume?: number; // 0..100
  stereoWidth?: number; // 0..100
  brightness?: number; // 0..100
  noiseAmount?: number; // 0..100
  sweepDirection?: 'forward' | 'reverse' | 'bidirectional';
  impactStrength?: number; // 0..100
  bass?: number; // 0..100
  metallicTexture?: number; // 0..100
  decay?: number; // 0..100
  pitchRange?: number; // 0..100
  buildSpeed?: number; // 0..100
  finalImpact?: boolean;
  glitchDensity?: number; // 0..100
  randomness?: number; // 0..100
  distortion?: number; // 0..100
}

export interface SoundRecipe {
  id: string;
  name: string;
  category: SoundCategory;
  soundType: SoundType;
  description: string;
  tags: string[];
  engine: 'procedural';
  version: number;
  duration: number; // seconds (0.05..30)
  seed: number;
  parameters: RecipeParameters;
  layers: RecipeLayer[];
  featured?: boolean;
  createdAt?: string;
}

export interface EditorTrackLayer {
  id: string;
  name: string;
  recipe: SoundRecipe;
  startTime: number; // seconds on timeline
  trimStart: number; // seconds from start of rendered clip
  trimEnd: number; // seconds from end of rendered clip
  volume: number; // 0..150 (%)
  pitchSemitones: number; // -12..+12
  pan: number; // -1..1
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  reverbSend: number; // 0..100
  delaySend: number; // 0..100
  muted: boolean;
  solo: boolean;
}

export interface SavedProject {
  id: string;
  name: string;
  kind: 'single' | 'multitrack';
  category: SoundCategory;
  recipe?: SoundRecipe;
  tracks?: EditorTrackLayer[];
  duration: number;
  favourite: boolean;
  createdAt: string;
  updatedAt: string;
  audioBlob?: Blob;
}

export type SampleRateOption = 44100 | 48000;
export type ChannelOption = 1 | 2;
export type BitDepthOption = 16 | 24;
export type ExportFormat = 'wav' | 'webm' | 'mp3';

export interface StudioSettings {
  sampleRate: SampleRateOption;
  channels: ChannelOption;
  bitDepth: BitDepthOption;
  normalizeOnExport: boolean;
  targetPeakDb: number;
  defaultExportFormat: ExportFormat;
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettings = {
  sampleRate: 48000,
  channels: 2,
  bitDepth: 24,
  normalizeOnExport: true,
  targetPeakDb: -1.0,
  defaultExportFormat: 'wav',
};
