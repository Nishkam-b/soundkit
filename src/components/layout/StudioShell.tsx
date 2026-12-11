import React from 'react';
import { Sidebar } from './Sidebar';
import { MobileNav } from './MobileNav';
import type { NavSection } from '@/types/sound';

interface StudioShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  presetCount: number;
  creationsCount: number;
  favouritesCount: number;
  children: React.ReactNode;
}

export const StudioShell: React.FC<StudioShellProps> = ({
  activeSection,
  onNavigate,
  presetCount,
  creationsCount,
  favouritesCount,
  children,
}) => {
  return (
    <div className="min-h-screen text-[#18181F] flex flex-col lg:flex-row">
      <Sidebar
        activeSection={activeSection}
        onNavigate={onNavigate}
        presetCount={presetCount}
        creationsCount={creationsCount}
        favouritesCount={favouritesCount}
      />
      <MobileNav activeSection={activeSection} onNavigate={onNavigate} />
      <main className="flex-1 min-w-0 pb-28 lg:pb-10">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </div>
      </main>
    </div>
  );
};
