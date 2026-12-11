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

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  presetCount: number;
  creationsCount: number;
  favouritesCount: number;
}

interface NavItem {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onNavigate,
  presetCount,
  creationsCount,
  favouritesCount,
}) => {
  const navItems: NavItem[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'library', label: 'Sound Library', icon: Library, badge: presetCount },
    { id: 'generator', label: 'Sound Generator', icon: Sliders },
    { id: 'editor', label: 'Sound Editor', icon: Layers },
    { id: 'creations', label: 'My Creations', icon: FolderHeart, badge: creationsCount },
    { id: 'favourites', label: 'Favourites', icon: Heart, badge: favouritesCount },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 m-3.5 mr-0 rounded-3xl bg-white/80 backdrop-blur-xl border border-[#18181F]/10 shadow-[0_12px_36px_rgba(24,24,31,0.05)] h-[calc(100vh-1.75rem)] sticky top-3.5 select-none overflow-hidden">
      {/* Brand Header */}
      <div className="px-5 pt-5 pb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF8C69] via-[#A78BFA] to-[#60A5FA] p-[1px] shadow-sm shrink-0">
          <div className="w-full h-full rounded-full bg-white/90 flex items-center justify-center text-[#18181F]">
            <AudioWaveform className="w-5 h-5" />
          </div>
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold tracking-tight text-[#18181F]">
              SOUNDKIT
            </span>
            <span className="-rotate-6 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#18181F] text-white tracking-wider">
              STUDIO
            </span>
          </div>
          <div className="text-[10px] font-semibold tracking-[0.2em] text-[#6B6B78] uppercase mt-0.5">
            by NISHTEK
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="px-5 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E8E9B]">
        Workspace
      </div>
      <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-full text-[13px] transition-all cursor-pointer ${
                isActive
                  ? 'bg-white text-[#18181F] font-semibold shadow-[0_4px_14px_rgba(24,24,31,0.07)] border border-[#18181F]/10'
                  : 'text-[#5A5A68] hover:text-[#18181F] hover:bg-white/60 border border-transparent font-medium'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`w-4 h-4 ${isActive ? 'text-[#7C3AED]' : 'text-[#7C7C8A]'}`}
                />
                <span>{item.label}</span>
              </span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#EDE9FE] text-[#5B21B6] font-semibold'
                      : 'bg-[#EFECE4] text-[#5A5A68]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Studio Status Footer */}
      <div className="p-3.5 space-y-2.5">
        <a
          href="#"
          className="flex items-center justify-center gap-2 w-full rounded-2xl bg-[#FFC72C] border-2 border-[#1B1340] px-3 py-2.5 text-[13px] font-bold text-[#1B1340] shadow-[3px_3px_0_#1B1340] hover:-translate-y-px transition-transform"
        >
          ← Horn OK Please soundboard
        </a>
        <div className="rounded-2xl bg-[#FAF8F4] border border-[#18181F]/10 p-3.5 space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#5A5A68] font-medium">Audio Engine</span>
            <span className="inline-flex items-center gap-1.5 text-[#0F766E] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              Local DSP
            </span>
          </div>
          <p className="text-[11px] text-[#6B6B78] leading-snug">
            100% procedural Web Audio synthesis. Zero AI credits.
          </p>
        </div>
      </div>
    </aside>
  );
};
