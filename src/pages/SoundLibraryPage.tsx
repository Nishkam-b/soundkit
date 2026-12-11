import React, { useMemo, useState } from 'react';
import {
  Search,
  Play,
  Square,
  Sliders,
  Heart,
  Download,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { SOUND_CATEGORIES } from '@/data/categories';
import {
  FOLEY_LIBRARY_POLICY,
  LICENSED_FOLEY_MANIFEST,
  type LicensedSampleAsset,
} from '@/data/sampleLibraryManifest';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { SoundCategory, SoundRecipe, SoundType } from '@/types/sound';

interface SoundLibraryPageProps {
  presets: SoundRecipe[];
  initialCategory?: SoundCategory | 'all';
  initialQuery?: string;
  favouriteIds: Set<string>;
  playingId: string | null;
  onPreview: (recipe: SoundRecipe) => void;
  onPreviewSample?: (sample: LicensedSampleAsset) => void;
  onDownloadSample?: (sample: LicensedSampleAsset) => void;
  onStopPreview: () => void;
  onCustomise: (recipe: SoundRecipe) => void;
  onToggleFavourite: (id: string) => void;
  onDownload: (recipe: SoundRecipe) => void;
}

type DurationFilter = 'all' | 'short' | 'medium' | 'long';

export const SoundLibraryPage: React.FC<SoundLibraryPageProps> = ({
  presets,
  initialCategory = 'all',
  initialQuery = '',
  favouriteIds,
  playingId,
  onPreview,
  onPreviewSample,
  onDownloadSample,
  onStopPreview,
  onCustomise,
  onToggleFavourite,
  onDownload,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<SoundCategory | 'all'>(
    initialCategory
  );
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');
  const [typeFilter, setTypeFilter] = useState<SoundType | 'all'>('all');
  const [onlyFavourites, setOnlyFavourites] = useState(false);
  const [sortRecent, setSortRecent] = useState(false);

  const availableTypes = useMemo(() => {
    const set = new Set<SoundType>();
    presets.forEach((p) => set.add(p.soundType));
    return Array.from(set);
  }, [presets]);

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = presets.filter((preset) => {
      if (categoryFilter !== 'all' && preset.category !== categoryFilter) {
        return false;
      }
      if (typeFilter !== 'all' && preset.soundType !== typeFilter) {
        return false;
      }
      if (onlyFavourites && !favouriteIds.has(preset.id)) {
        return false;
      }
      if (durationFilter === 'short' && preset.duration >= 1.0) return false;
      if (
        durationFilter === 'medium' &&
        (preset.duration < 1.0 || preset.duration > 3.0)
      ) {
        return false;
      }
      if (durationFilter === 'long' && preset.duration <= 3.0) return false;
      if (q) {
        const hay = `${preset.name} ${preset.description} ${preset.category} ${preset.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortRecent) {
      list = [...list].reverse();
    }
    return list;
  }, [
    presets,
    query,
    categoryFilter,
    typeFilter,
    onlyFavourites,
    durationFilter,
    sortRecent,
    favouriteIds,
  ]);

  const matchingFoleySamples = useMemo(() => {
    if (
      (categoryFilter !== 'all' && categoryFilter !== 'foley') ||
      typeFilter !== 'all' ||
      onlyFavourites
    ) {
      return [];
    }
    const q = query.trim().toLowerCase();
    return LICENSED_FOLEY_MANIFEST.filter((sample) => {
      if (durationFilter === 'short' && sample.duration >= 1.0) return false;
      if (
        durationFilter === 'medium' &&
        (sample.duration < 1.0 || sample.duration > 3.0)
      ) {
        return false;
      }
      if (durationFilter === 'long' && sample.duration <= 3.0) return false;
      if (!q) return true;
      const hay = `${sample.name} ${sample.description} ${sample.tags.join(' ')} foley cc0`.toLowerCase();
      return hay.includes(q);
    });
  }, [categoryFilter, typeFilter, onlyFavourites, durationFilter, query]);

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setDurationFilter('all');
    setTypeFilter('all');
    setOnlyFavourites(false);
    setSortRecent(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
            Sound Library
          </h1>
          <p className="text-xs text-[#5A5A68] mt-1">
            Every sound is synthesized procedurally in real time from a deterministic
            JSON recipe.
          </p>
        </div>
        <Badge variant="amber">
          {filteredPresets.length} of {presets.length} presets
        </Badge>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-3xl bg-white/90 border border-[#18181F]/12 p-4 space-y-3 shadow-[0_6px_20px_rgba(24,24,31,0.03)]">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B6B78] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, description, or tag..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-sm text-[#18181F] placeholder:text-[#8A8A96] focus:outline-none focus:border-[#7C3AED]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as SoundCategory | 'all')
              }
              aria-label="Filter by category"
              className="h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="all">All Categories</option>
              {SOUND_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              value={durationFilter}
              onChange={(e) =>
                setDurationFilter(e.target.value as DurationFilter)
              }
              aria-label="Filter by duration"
              className="h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="all">Any Duration</option>
              <option value="short">Short (&lt; 1.0s)</option>
              <option value="medium">Medium (1.0s – 3.0s)</option>
              <option value="long">Long (&gt; 3.0s)</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as SoundType | 'all')}
              aria-label="Filter by sound type"
              className="h-10 px-3.5 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-xs font-medium text-[#18181F] focus:outline-none focus:border-[#7C3AED]"
            >
              <option value="all">All Sound Types</option>
              {availableTypes.map((t) => (
                <option key={t} value={t}>
                  {t.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#18181F]/8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyFavourites((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                onlyFavourites
                  ? 'bg-[#EDE9FE] text-[#5B21B6] border-[#7C3AED]/30'
                  : 'bg-[#FAF8F4] text-[#5A5A68] border-[#18181F]/12 hover:text-[#18181F]'
              }`}
            >
              <Heart className={`w-3 h-3 ${onlyFavourites ? 'fill-current' : ''}`} />
              Favourites Only
            </button>

            <button
              type="button"
              onClick={() => setSortRecent((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                sortRecent
                  ? 'bg-[#EDE9FE] text-[#5B21B6] border-[#7C3AED]/30'
                  : 'bg-[#FAF8F4] text-[#5A5A68] border-[#18181F]/12 hover:text-[#18181F]'
              }`}
            >
              <Filter className="w-3 h-3" />
              Recently Added
            </button>
          </div>

          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="w-3 h-3" />}
            onClick={resetFilters}
          >
            Reset Filters
          </Button>
        </div>
      </div>

      {/* Licensed CC0 Foley Samples (Kept strictly separate from procedural recipes) */}
      {matchingFoleySamples.length > 0 && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-sm font-bold text-[#18181F]">
                Licensed Acoustic Foley Samples (CC0 1.0)
              </h2>
              <p className="text-[11px] text-[#5A5A68]">{FOLEY_LIBRARY_POLICY}</p>
            </div>
            <Badge variant="mint">
              {matchingFoleySamples.length} Verified CC0 Recordings
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {matchingFoleySamples.map((sample) => {
              const isPlaying = playingId === sample.id;
              return (
                <div
                  key={sample.id}
                  className="rounded-3xl bg-[#FAF8F4] border border-[#18181F]/12 p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Badge variant="mint">foley · {sample.licenseType}</Badge>
                        <Badge variant="outline">recording</Badge>
                      </div>
                      <span className="font-mono text-[11px] font-medium text-[#5A5A68] bg-white px-2 py-0.5 rounded-full border border-[#18181F]/10">
                        {sample.duration.toFixed(2)}s
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#18181F]">
                        {sample.name}
                      </h3>
                      <p className="text-xs text-[#5A5A68] mt-1 leading-relaxed">
                        {sample.description}
                      </p>
                      <div className="text-[10px] text-[#6B6B78] mt-1.5">
                        Source: {sample.source} · Commercial Use Permitted
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#18181F]/8">
                    {onPreviewSample && (
                      <Button
                        size="sm"
                        variant={isPlaying ? 'primary' : 'secondary'}
                        leftIcon={
                          isPlaying ? (
                            <Square className="w-3 h-3 fill-current" />
                          ) : (
                            <Play className="w-3 h-3 fill-current" />
                          )
                        }
                        onClick={() =>
                          isPlaying ? onStopPreview() : onPreviewSample(sample)
                        }
                      >
                        {isPlaying ? 'Stop' : 'Preview'}
                      </Button>
                    )}
                    {onDownloadSample && (
                      <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<Download className="w-3.5 h-3.5" />}
                        onClick={() => onDownloadSample(sample)}
                      >
                        MP3
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Results Grid */}
      {filteredPresets.length === 0 && matchingFoleySamples.length === 0 ? (
        <EmptyState
          icon={<Search className="w-5 h-5" />}
          title="No matching sound presets"
          description="Try clearing a filter or searching with another keyword."
          action={
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {filteredPresets.map((preset) => {
            const isPlaying = playingId === preset.id;
            const isFav = favouriteIds.has(preset.id);
            return (
              <div
                key={preset.id}
                className="rounded-3xl bg-white/95 border border-[#18181F]/12 hover:border-[#18181F]/28 p-4 flex flex-col justify-between gap-4 shadow-[0_4px_16px_rgba(24,24,31,0.03)] transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="accent">{preset.category}</Badge>
                      <Badge variant="outline">{preset.soundType}</Badge>
                    </div>
                    <span className="font-mono text-[11px] font-medium text-[#5A5A68] bg-[#FAF8F4] px-2 py-0.5 rounded-full border border-[#18181F]/10">
                      {preset.duration.toFixed(2)}s
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-[#18181F]">
                      {preset.name}
                    </h3>
                    <p className="text-xs text-[#5A5A68] mt-1 leading-relaxed">
                      {preset.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#18181F]/8">
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant={isPlaying ? 'primary' : 'secondary'}
                      leftIcon={
                        isPlaying ? (
                          <Square className="w-3 h-3 fill-current" />
                        ) : (
                          <Play className="w-3 h-3 fill-current" />
                        )
                      }
                      onClick={() =>
                        isPlaying ? onStopPreview() : onPreview(preset)
                      }
                    >
                      {isPlaying ? 'Stop' : 'Preview'}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Sliders className="w-3.5 h-3.5" />}
                      onClick={() => onCustomise(preset)}
                    >
                      Customise
                    </Button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(preset.id)}
                      aria-label={`Favourite ${preset.name}`}
                      className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                        isFav
                          ? 'text-[#6D28D9] bg-[#EDE9FE] border-[#7C3AED]/35'
                          : 'text-[#6B6B78] bg-[#FAF8F4] border-[#18181F]/12 hover:text-[#18181F]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownload(preset)}
                      aria-label={`Download ${preset.name}`}
                      className="w-8 h-8 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#18181F] hover:bg-[#18181F] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
