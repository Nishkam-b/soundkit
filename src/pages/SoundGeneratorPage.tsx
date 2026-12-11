import React from 'react';
import {
  Play,
  Pause,
  RefreshCw,
  Shuffle,
  Download,
  Save,
  Layers,
  FileJson,
  AudioWaveform,
} from 'lucide-react';
import { SOUND_CATEGORIES } from '@/data/categories';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StudioSlider } from '@/components/ui/Slider';
import {
  WaveformPlayer,
  type WaveformPlayerHandle,
} from '@/components/audio/WaveformPlayer';
import type {
  BitDepthOption,
  ChannelOption,
  ExportFormat,
  RecipeParameters,
  SampleRateOption,
  SoundCategory,
  SoundRecipe,
} from '@/types/sound';

interface SoundGeneratorPageProps {
  presets: SoundRecipe[];
  activeRecipe: SoundRecipe | null;
  onSelectPreset: (recipe: SoundRecipe) => void;
  onUpdateRecipe: (recipe: SoundRecipe) => void;
  onRegenerateSeed: () => void;
  onRandomise: () => void;
  onTogglePlay: () => void;
  isPlaying: boolean;
  isRendering: boolean;
  playbackTime: number;
  peakDb: number | null;
  audioBlob: Blob | null;
  waveformRef: React.RefObject<WaveformPlayerHandle | null>;
  onPlayStateChange: (playing: boolean) => void;
  onPlaybackTimeUpdate: (time: number) => void;
  onSaveToCreations: () => void;
  onSendToEditor: () => void;
  onExportAudio: (options: {
    format: ExportFormat;
    sampleRate: SampleRateOption;
    channels: ChannelOption;
    bitDepth: BitDepthOption;
    normalize: boolean;
  }) => void;
  onExportJson: () => void;
  exportFormat: ExportFormat;
  setExportFormat: (f: ExportFormat) => void;
  exportSampleRate: SampleRateOption;
  setExportSampleRate: (sr: SampleRateOption) => void;
  exportChannels: ChannelOption;
  setExportChannels: (ch: ChannelOption) => void;
  exportBitDepth: BitDepthOption;
  setExportBitDepth: (bd: BitDepthOption) => void;
  normalizeExport: boolean;
  setNormalizeExport: (v: boolean) => void;
}

