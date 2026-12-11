import React from 'react';
import {
  Play,
  Square,
  Plus,
  Copy,
  Trash2,
  Download,
  Save,
  Volume2,
  VolumeX,
  Layers,
  Headphones,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { StudioSlider } from '@/components/ui/Slider';
import { EmptyState } from '@/components/ui/EmptyState';
import type { EditorTrackLayer, SoundRecipe } from '@/types/sound';

interface SoundEditorPageProps {
  tracks: EditorTrackLayer[];
  availablePresets: SoundRecipe[];
  isPlaying: boolean;
  isRendering: boolean;
  renderProgress?: number;
  totalDuration: number;
  projectName: string;
  onProjectNameChange: (name: string) => void;
  onAddLayer: (recipe: SoundRecipe) => void;
  onUpdateLayer: (id: string, patch: Partial<EditorTrackLayer>) => void;
  onDuplicateLayer: (id: string) => void;
  onRemoveLayer: (id: string) => void;
  onTogglePlay: () => void;
  onRenderAndDownload: () => void;
  onCancelRender?: () => void;
  onSaveProject: () => void;
}

const CLIP_STYLES = [
  'bg-[#EDE9FE] border-[#7C3AED]/40 text-[#4C1D95]',
  'bg-[#FFE4DE] border-[#EA580C]/35 text-[#9A3412]',
  'bg-[#CCFBF1] border-[#0F766E]/35 text-[#115E59]',
  'bg-[#DBEAFE] border-[#2563EB]/35 text-[#1E3A8A]',
];

export const SoundEditorPage: React.FC<SoundEditorPageProps> = ({
  tracks,
  availablePresets,
  isPlaying,
  isRendering,
  renderProgress = 0,
  totalDuration,
  projectName,
  onProjectNameChange,
  onAddLayer,
  onUpdateLayer,
  onDuplicateLayer,
  onRemoveLayer,
  onTogglePlay,
  onRenderAndDownload,
  onCancelRender,
  onSaveProject,
}) => {
  const [selectedPresetId, setSelectedPresetId] = React.useState<string>(
    availablePresets[0]?.id ?? ''
  );

  React.useEffect(() => {
    if (!selectedPresetId && availablePresets[0]) {
      setSelectedPresetId(availablePresets[0].id);
    }
  }, [availablePresets, selectedPresetId]);

  const timelineSeconds = Math.max(4, Math.ceil(totalDuration + 1));
  const rulerTicks = Array.from({ length: timelineSeconds + 1 }, (_, i) => i);

  const handleAddSelected = () => {
    const found = availablePresets.find((p) => p.id === selectedPresetId);
    if (found) onAddLayer(found);
  };

  return (
    <div className="space-y-5">
      {/* Header & Master Transport */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
            Sound Editor
          </h1>
          <p className="text-xs text-[#5A5A68] mt-0.5">
            Layer multiple procedural sounds on a seconds-based timeline with
            independent trims, fades, pitch, pan and effect sends.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={projectName}
            onChange={(e) => onProjectNameChange(e.target.value)}
            aria-label="Composition name"
            className="h-9 px-3.5 rounded-full bg-white border border-[#18181F]/15 text-xs font-medium text-[#18181F] focus:outline-none focus:border-[#7C3AED]"
          />
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Save className="w-3.5 h-3.5" />}
            disabled={tracks.length === 0}
            onClick={onSaveProject}
          >
            Save Project
          </Button>
          {isRendering && onCancelRender ? (
            <Button variant="danger" size="md" onClick={onCancelRender}>
              Cancel ({Math.round(renderProgress * 100)}%)
            </Button>
          ) : (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              disabled={tracks.length === 0 || isRendering}
              onClick={onRenderAndDownload}
            >
              Render &amp; Export
            </Button>
          )}
        </div>
      </div>

      {/* Toolbar: Add Layer + Play Composition */}
      <div className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
        <div className="flex items-center gap-2.5">
          <Button
            variant="primary"
            disabled={tracks.length === 0 || isRendering}
            leftIcon={
              isPlaying ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )
            }
            onClick={onTogglePlay}
          >
            {isPlaying ? 'Stop Mix' : 'Preview Mix'}
          </Button>
          <span className="font-mono text-xs text-[#5A5A68] bg-[#FAF8F4] border border-[#18181F]/10 px-3 py-1.5 rounded-full">
            {totalDuration.toFixed(2)}s · {tracks.length} layer
            {tracks.length === 1 ? '' : 's'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedPresetId}
            onChange={(e) => setSelectedPresetId(e.target.value)}
            aria-label="Select sound preset to add"
            className="h-9 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] max-w-[240px]"
          >
            {availablePresets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.duration.toFixed(1)}s)
              </option>
            ))}
          </select>
          <Button
            variant="secondary"
            leftIcon={<Plus className="w-3.5 h-3.5" />}
            disabled={!selectedPresetId}
            onClick={handleAddSelected}
          >
            Add Layer
          </Button>
        </div>
      </div>

      {/* Multitrack Timeline & Layer Cards */}
      {tracks.length === 0 ? (
        <EmptyState
          icon={<Layers className="w-5 h-5" />}
          title="No audio layers on the timeline"
          description="Add presets from the dropdown above or send customised sounds directly from the Sound Generator."
          action={
            availablePresets[0] ? (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={handleAddSelected}
              >
                Add First Layer
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="rounded-3xl bg-white/95 border border-[#18181F]/12 overflow-hidden shadow-[0_8px_28px_rgba(24,24,31,0.04)]">
          {/* Timeline Ruler */}
          <div className="border-b border-[#18181F]/10 bg-[#FAF8F4] px-4 py-2.5 flex items-center">
            <div className="w-56 shrink-0 text-[11px] font-bold text-[#6B6B78] uppercase tracking-wider">
              Layers
            </div>
            <div className="flex-1 flex justify-between font-mono text-[10px] text-[#6B6B78]">
              {rulerTicks.map((sec) => (
                <span key={sec}>{sec}s</span>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#18181F]/8">
            {tracks.map((track, idx) => {
              const pitchRate = Math.pow(2, track.pitchSemitones / 12);
              const effectiveDuration =
                Math.max(
                  0.05,
                  track.recipe.duration - track.trimStart - track.trimEnd
                ) / pitchRate;
              const leftPct = Math.min(
                95,
                (track.startTime / timelineSeconds) * 100
              );
              const widthPct = Math.max(
                4,
                Math.min(100 - leftPct, (effectiveDuration / timelineSeconds) * 100)
              );
              const clipStyle = CLIP_STYLES[idx % CLIP_STYLES.length];

              return (
                <div key={track.id} className="p-4 space-y-3">
                  <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Track Header */}
                    <div className="w-full lg:w-56 shrink-0 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#18181F] truncate">
                          {track.name}
                        </div>
                        <div className="text-[11px] font-mono text-[#6B6B78]">
                          @{track.startTime.toFixed(2)}s ·{' '}
                          {effectiveDuration.toFixed(2)}s
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateLayer(track.id, { solo: !track.solo })
                          }
                          title={track.solo ? 'Unsolo' : 'Solo'}
                          className={`p-1.5 rounded-full border text-xs cursor-pointer ${
                            track.solo
                              ? 'bg-[#EDE9FE] border-[#7C3AED]/40 text-[#5B21B6]'
                              : 'bg-[#FAF8F4] border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F]'
                          }`}
                        >
                          <Headphones className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateLayer(track.id, { muted: !track.muted })
                          }
                          title={track.muted ? 'Unmute' : 'Mute'}
                          className={`p-1.5 rounded-full border text-xs cursor-pointer ${
                            track.muted
                              ? 'bg-[#FFE8E5] border-[#F04438]/30 text-[#B42318]'
                              : 'bg-[#FAF8F4] border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F]'
                          }`}
                        >
                          {track.muted ? (
                            <VolumeX className="w-3.5 h-3.5" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicateLayer(track.id)}
                          title="Duplicate layer"
                          className="p-1.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F] cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveLayer(track.id)}
                          title="Remove layer"
                          className="p-1.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#5A5A68] hover:text-[#B42318] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Visual Timeline Bar */}
                    <div className="flex-1 h-10 rounded-2xl bg-[#FAF8F4] border border-[#18181F]/10 relative overflow-hidden">
                      <div
                        className={`absolute top-1.5 bottom-1.5 rounded-xl border flex items-center px-3 text-[11px] font-mono font-semibold truncate transition-all ${
                          track.muted
                            ? 'bg-gray-200/70 border-gray-300 text-gray-500'
                            : clipStyle
                        }`}
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      >
                        {track.name}
                      </div>
                    </div>
                  </div>

                  {/* Per-Layer DSP & Timing Controls */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-9 gap-3 pt-1">
                    <StudioSlider
                      label="Start"
                      value={track.startTime}
                      min={0}
                      max={6}
                      step={0.05}
                      formatValue={(v) => `${v.toFixed(2)}s`}
                      onChange={(v) => onUpdateLayer(track.id, { startTime: v })}
                    />
                    <StudioSlider
                      label="Volume"
                      value={track.volume}
                      min={0}
                      max={150}
                      unit="%"
                      onChange={(v) => onUpdateLayer(track.id, { volume: v })}
                    />
                    <StudioSlider
                      label="Pitch"
                      value={track.pitchSemitones}
                      min={-12}
                      max={12}
                      step={1}
                      formatValue={(v) => `${v > 0 ? '+' : ''}${v} st`}
                      onChange={(v) =>
                        onUpdateLayer(track.id, { pitchSemitones: v })
                      }
                    />
                    <StudioSlider
                      label="Pan"
                      value={Math.round(track.pan * 100)}
                      min={-100}
                      max={100}
                      formatValue={(v) =>
                        v === 0 ? 'C' : v < 0 ? `L${Math.abs(v)}` : `R${v}`
                      }
                      onChange={(v) => onUpdateLayer(track.id, { pan: v / 100 })}
                    />
                    <StudioSlider
                      label="Trim In"
                      value={track.trimStart}
                      min={0}
                      max={Math.max(0, track.recipe.duration - track.trimEnd - 0.1)}
                      step={0.05}
                      formatValue={(v) => `${v.toFixed(2)}s`}
                      onChange={(v) => onUpdateLayer(track.id, { trimStart: v })}
                    />
                    <StudioSlider
                      label="Trim Out"
                      value={track.trimEnd}
                      min={0}
                      max={Math.max(0, track.recipe.duration - track.trimStart - 0.1)}
                      step={0.05}
                      formatValue={(v) => `${v.toFixed(2)}s`}
                      onChange={(v) => onUpdateLayer(track.id, { trimEnd: v })}
                    />
                    <StudioSlider
                      label="Fade In"
                      value={track.fadeIn}
                      min={0}
                      max={1.5}
                      step={0.05}
                      formatValue={(v) => `${v.toFixed(2)}s`}
                      onChange={(v) => onUpdateLayer(track.id, { fadeIn: v })}
                    />
                    <StudioSlider
                      label="Fade Out"
                      value={track.fadeOut}
                      min={0}
                      max={1.5}
                      step={0.05}
                      formatValue={(v) => `${v.toFixed(2)}s`}
                      onChange={(v) => onUpdateLayer(track.id, { fadeOut: v })}
                    />
                    <StudioSlider
                      label="Reverb"
                      value={track.reverbSend}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) =>
                        onUpdateLayer(track.id, { reverbSend: v })
                      }
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
