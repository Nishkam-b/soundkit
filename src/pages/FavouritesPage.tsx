import React from 'react';
import { Heart, Play, Sliders, Download } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import type { SoundRecipe } from '@/types/sound';

interface FavouritesPageProps {
  presets: SoundRecipe[];
  favouriteIds: Set<string>;
  onPreview: (recipe: SoundRecipe) => void;
  onCustomise: (recipe: SoundRecipe) => void;
  onToggleFavourite: (id: string) => void;
  onDownload: (recipe: SoundRecipe) => void;
  onBrowseLibrary: () => void;
}

export const FavouritesPage: React.FC<FavouritesPageProps> = ({
  presets,
  favouriteIds,
  onPreview,
  onCustomise,
  onToggleFavourite,
  onDownload,
  onBrowseLibrary,
}) => {
  const favPresets = presets.filter((p) => favouriteIds.has(p.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
          Favourites
        </h1>
        <p className="text-xs text-[#5A5A68] mt-1">
          Quick access to your starred sound presets.
        </p>
      </div>

      {favPresets.length === 0 ? (
        <EmptyState
          icon={<Heart className="w-5 h-5" />}
          title="No favourite sounds yet"
          description="Star sounds in the Sound Library or Home page to keep your go-to effects one click away."
          action={
            <Button variant="primary" size="sm" onClick={onBrowseLibrary}>
              Browse Sound Library
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {favPresets.map((preset) => (
            <div
              key={preset.id}
              className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-5 flex flex-col justify-between gap-4 shadow-[0_6px_20px_rgba(24,24,31,0.03)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Badge variant="accent">{preset.category}</Badge>
                  <button
                    type="button"
                    onClick={() => onToggleFavourite(preset.id)}
                    aria-label={`Remove ${preset.name} from favourites`}
                    className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center cursor-pointer"
                  >
                    <Heart className="w-4 h-4 fill-current" />
                  </button>
                </div>
                <h3 className="text-sm font-bold text-[#18181F]">{preset.name}</h3>
                <p className="text-xs text-[#5A5A68]">{preset.description}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#18181F]/8">
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Play className="w-3 h-3" />}
                    onClick={() => onPreview(preset)}
                  >
                    Preview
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
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Download className="w-3.5 h-3.5" />}
                  onClick={() => onDownload(preset)}
                >
                  WAV
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
