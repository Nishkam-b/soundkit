import React, { useRef } from 'react';
import {
  FolderHeart,
  Copy,
  Trash2,
  Download,
  ArrowUpRight,
  Upload,
  FileJson,
  HardDrive,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import type { SavedProject } from '@/types/sound';

interface MyCreationsPageProps {
  projects: SavedProject[];
  storageSummary: string;
  onReopenProject: (project: SavedProject) => void;
  onRenameProject: (id: string, name: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onRerenderDownload: (project: SavedProject) => void;
  onExportRecipeJson: (project: SavedProject) => void;
  onImportRecipeJson: (file: File) => void;
}

export const MyCreationsPage: React.FC<MyCreationsPageProps> = ({
  projects,
  storageSummary,
  onReopenProject,
  onRenameProject,
  onDuplicateProject,
  onDeleteProject,
  onRerenderDownload,
  onExportRecipeJson,
  onImportRecipeJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportRecipeJson(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#18181F] tracking-tight">
            My Creations
          </h1>
          <p className="text-xs text-[#5A5A68] mt-1">
            Locally persisted projects, custom recipes and multitrack arrangements
            in IndexedDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-mono text-[#3A3A46] bg-white border border-[#18181F]/12 px-3.5 py-2 rounded-full whitespace-nowrap shrink-0">
            <HardDrive className="w-3.5 h-3.5 text-[#7C3AED]" />
            {storageSummary}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="md"
            className="whitespace-nowrap shrink-0"
            leftIcon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => fileInputRef.current?.click()}
          >
            Import Recipe JSON
          </Button>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderHeart className="w-5 h-5" />}
          title="No saved creations yet"
          description="Generate a custom sound in the Sound Generator or layer sounds in the Sound Editor, then save them locally here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-3xl bg-white/95 border border-[#18181F]/12 p-5 flex flex-col justify-between gap-4 shadow-[0_6px_20px_rgba(24,24,31,0.03)]"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={proj.kind === 'multitrack' ? 'mint' : 'accent'}>
                    {proj.kind}
                  </Badge>
                  <span className="font-mono text-[11px] font-medium text-[#5A5A68] bg-[#FAF8F4] px-2.5 py-0.5 rounded-full border border-[#18181F]/10">
                    {proj.duration.toFixed(2)}s
                  </span>
                </div>
                <input
                  type="text"
                  defaultValue={proj.name}
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== proj.name) {
                      onRenameProject(proj.id, next);
                    }
                  }}
                  aria-label="Project name"
                  className="w-full bg-transparent text-sm font-bold text-[#18181F] border-b border-transparent focus:border-[#7C3AED] focus:outline-none py-0.5"
                />
                <div className="text-[11px] text-[#6B6B78]">
                  Updated {new Date(proj.updatedAt).toLocaleString()}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-3 border-t border-[#18181F]/8">
                <Button
                  size="sm"
                  variant="primary"
                  rightIcon={<ArrowUpRight className="w-3 h-3" />}
                  onClick={() => onReopenProject(proj)}
                >
                  Open
                </Button>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="secondary"
                    leftIcon={<Download className="w-3 h-3" />}
                    onClick={() => onRerenderDownload(proj)}
                    title="Re-render and download"
                  >
                    Export
                  </Button>
                  {proj.recipe && (
                    <button
                      type="button"
                      onClick={() => onExportRecipeJson(proj)}
                      title="Export JSON Recipe"
                      className="w-8 h-8 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F] flex items-center justify-center cursor-pointer"
                    >
                      <FileJson className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDuplicateProject(proj.id)}
                    title="Duplicate project"
                    className="w-8 h-8 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#5A5A68] hover:text-[#18181F] flex items-center justify-center cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProject(proj.id)}
                    title="Delete project"
                    className="w-8 h-8 rounded-full bg-[#FAF8F4] border border-[#18181F]/12 text-[#5A5A68] hover:text-[#B42318] flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
