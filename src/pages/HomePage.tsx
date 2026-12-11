import React, { useState } from 'react';
import {
  Search,
  Sliders,
  Layers,
  ArrowUpRight,
  Sparkles,
  Play,
  Heart,
  FolderHeart,
  AudioWaveform,
} from 'lucide-react';
import { SOUND_CATEGORIES } from '@/data/categories';
import { LICENSED_FOLEY_MANIFEST } from '@/data/sampleLibraryManifest';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { NavSection, SavedProject, SoundCategory, SoundRecipe } from '@/types/sound';

interface HomePageProps {
  presets: SoundRecipe[];
  recentRecipes: SoundRecipe[];
  recentProjects: SavedProject[];
  favouriteIds: Set<string>;
  onNavigate: (section: NavSection) => void;
  onSelectCategory: (category: SoundCategory) => void;
  onOpenGenerator: (recipe: SoundRecipe) => void;
  onPreviewRecipe?: (recipe: SoundRecipe) => void;
  onSearchLibrary: (query: string) => void;
  onToggleFavourite: (id: string) => void;
}

const FEATURED_THEMES = [
  {
    headerBg: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9]',
    pill: 'bg-[#FEF08A] text-[#18181F]',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#3454E8] to-[#243B9E]',
    pill: 'bg-[#CCFBF1] text-[#115E59]',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#FF6F59] to-[#E04F3A]',
    pill: 'bg-white text-[#18181F]',
  },
  {
    headerBg: 'bg-gradient-to-br from-[#1F2430] to-[#11131A]',
    pill: 'bg-[#DDD6FE] text-[#4C1D95]',
  },
];

const CATEGORY_GRADIENTS: Record<SoundCategory, string> = {
  cinematic: 'from-[#EDE9FE] via-[#F5F3FF] to-white',
  transitions: 'from-[#FFE4D9] via-[#FFF3EE] to-white',
  technology: 'from-[#DCEEFF] via-[#EFF7FF] to-white',
  ui: 'from-[#D1FAE5] via-[#ECFDF5] to-white',
  cartoon: 'from-[#FEF3C7] via-[#FFFBEB] to-white',
  fantasy: 'from-[#FCE7F3] via-[#FDF2F8] to-white',
  environment: 'from-[#E0F2FE] via-[#F0F9FF] to-white',
  mechanical: 'from-[#EFECE6] via-[#F8F6F2] to-white',
  foley: 'from-[#FFEDD5] via-[#FFF7ED] to-white',
  gaming: 'from-[#E0E7FF] via-[#EEF2FF] to-white',
};

