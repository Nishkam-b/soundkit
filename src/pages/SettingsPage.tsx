import React from 'react';
import { ShieldCheck, Trash2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  DEFAULT_STUDIO_SETTINGS,
  type BitDepthOption,
  type ChannelOption,
  type ExportFormat,
  type SampleRateOption,
  type StudioSettings,
} from '@/types/sound';

interface SettingsPageProps {
  settings: StudioSettings;
  onUpdateSettings: (next: StudioSettings) => void;
  storageSummary: string;
  onClearLocalData: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
  storageSummary,
  onClearLocalData,
}) => {
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-[#5A5A68] mt-1">
          Configure audio export defaults, local storage and licensing information.
        </p>
      </div>

      {/* Audio Export Defaults */}
      <section className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-6 space-y-4 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#18181F]">
            Default Audio Export Preferences
          </h2>
          <Button
            size="sm"
            variant="ghost"
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
            onClick={() => onUpdateSettings(DEFAULT_STUDIO_SETTINGS)}
          >
            Reset Defaults
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3A3A46]">
              Sample Rate
            </label>
            <select
              value={settings.sampleRate}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  sampleRate: Number(e.target.value) as SampleRateOption,
                })
              }
              className="w-full h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
            >
              <option value={44100}>44.1 kHz (CD / Web)</option>
              <option value={48000}>48 kHz (Video / Broadcast)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3A3A46]">
              Channels
            </label>
            <select
              value={settings.channels}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  channels: Number(e.target.value) as ChannelOption,
                })
              }
              className="w-full h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
            >
              <option value={2}>Stereo (2 channels)</option>
              <option value={1}>Mono (1 channel)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3A3A46]">
              WAV Bit Depth
            </label>
            <select
              value={settings.bitDepth}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  bitDepth: Number(e.target.value) as BitDepthOption,
                })
              }
              className="w-full h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
            >
              <option value={16}>16-bit PCM</option>
              <option value={24}>24-bit PCM</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#3A3A46]">
              Preferred Format
            </label>
            <select
              value={settings.defaultExportFormat}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultExportFormat: e.target.value as ExportFormat,
                })
              }
              className="w-full h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F]"
            >
              <option value="wav">WAV (Lossless)</option>
              <option value="mp3">MP3 (192 kbps)</option>
              <option value="webm">OGG / WebM</option>
            </select>
          </div>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-[#18181F]/8 text-xs text-[#3A3A46] cursor-pointer">
          <span className="font-medium">
            Enable automatic peak normalisation (-1.0 dBFS ceiling)
          </span>
          <input
            type="checkbox"
            checked={settings.normalizeOnExport}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                normalizeOnExport: e.target.checked,
              })
            }
            className="accent-[#6D28D9] w-4 h-4"
          />
        </label>
      </section>

      {/* Local Storage */}
      <section className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-6 space-y-3 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-[#18181F]">Local Storage</h2>
            <p className="text-xs text-[#5A5A68] mt-0.5">
              IndexedDB projects &amp; LocalStorage preferences · {storageSummary}
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
            onClick={onClearLocalData}
          >
            Clear Saved Data
          </Button>
        </div>
      </section>

      {/* Usage & Licensing Policy */}
      <section className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-6 space-y-2.5 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#18181F]">
          <ShieldCheck className="w-4 h-4 text-[#6D28D9]" />
          Usage &amp; Licensing Policy
        </div>
        <p className="text-xs text-[#525260] leading-relaxed">
          All procedural presets and sounds you generate inside SoundKit by
          Nishtek are synthesized locally in your browser using original DSP code
          and are royalty-free for personal and commercial video, film, podcast,
          game and social media production. No AI training APIs or external audio
          services are used.
        </p>
        <p className="text-xs text-[#6B6B78] leading-relaxed">
          Any optional third-party foley samples added in future sample packs carry
          explicit source and commercial-use licence metadata separate from
          procedural presets.
        </p>
      </section>
    </div>
  );
};