export const SoundGeneratorPage: React.FC<SoundGeneratorPageProps> = ({
  presets,
  activeRecipe,
  onSelectPreset,
  onUpdateRecipe,
  onRegenerateSeed,
  onRandomise,
  onTogglePlay,
  isPlaying,
  isRendering,
  playbackTime,
  peakDb,
  audioBlob,
  waveformRef,
  onPlayStateChange,
  onPlaybackTimeUpdate,
  onSaveToCreations,
  onSendToEditor,
  onExportAudio,
  onExportJson,
  exportFormat,
  setExportFormat,
  exportSampleRate,
  setExportSampleRate,
  exportChannels,
  setExportChannels,
  exportBitDepth,
  setExportBitDepth,
  normalizeExport,
  setNormalizeExport,
}) => {
  const [selectedCategory, setSelectedCategory] = React.useState<
    SoundCategory | 'all'
  >('all');

  const filteredPresets = React.useMemo(() => {
    if (selectedCategory === 'all') return presets;
    return presets.filter((p) => p.category === selectedCategory);
  }, [presets, selectedCategory]);

  const updateParam = <K extends keyof RecipeParameters>(
    key: K,
    val: RecipeParameters[K]
  ) => {
    if (!activeRecipe) return;
    onUpdateRecipe({
      ...activeRecipe,
      parameters: {
        ...activeRecipe.parameters,
        [key]: val,
      },
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
            Sound Generator
          </h1>
          <p className="text-xs text-[#5A5A68] mt-0.5">
            Adjust synthesis parameters, inspect real rendered waveforms and export
            studio-grade files.
          </p>
        </div>
        {activeRecipe && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<FileJson className="w-3.5 h-3.5" />}
              onClick={onExportJson}
            >
              Export Recipe
            </Button>
            <Button
              size="sm"
              variant="secondary"
              leftIcon={<Layers className="w-3.5 h-3.5" />}
              onClick={onSendToEditor}
            >
              Add to Editor
            </Button>
            <Button
              size="sm"
              variant="primary"
              leftIcon={<Save className="w-3.5 h-3.5" />}
              onClick={onSaveToCreations}
            >
              Save Creation
            </Button>
          </div>
        )}
      </div>

      {/* 3-Column Studio Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* LEFT: Selector & Preset List */}
        <aside className="xl:col-span-3 rounded-3xl bg-white/90 border border-[#18181F]/12 p-4 space-y-3.5 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
          <div>
            <label
              htmlFor="gen-category"
              className="block text-[10px] font-bold text-[#6B6B78] uppercase tracking-wider mb-1.5"
            >
              Category
            </label>
            <select
              id="gen-category"
              value={selectedCategory}
              onChange={(e) =>
                setSelectedCategory(e.target.value as SoundCategory | 'all')
              }
              className="w-full h-9 px-3 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="all">All Categories ({presets.length})</option>
              {SOUND_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-[#6B6B78] uppercase tracking-wider">
              Presets ({filteredPresets.length})
            </div>
            <div className="max-h-[340px] overflow-y-auto space-y-1.5 pr-1">
              {filteredPresets.map((preset) => {
                const isSelected = activeRecipe?.id === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-2xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#EDE9FE] border-[#7C3AED]/40 text-[#18181F] shadow-sm'
                        : 'bg-[#FAF8F4] border-[#18181F]/8 text-[#3A3A46] hover:bg-white hover:border-[#18181F]/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold truncate">
                        {preset.name}
                      </span>
                      <span className="font-mono text-[10px] text-[#5A5A68] shrink-0">
                        {preset.duration.toFixed(1)}s
                      </span>
                    </div>
                    <div className="text-[10px] text-[#6B6B78] uppercase tracking-wider mt-0.5">
                      {preset.soundType}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* CENTER: Tactile Player Card & Real WaveSurfer Waveform */}
        <section className="xl:col-span-5 rounded-3xl bg-white border border-[#18181F]/12 p-6 space-y-5 shadow-[0_12px_32px_rgba(24,24,31,0.05)]">
          {activeRecipe ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">{activeRecipe.category}</Badge>
                    <Badge variant="outline">{activeRecipe.soundType}</Badge>
                    <span
                      className={`-rotate-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#18181F]/15 ${
                        isPlaying
                          ? 'bg-[#CCFBF1] text-[#115E59]'
                          : isRendering
                            ? 'bg-[#FEF08A] text-[#18181F]'
                            : 'bg-[#EDE9FE] text-[#5B21B6]'
                      }`}
                    >
                      {isPlaying ? 'Playing' : isRendering ? 'Rendering' : 'Ready'}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-[#18181F] mt-2.5 tracking-tight">
                    {activeRecipe.name}
                  </h2>
                  <p className="text-xs text-[#5A5A68] mt-1 leading-relaxed">
                    {activeRecipe.description}
                  </p>
                </div>
                <div className="text-right shrink-0 bg-[#FAF8F4] border border-[#18181F]/10 rounded-2xl px-3 py-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#7C7C8A]">
                    Duration
                  </div>
                  <div className="font-mono text-sm font-bold text-[#18181F]">
                    {activeRecipe.duration.toFixed(2)}s
                  </div>
                </div>
              </div>

              {/* Real WaveSurfer Waveform Card */}
              <div className="rounded-2xl bg-[#FAF8F4] border border-[#18181F]/12 p-4 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-[#5A5A68]">
                  <span>Seed #{activeRecipe.seed}</span>
                  <span>
                    {peakDb !== null ? `Peak ${peakDb.toFixed(1)} dBFS` : 'Ready'}
                  </span>
                </div>
                <WaveformPlayer
                  ref={waveformRef}
                  audioBlob={audioBlob}
                  onPlayStateChange={onPlayStateChange}
                  onTimeUpdate={onPlaybackTimeUpdate}
                />
              </div>

              {/* Tactile Transport Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isRendering}
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'Pause' : 'Play'}
                    className="w-12 h-12 rounded-full bg-[#18181F] hover:bg-[#6D28D9] text-white flex items-center justify-center shadow-sm transition-colors disabled:opacity-45 cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 fill-current" />
                    ) : (
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    )}
                  </button>
                  <Button
                    variant="secondary"
                    size="md"
                    leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                    onClick={onRegenerateSeed}
                  >
                    Regenerate
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    leftIcon={<Shuffle className="w-3.5 h-3.5" />}
                    onClick={onRandomise}
                  >
                    Randomise
                  </Button>
                </div>

                <div className="font-mono text-xs font-semibold text-[#18181F] bg-[#FAF8F4] border border-[#18181F]/12 px-3.5 py-2 rounded-full tabular-nums">
                  {playbackTime.toFixed(2)}s / {activeRecipe.duration.toFixed(2)}s
                </div>
              </div>

              {/* Active Recipe Layers Summary */}
              <div className="pt-3 border-t border-[#18181F]/8 space-y-2">
                <div className="text-[10px] font-bold text-[#6B6B78] uppercase tracking-wider">
                  Synthesis Graph ({activeRecipe.layers.length} Layers)
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeRecipe.layers.map((layer, idx) => (
                    <span
                      key={`${layer.role}-${idx}`}
                      className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#FAF8F4] border border-[#18181F]/10 text-[#3A3A46]"
                    >
                      {layer.type}: {layer.role}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-16 text-center space-y-2">
              <AudioWaveform className="w-7 h-7 text-[#7C3AED] mx-auto" />
              <div className="text-sm font-semibold text-[#18181F]">
                Select a preset to begin
              </div>
            </div>
          )}
        </section>

        {/* RIGHT: Customisation & Export */}
        <aside className="xl:col-span-4 rounded-3xl bg-white/95 border border-[#18181F]/12 p-5 space-y-5 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
          {activeRecipe ? (
            <>
              <div className="space-y-4">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B78]">
                  Core Parameters
                </div>

                <StudioSlider
                  label="Duration"
                  value={activeRecipe.duration}
                  min={0.1}
                  max={8.0}
                  step={0.05}
                  formatValue={(v) => `${v.toFixed(2)}s`}
                  onChange={(v) =>
                    onUpdateRecipe({ ...activeRecipe, duration: v })
                  }
                />

                <StudioSlider
                  label="Intensity"
                  value={activeRecipe.parameters.intensity}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateParam('intensity', v)}
                />

                <StudioSlider
                  label="Pitch"
                  value={activeRecipe.parameters.pitch}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateParam('pitch', v)}
                />

                <StudioSlider
                  label="Reverb"
                  value={activeRecipe.parameters.reverb}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateParam('reverb', v)}
                />

                <StudioSlider
                  label="Volume"
                  value={activeRecipe.parameters.volume ?? 85}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => updateParam('volume', v)}
                />
              </div>

              {/* Sound-Type Specific Advanced Parameters */}
              {(activeRecipe.soundType === 'whoosh' ||
                activeRecipe.soundType === 'impact' ||
                activeRecipe.soundType === 'riser' ||
                activeRecipe.soundType === 'glitch' ||
                activeRecipe.parameters.brightness !== undefined) && (
                <div className="pt-4 border-t border-[#18181F]/8 space-y-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B78]">
                    Advanced Controls
                  </div>

                  {(activeRecipe.soundType === 'whoosh' ||
                    activeRecipe.parameters.stereoWidth !== undefined) && (
                    <StudioSlider
                      label="Stereo Width"
                      value={activeRecipe.parameters.stereoWidth ?? 70}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateParam('stereoWidth', v)}
                    />
                  )}

                  {(activeRecipe.soundType === 'whoosh' ||
                    activeRecipe.soundType === 'riser' ||
                    activeRecipe.parameters.brightness !== undefined) && (
                    <StudioSlider
                      label="Brightness"
                      value={activeRecipe.parameters.brightness ?? 60}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateParam('brightness', v)}
                    />
                  )}

                  {(activeRecipe.soundType === 'whoosh' ||
                    activeRecipe.parameters.noiseAmount !== undefined) && (
                    <StudioSlider
                      label="Noise Amount"
                      value={activeRecipe.parameters.noiseAmount ?? 75}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => updateParam('noiseAmount', v)}
                    />
                  )}

                  {activeRecipe.soundType === 'whoosh' && (
                    <div className="space-y-1.5">
                      <span className="text-xs text-[#3A3A46] font-medium">
                        Sweep Direction
                      </span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['forward', 'reverse', 'bidirectional'] as const).map(
                          (dir) => (
                            <button
                              key={dir}
                              type="button"
                              onClick={() => updateParam('sweepDirection', dir)}
                              className={`py-1.5 rounded-full text-[11px] font-semibold capitalize border transition-colors cursor-pointer ${
                                (activeRecipe.parameters.sweepDirection ??
                                  'forward') === dir
                                  ? 'bg-[#18181F] border-[#18181F] text-white'
                                  : 'bg-[#FAF8F4] border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F]'
                              }`}
                            >
                              {dir}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {activeRecipe.soundType === 'impact' && (
                    <>
                      <StudioSlider
                        label="Impact Strength"
                        value={activeRecipe.parameters.impactStrength ?? 80}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('impactStrength', v)}
                      />
                      <StudioSlider
                        label="Bass"
                        value={activeRecipe.parameters.bass ?? 82}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('bass', v)}
                      />
                      <StudioSlider
                        label="Metallic Texture"
                        value={activeRecipe.parameters.metallicTexture ?? 35}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('metallicTexture', v)}
                      />
                      <StudioSlider
                        label="Decay"
                        value={activeRecipe.parameters.decay ?? 65}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('decay', v)}
                      />
                    </>
                  )}

                  {activeRecipe.soundType === 'riser' && (
                    <>
                      <StudioSlider
                        label="Pitch Range"
                        value={activeRecipe.parameters.pitchRange ?? 75}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('pitchRange', v)}
                      />
                      <StudioSlider
                        label="Build Speed"
                        value={activeRecipe.parameters.buildSpeed ?? 55}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('buildSpeed', v)}
                      />
                      <label className="flex items-center justify-between text-xs text-[#3A3A46] pt-1 cursor-pointer">
                        <span className="font-medium">Final climax impact</span>
                        <input
                          type="checkbox"
                          checked={activeRecipe.parameters.finalImpact !== false}
                          onChange={(e) =>
                            updateParam('finalImpact', e.target.checked)
                          }
                          className="accent-[#6D28D9] w-4 h-4"
                        />
                      </label>
                    </>
                  )}

                  {activeRecipe.soundType === 'glitch' && (
                    <>
                      <StudioSlider
                        label="Glitch Density"
                        value={activeRecipe.parameters.glitchDensity ?? 68}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('glitchDensity', v)}
                      />
                      <StudioSlider
                        label="Randomness"
                        value={activeRecipe.parameters.randomness ?? 50}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('randomness', v)}
                      />
                      <StudioSlider
                        label="Distortion"
                        value={activeRecipe.parameters.distortion ?? 55}
                        min={0}
                        max={100}
                        unit="%"
                        onChange={(v) => updateParam('distortion', v)}
                      />
                    </>
                  )}
                </div>
              )}

              {/* Export Controls */}
              <div className="pt-4 border-t border-[#18181F]/8 space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6B6B78]">
                  Export Audio
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={exportFormat}
                    onChange={(e) =>
                      setExportFormat(e.target.value as ExportFormat)
                    }
                    aria-label="Export format"
                    className="h-9 px-3 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
                  >
                    <option value="wav">WAV (Lossless)</option>
                    <option value="mp3">MP3 (192 kbps)</option>
                    <option value="webm">OGG / WebM</option>
                  </select>

                  <select
                    value={exportSampleRate}
                    onChange={(e) =>
                      setExportSampleRate(Number(e.target.value) as SampleRateOption)
                    }
                    aria-label="Sample rate"
                    className="h-9 px-3 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
                  >
                    <option value={44100}>44.1 kHz</option>
                    <option value={48000}>48 kHz</option>
                  </select>

                  <select
                    value={exportChannels}
                    onChange={(e) =>
                      setExportChannels(Number(e.target.value) as ChannelOption)
                    }
                    aria-label="Channel layout"
                    className="h-9 px-3 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
                  >
                    <option value={2}>Stereo</option>
                    <option value={1}>Mono</option>
                  </select>

                  <select
                    value={exportBitDepth}
                    disabled={exportFormat !== 'wav'}
                    onChange={(e) =>
                      setExportBitDepth(Number(e.target.value) as BitDepthOption)
                    }
                    aria-label="WAV bit depth"
                    className="h-9 px-3 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] disabled:opacity-45"
                  >
                    <option value={16}>16-bit PCM</option>
                    <option value={24}>24-bit PCM</option>
                  </select>
                </div>

                <label className="flex items-center justify-between text-xs text-[#3A3A46] py-1 cursor-pointer">
                  <span className="font-medium">Loudness normalise (-1.0 dBFS)</span>
                  <input
                    type="checkbox"
                    checked={normalizeExport}
                    onChange={(e) => setNormalizeExport(e.target.checked)}
                    className="accent-[#6D28D9] w-4 h-4"
                  />
                </label>

                <Button
                  variant="primary"
                  size="lg"
                  className="w-full"
                  leftIcon={<Download className="w-4 h-4" />}
                  onClick={() =>
                    onExportAudio({
                      format: exportFormat,
                      sampleRate: exportSampleRate,
                      channels: exportChannels,
                      bitDepth: exportBitDepth,
                      normalize: normalizeExport,
                    })
                  }
                >
                  Download {exportFormat.toUpperCase()}
                </Button>
              </div>
            </>
          ) : (
            <div className="text-xs text-[#6B6B78]">
              Parameter controls will appear when a sound recipe is selected.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