export const HomePage: React.FC<HomePageProps> = ({
  presets,
  recentRecipes,
  recentProjects,
  favouriteIds,
  onNavigate,
  onSelectCategory,
  onOpenGenerator,
  onPreviewRecipe,
  onSearchLibrary,
  onToggleFavourite,
}) => {
  const [searchInput, setSearchInput] = useState('');

  const featuredPresets = presets.filter((p) => p.featured).slice(0, 4);
  const quickShortcuts = presets.slice(0, 4);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchLibrary(searchInput);
  };

  return (
    <div className="space-y-8">
      {/* Top Pill Search & Quick Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#6B6B78] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search sound effects (whoosh, impact, glitch, UI)..."
              className="w-full h-11 pl-11 pr-4 rounded-full bg-white/90 border border-[#18181F]/12 text-sm text-[#18181F] placeholder:text-[#8A8A96] shadow-[0_2px_10px_rgba(24,24,31,0.03)] focus:outline-none focus:border-[#7C3AED]"
            />
          </div>
          <Button type="submit" variant="secondary" size="lg">
            Search
          </Button>
        </form>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="lg"
            leftIcon={<Layers className="w-4 h-4" />}
            onClick={() => onNavigate('editor')}
          >
            Sound Editor
          </Button>
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Sliders className="w-4 h-4" />}
            onClick={() => onNavigate('generator')}
          >
            Open Generator
          </Button>
        </div>
      </div>

      {/* Editorial Bento Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-md border border-[#18181F]/12 p-6 sm:p-8 shadow-[0_14px_40px_rgba(24,24,31,0.05)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EDE9FE] text-[#5B21B6] border border-[#7C3AED]/20">
                <Sparkles className="w-3 h-3" />
                Procedural Sound Studio
              </span>
              <span className="-rotate-2 inline-flex items-center text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FEF08A] text-[#18181F] border border-[#18181F]/15">
                {presets.length} Recipes
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#18181F] leading-[1.18]">
              Create{' '}
              <span className="inline-flex items-center justify-center px-3 py-0.5 mx-0.5 rounded-full bg-[#FBBF24] text-[#18181F] align-middle">
                <AudioWaveform className="w-5 h-5" />
              </span>{' '}
              Professional Sound Effects.
            </h1>

            <p className="text-sm sm:text-base text-[#525260] leading-relaxed max-w-xl">
              No expensive software. No AI credits. Just sound. Generate, layer,
              customise and export studio-grade WAV &amp; MP3 effects locally in
              your browser.
            </p>
          </div>

          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2.5 shrink-0">
            <div className="rounded-2xl bg-[#FAF8F4] border border-[#18181F]/10 px-4 py-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#7C7C8A]">
                Synthesis
              </div>
              <div className="text-sm font-bold text-[#18181F] mt-0.5">
                100% Local DSP
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF8F4] border border-[#18181F]/10 px-4 py-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#7C7C8A]">
                Export Formats
              </div>
              <div className="text-sm font-bold text-[#18181F] mt-0.5">
                24-bit WAV · MP3
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF8F4] border border-[#18181F]/10 px-4 py-3">
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#7C7C8A]">
                Licensing
              </div>
              <div className="text-sm font-bold text-[#0F766E] mt-0.5">
                Royalty-Free
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Sound Effects (Tactile Accent Cards inspired by Image 2) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#18181F] tracking-tight">
              Featured Sound Effects
            </h2>
            <p className="text-xs text-[#6B6B78]">
              Flagship procedural engines ready to preview, tweak and export
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
            onClick={() => onNavigate('library')}
          >
            Browse all {presets.length} sounds
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {featuredPresets.map((preset, idx) => {
            const isFav = favouriteIds.has(preset.id);
            const theme = FEATURED_THEMES[idx % FEATURED_THEMES.length];
            return (
              <div
                key={preset.id}
                className="rounded-3xl bg-white border border-[#18181F]/12 overflow-hidden shadow-[0_6px_24px_rgba(24,24,31,0.04)] hover:-translate-y-0.5 transition-all flex flex-col justify-between"
              >
                {/* Colorful Graphic Header Strip */}
                <div className={`${theme.headerBg} p-4 text-white relative`}>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`-rotate-2 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-[#18181F]/15 ${theme.pill}`}
                    >
                      {preset.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavourite(preset.id)}
                      aria-label={`Favourite ${preset.name}`}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                        isFav
                          ? 'bg-white text-[#6D28D9]'
                          : 'bg-white/20 text-white hover:bg-white/30'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <h3 className="text-base font-bold mt-4 tracking-tight">
                    {preset.name}
                  </h3>
                  <div className="text-[11px] font-mono text-white/80 mt-0.5">
                    {preset.duration.toFixed(2)}s · {preset.layers.length} layers
                  </div>
                </div>

                {/* Card Body & Controls */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <p className="text-xs text-[#525260] leading-relaxed line-clamp-2">
                    {preset.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#18181F]/8">
                    {onPreviewRecipe && (
                      <button
                        type="button"
                        onClick={() => onPreviewRecipe(preset)}
                        aria-label={`Play ${preset.name}`}
                        className="w-9 h-9 rounded-full bg-[#18181F] text-white hover:bg-[#6D28D9] flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                      </button>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      rightIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                      onClick={() => onOpenGenerator(preset)}
                    >
                      Customise
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sound Categories Bento Grid (Inspired by Images 1 & 3) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#18181F] tracking-tight">
              Sound Categories
            </h2>
            <p className="text-xs text-[#6B6B78]">
              Explore curated procedural collections across 10 creative domains
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3.5">
          {SOUND_CATEGORIES.map((cat) => {
            const count =
              cat.id === 'foley'
                ? LICENSED_FOLEY_MANIFEST.length
                : presets.filter((p) => p.category === cat.id).length;
            const grad = CATEGORY_GRADIENTS[cat.id];
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`text-left rounded-3xl bg-gradient-to-br ${grad} border border-[#18181F]/12 hover:border-[#18181F]/28 hover:-translate-y-0.5 p-4 transition-all group cursor-pointer shadow-[0_4px_16px_rgba(24,24,31,0.03)] flex flex-col justify-between min-h-[134px]`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B6B78]">
                      {cat.accentHint}
                    </span>
                    <div className="text-sm font-bold text-[#18181F] mt-0.5">
                      {cat.name}
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-white border border-[#18181F]/12 flex items-center justify-center text-[#18181F] group-hover:bg-[#18181F] group-hover:text-white transition-colors shrink-0">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-2">
                  <p className="text-[11px] text-[#525260] line-clamp-2 leading-snug">
                    {cat.description}
                  </p>
                  <Badge variant="outline" className="shrink-0">
                    {cat.id === 'foley' ? `${count} CC0` : count}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Bottom Bento Row: Quick Shortcuts, Recently Generated, Saved Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Quick Generator Shortcuts */}
        <section className="rounded-3xl bg-white/90 border border-[#18181F]/12 p-5 space-y-3.5 shadow-[0_6px_24px_rgba(24,24,31,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181F] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#7C3AED]" />
              Quick Generator Shortcuts
            </h2>
          </div>
          <div className="space-y-2">
            {quickShortcuts.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onOpenGenerator(preset)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-2xl bg-[#FAF8F4] hover:bg-[#F3EFE6] border border-[#18181F]/10 text-left transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#EDE9FE] text-[#5B21B6] flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#18181F] truncate">
                      {preset.name}
                    </div>
                    <div className="text-[11px] text-[#6B6B78] capitalize">
                      {preset.category} · {preset.duration.toFixed(1)}s
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6B78] shrink-0" />
              </button>
            ))}
          </div>
        </section>

        {/* Recently Generated */}
        <section className="rounded-3xl bg-white/90 border border-[#18181F]/12 p-5 space-y-3.5 shadow-[0_6px_24px_rgba(24,24,31,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181F]">
              Recently Generated
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('generator')}
              className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
            >
              Generator
            </button>
          </div>
          {recentRecipes.length === 0 ? (
            <p className="text-xs text-[#6B6B78] leading-relaxed">
              Sounds you preview or customise appear here for instant one-click
              recall.
            </p>
          ) : (
            <div className="space-y-2">
              {recentRecipes.slice(0, 4).map((item) => (
                <button
                  key={`${item.id}-${item.seed}`}
                  type="button"
                  onClick={() => onOpenGenerator(item)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-2xl bg-[#FAF8F4] hover:bg-[#F3EFE6] border border-[#18181F]/10 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#18181F] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono text-[#6B6B78]">
                      Seed #{item.seed} · {item.duration.toFixed(2)}s
                    </div>
                  </div>
                  <Sliders className="w-3.5 h-3.5 text-[#6B6B78] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Recently Saved Projects */}
        <section className="rounded-3xl bg-white/90 border border-[#18181F]/12 p-5 space-y-3.5 shadow-[0_6px_24px_rgba(24,24,31,0.03)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#18181F] flex items-center gap-2">
              <FolderHeart className="w-4 h-4 text-[#7C3AED]" />
              Recently Saved Projects
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('creations')}
              className="text-xs font-semibold text-[#6D28D9] hover:underline cursor-pointer"
            >
              View all
            </button>
          </div>
          {recentProjects.length === 0 ? (
            <p className="text-xs text-[#6B6B78] leading-relaxed">
              Save generated sounds or multitrack mixes to IndexedDB and reopen
              them anytime.
            </p>
          ) : (
            <div className="space-y-2">
              {recentProjects.slice(0, 4).map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => onNavigate('creations')}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-2xl bg-[#FAF8F4] hover:bg-[#F3EFE6] border border-[#18181F]/10 text-left cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#18181F] truncate">
                      {proj.name}
                    </div>
                    <div className="text-[11px] text-[#6B6B78] capitalize">
                      {proj.kind} · {proj.duration.toFixed(2)}s
                    </div>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#6B6B78] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
