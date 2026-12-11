import React from 'react';
import {
  Home,
  Library,
  Sliders,
  Layers,
  FolderHeart,
  Heart,
  Settings,
  AudioWaveform,
} from 'lucide-react';
import type { NavSection } from '@/types/sound';

interface MobileNavProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const COMPACT_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'generator', label: 'Generator', icon: Sliders },
  { id: 'editor', label: 'Editor', icon: Layers },
  { id: 'creations', label: 'Creations', icon: FolderHeart },
  { id: 'favourites', label: 'Favs', icon: Heart },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const MobileNav: React.FC<MobileNavProps> = ({
  activeSection,
  onNavigate,
}) => {
  return (
    <>
      <header className="lg:hidden sticky top-0 z-30 bg-white/85 backdrop-blur-lg border-b border-[#18181F]/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#FF8C69] via-[#A78BFA] to-[#60A5FA] p-[1px]">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-[#18181F]">
              <AudioWaveform className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tracking-tight text-[#18181F]">
              SOUNDKIT
            </span>
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#18181F] text-white tracking-wider">
              NISHTEK
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="p-2 rounded-full text-[#5A5A68] hover:text-[#18181F] hover:bg-[#18181F]/5"
          aria-label="Open Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
        <a href="#" className="text-[12px] font-bold px-3 py-1.5 rounded-full bg-[#FFC72C] border-2 border-[#1B1340] text-[#1B1340]">← Soundboard</a>
      </header>

      <nav
        className="lg:hidden fixed bottom-2 inset-x-2 z-30 rounded-full bg-white/90 backdrop-blur-xl border border-[#18181F]/12 shadow-lg px-2 py-1.5 flex items-center justify-around"
        aria-label="Mobile navigation"
      >
        {COMPACT_ITEMS.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-full text-[10px] font-semibold transition-colors ${
                isActive
                  ? 'text-[#6D28D9] bg-[#EDE9FE]'
                  : 'text-[#5A5A68] hover:text-[#18181F]'
              }`}
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
