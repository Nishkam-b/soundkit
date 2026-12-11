import { useCallback, useEffect, useRef, useState } from 'react';
import { StudioShell } from '@/components/layout/StudioShell';
import { HomePage } from '@/pages/HomePage';
import { SoundLibraryPage } from '@/pages/SoundLibraryPage';
import { SoundGeneratorPage } from '@/pages/SoundGeneratorPage';
import { SoundEditorPage } from '@/pages/SoundEditorPage';
import { MyCreationsPage } from '@/pages/MyCreationsPage';
import { FavouritesPage } from '@/pages/FavouritesPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ALL_PRESETS } from '@/data/presetsCatalog';
import type { LicensedSampleAsset } from '@/data/sampleLibraryManifest';
import { audioEngine } from '@/audio-engine/AudioEngine';
import {
  renderCompositionOffline,
  renderRecipeOffline,
} from '@/audio-engine/OfflineRenderer';
import { audioBufferToWavBlob } from '@/audio-engine/WAVEncoder';
import { encodeAudioBuffer } from '@/audio-engine/ExportEncoders';
import { randomiseRecipe } from '@/audio-engine/Randomiser';
import {
  parseRecipeJson,
  serializeRecipeJson,
} from '@/audio-engine/RecipeValidator';
import {
  clearAllProjects,
  deleteProject,
  estimateStorageUsageLabel,
  listProjects,
  loadFavourites,
  loadStudioSettings,
  saveFavourites,
  saveProject,
  saveStudioSettings,
} from '@/storage/IndexedDbStore';
import { buildExportFilename, triggerBlobDownload } from '@/utils/download';
import type { WaveformPlayerHandle } from '@/components/audio/WaveformPlayer';
import {
  type BitDepthOption,
  type ChannelOption,
  type EditorTrackLayer,
  type ExportFormat,
  type NavSection,
  type SampleRateOption,
  type SavedProject,
  type SoundCategory,
  type SoundRecipe,
  type StudioSettings,
} from '@/types/sound';

export function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('home');
  const [libraryCategory, setLibraryCategory] = useState<SoundCategory | 'all'>(
    'all'
  );
  const [libraryQuery, setLibraryQuery] = useState('');

  const [presets] = useState<SoundRecipe[]>(ALL_PRESETS);
  const [activeRecipe, setActiveRecipe] = useState<SoundRecipe | null>(
    ALL_PRESETS[0] ?? null
  );
  const [recentRecipes, setRecentRecipes] = useState<SoundRecipe[]>([]);
  const [favouriteIds, setFavouriteIds] = useState<Set<string>>(() =>
    loadFavourites()
  );
  const [projects, setProjects] = useState<SavedProject[]>([]);
  const [storageSummary, setStorageSummary] = useState('0 B used locally');

  // Multitrack editor state
  const [editorTracks, setEditorTracks] = useState<EditorTrackLayer[]>([]);
  const [editorProjectName, setEditorProjectName] = useState('Untitled Mix');
  const [isEditorPlaying, setIsEditorPlaying] = useState(false);
  const [isEditorRendering, setIsEditorRendering] = useState(false);
  const [editorRenderProgress, setEditorRenderProgress] = useState(0);
  const editorAbortRef = useRef<AbortController | null>(null);

  // Playback & waveform state for Generator / Library
  const [libraryPlayingId, setLibraryPlayingId] = useState<string | null>(null);
  const [generatorAudioBlob, setGeneratorAudioBlob] = useState<Blob | null>(null);
  const [generatorPeakDb, setGeneratorPeakDb] = useState<number | null>(null);
  const [isGeneratorRendering, setIsGeneratorRendering] = useState(false);
  const [isGeneratorPlaying, setIsGeneratorPlaying] = useState(false);
  const [generatorPlaybackTime, setGeneratorPlaybackTime] = useState(0);
  const waveformRef = useRef<WaveformPlayerHandle | null>(null);
  const renderAbortRef = useRef<AbortController | null>(null);
  const sampleAudioRef = useRef<HTMLAudioElement | null>(null);

  const [settings, setSettings] = useState<StudioSettings>(() =>
    loadStudioSettings()
  );
  const [exportFormat, setExportFormat] = useState<ExportFormat>(
    settings.defaultExportFormat
  );
  const [exportSampleRate, setExportSampleRate] = useState<SampleRateOption>(
    settings.sampleRate
  );
  const [exportChannels, setExportChannels] = useState<ChannelOption>(
    settings.channels
  );
  const [exportBitDepth, setExportBitDepth] = useState<BitDepthOption>(
    settings.bitDepth
  );
  const [normalizeExport, setNormalizeExport] = useState<boolean>(
    settings.normalizeOnExport
  );
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3600);
  }, []);

  // Load saved IndexedDB projects on mount
  useEffect(() => {
    void listProjects().then((loaded) => {
      setProjects(loaded);
      void estimateStorageUsageLabel(loaded).then(setStorageSummary);
    });
  }, []);

  // Update storage usage whenever projects change
  useEffect(() => {
    void estimateStorageUsageLabel(projects).then(setStorageSummary);
  }, [projects]);

  // Persist settings and favourites
  useEffect(() => {
    saveStudioSettings(settings);
  }, [settings]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeSection]);

  useEffect(() => {
    saveFavourites(favouriteIds);
  }, [favouriteIds]);

  // Render active generator recipe into a real WAV blob for WaveSurfer playback & display
  useEffect(() => {
    if (!activeRecipe) {
      setGeneratorAudioBlob(null);
      setGeneratorPeakDb(null);
      return;
    }

    renderAbortRef.current?.abort();
    const controller = new AbortController();
    renderAbortRef.current = controller;

    setIsGeneratorRendering(true);
    setIsGeneratorPlaying(false);
    setGeneratorPlaybackTime(0);

    const timer = setTimeout(() => {
      void renderRecipeOffline(activeRecipe, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: normalizeExport,
        targetPeakDb: settings.targetPeakDb,
        signal: controller.signal,
      })
        .then((result) => {
          if (controller.signal.aborted) return;
          const wavBlob = audioBufferToWavBlob(result.buffer, 16);
          setGeneratorAudioBlob(wavBlob);
          setGeneratorPeakDb(result.peakAnalysis.peakDb);
          setIsGeneratorRendering(false);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setIsGeneratorRendering(false);
        });
    }, 80);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [
    activeRecipe,
    settings.sampleRate,
    settings.channels,
    settings.targetPeakDb,
    normalizeExport,
  ]);

  const toggleFavourite = (id: string) => {
    setFavouriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectCategory = (category: SoundCategory) => {
    setLibraryCategory(category);
    setActiveSection('library');
  };

  const handleSearchLibrary = (query: string) => {
    setLibraryQuery(query);
    setActiveSection('library');
  };

  const recordRecent = (recipe: SoundRecipe) => {
    setRecentRecipes((prev) =>
      [recipe, ...prev.filter((r) => r.id !== recipe.id)].slice(0, 8)
    );
  };

  const handleOpenGenerator = (recipe: SoundRecipe) => {
    audioEngine.stopPlayback();
    setLibraryPlayingId(null);
    setIsEditorPlaying(false);
    setActiveRecipe(structuredClone(recipe));
    recordRecent(recipe);
    setActiveSection('generator');
  };

  const handlePreviewRecipe = async (recipe: SoundRecipe) => {
    try {
      handleStopPreview();
      waveformRef.current?.stop();
      setIsEditorPlaying(false);
      setLibraryPlayingId(recipe.id);
      recordRecent(recipe);
      await audioEngine.previewRecipe(recipe, {
        onEnded: () => setLibraryPlayingId(null),
      });
    } catch {
      setLibraryPlayingId(null);
      notify('Could not start audio playback. Click again to unlock Web Audio.');
    }
  };

  const handleStopPreview = () => {
    audioEngine.stopPlayback();
    if (sampleAudioRef.current) {
      sampleAudioRef.current.pause();
      sampleAudioRef.current.currentTime = 0;
      sampleAudioRef.current = null;
    }
    setLibraryPlayingId(null);
    setIsEditorPlaying(false);
  };

  const handlePreviewSample = async (sample: LicensedSampleAsset) => {
    try {
      handleStopPreview();
      waveformRef.current?.stop();
      const audio = new Audio(sample.localUrl);
      sampleAudioRef.current = audio;
      setLibraryPlayingId(sample.id);
      audio.onended = () => {
        if (sampleAudioRef.current === audio) {
          sampleAudioRef.current = null;
          setLibraryPlayingId(null);
        }
      };
      await audio.play();
    } catch {
      setLibraryPlayingId(null);
      notify('Could not play CC0 sample audio.');
    }
  };

  const handleDownloadSample = async (sample: LicensedSampleAsset) => {
    try {
      const res = await fetch(sample.localUrl);
      if (!res.ok) throw new Error('Sample file not found');
      const blob = await res.blob();
      triggerBlobDownload(blob, buildExportFilename(sample.name, 'mp3', 'CC0'));
      notify(`Downloaded ${sample.name} (CC0)`);
    } catch {
      notify('Could not download sample file.');
    }
  };

  const handleExportRecipe = async (
    recipe: SoundRecipe,
    opts?: {
      format?: ExportFormat;
      sampleRate?: SampleRateOption;
      channels?: ChannelOption;
      bitDepth?: BitDepthOption;
      normalize?: boolean;
    }
  ) => {
    try {
      const fmt = opts?.format ?? settings.defaultExportFormat;
      const sr = opts?.sampleRate ?? settings.sampleRate;
      const ch = opts?.channels ?? settings.channels;
      const bd = opts?.bitDepth ?? settings.bitDepth;
      const norm = opts?.normalize ?? settings.normalizeOnExport;

      const rendered = await renderRecipeOffline(recipe, {
        sampleRate: sr,
        channels: ch,
        normalize: norm,
        targetPeakDb: settings.targetPeakDb,
      });

      const encoded = await encodeAudioBuffer(rendered.buffer, fmt, bd);
      const filename = buildExportFilename(recipe.name, encoded.extension);
      triggerBlobDownload(encoded.blob, filename);
      notify(`Exported ${filename}`);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Audio export failed.'
      );
    }
  };

  const handleSaveGeneratorCreation = async () => {
    if (!activeRecipe) return;
    try {
      const rendered = await renderRecipeOffline(activeRecipe, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: normalizeExport,
        targetPeakDb: settings.targetPeakDb,
      });
      const blob = audioBufferToWavBlob(rendered.buffer, settings.bitDepth);
      const now = new Date().toISOString();
      const project: SavedProject = {
        id: crypto.randomUUID(),
        name: `${activeRecipe.name} (#${activeRecipe.seed})`,
        kind: 'single',
        category: activeRecipe.category,
        recipe: structuredClone(activeRecipe),
        duration: rendered.duration,
        favourite: false,
        createdAt: now,
        updatedAt: now,
        audioBlob: blob,
      };
      await saveProject(project);
      const refreshed = await listProjects();
      setProjects(refreshed);
      notify(`Saved "${project.name}" to My Creations`);
    } catch {
      notify('Could not save project to browser storage.');
    }
  };

  const handleSendToEditor = () => {
    if (!activeRecipe) return;
    const clone = structuredClone(activeRecipe);
    setEditorTracks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        name: clone.name,
        recipe: clone,
        startTime: 0,
        trimStart: 0,
        trimEnd: 0,
        volume: 100,
        pitchSemitones: 0,
        pan: 0,
        fadeIn: 0,
        fadeOut: 0,
        reverbSend: 0,
        delaySend: 0,
        muted: false,
        solo: false,
      },
    ]);
    setActiveSection('editor');
    notify(`Added "${clone.name}" to Sound Editor`);
  };

  const totalEditorDuration = editorTracks.reduce((max, t) => {
    const pitchRate = Math.pow(2, t.pitchSemitones / 12);
    const dur =
      Math.max(0.05, t.recipe.duration - t.trimStart - t.trimEnd) / pitchRate;
    return Math.max(max, t.startTime + dur);
  }, 0);

  const handleToggleEditorPlay = async () => {
    if (isEditorPlaying) {
      audioEngine.stopPlayback();
      setIsEditorPlaying(false);
      return;
    }
    if (editorTracks.length === 0) return;
    try {
      waveformRef.current?.stop();
      setLibraryPlayingId(null);
      setIsEditorRendering(true);
      setEditorRenderProgress(0);
      editorAbortRef.current?.abort();
      const ctrl = new AbortController();
      editorAbortRef.current = ctrl;

      const rendered = await renderCompositionOffline(editorTracks, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: settings.normalizeOnExport,
        targetPeakDb: settings.targetPeakDb,
        signal: ctrl.signal,
        onProgress: setEditorRenderProgress,
      });

      setIsEditorRendering(false);
      setIsEditorPlaying(true);
      await audioEngine.playBuffer(rendered.buffer, {
        onEnded: () => setIsEditorPlaying(false),
      });
    } catch (err) {
      setIsEditorRendering(false);
      setIsEditorPlaying(false);
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        notify('Failed to render composition preview.');
      }
    }
  };

  const handleRenderAndDownloadEditor = async () => {
    if (editorTracks.length === 0) return;
    try {
      setIsEditorRendering(true);
      setEditorRenderProgress(0);
      editorAbortRef.current?.abort();
      const ctrl = new AbortController();
      editorAbortRef.current = ctrl;

      const rendered = await renderCompositionOffline(editorTracks, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: settings.normalizeOnExport,
        targetPeakDb: settings.targetPeakDb,
        signal: ctrl.signal,
        onProgress: setEditorRenderProgress,
      });

      const encoded = await encodeAudioBuffer(
        rendered.buffer,
        settings.defaultExportFormat,
        settings.bitDepth
      );
      const filename = buildExportFilename(
        editorProjectName || 'Mix',
        encoded.extension
      );
      triggerBlobDownload(encoded.blob, filename);
      notify(`Exported ${filename}`);
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        notify(
          err instanceof Error ? err.message : 'Composition export failed.'
        );
      }
    } finally {
      setIsEditorRendering(false);
      setEditorRenderProgress(0);
    }
  };

  const handleSaveEditorProject = async () => {
    if (editorTracks.length === 0) return;
    try {
      setIsEditorRendering(true);
      const rendered = await renderCompositionOffline(editorTracks, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: settings.normalizeOnExport,
        targetPeakDb: settings.targetPeakDb,
      });
      const blob = audioBufferToWavBlob(rendered.buffer, settings.bitDepth);
      const now = new Date().toISOString();
      const project: SavedProject = {
        id: crypto.randomUUID(),
        name: editorProjectName.trim() || 'Untitled Mix',
        kind: 'multitrack',
        category: editorTracks[0].recipe.category,
        tracks: structuredClone(editorTracks),
        duration: rendered.duration,
        favourite: false,
        createdAt: now,
        updatedAt: now,
        audioBlob: blob,
      };
      await saveProject(project);
      const refreshed = await listProjects();
      setProjects(refreshed);
      notify(`Saved multitrack project "${project.name}"`);
    } catch {
      notify('Could not save multitrack project.');
    } finally {
      setIsEditorRendering(false);
    }
  };

  const handleReopenProject = (project: SavedProject) => {
    if (project.kind === 'single' && project.recipe) {
      setActiveRecipe(structuredClone(project.recipe));
      setActiveSection('generator');
      notify(`Reopened "${project.name}" in Generator`);
    } else if (project.kind === 'multitrack' && project.tracks) {
      setEditorProjectName(project.name);
      setEditorTracks(structuredClone(project.tracks));
      setActiveSection('editor');
      notify(`Reopened "${project.name}" in Sound Editor`);
    }
  };

  const handleRenameProject = async (id: string, name: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const updated: SavedProject = {
      ...target,
      name,
      updatedAt: new Date().toISOString(),
    };
    await saveProject(updated);
    setProjects(await listProjects());
  };

  const handleDuplicateProject = async (id: string) => {
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const now = new Date().toISOString();
    const copy: SavedProject = {
      ...structuredClone(target),
      id: crypto.randomUUID(),
      name: `${target.name} Copy`,
      createdAt: now,
      updatedAt: now,
    };
    await saveProject(copy);
    setProjects(await listProjects());
    notify(`Duplicated "${target.name}"`);
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProject(id);
    setProjects(await listProjects());
    notify('Project deleted.');
  };

  const handleRerenderProjectDownload = async (project: SavedProject) => {
    if (project.kind === 'single' && project.recipe) {
      await handleExportRecipe(project.recipe);
    } else if (project.kind === 'multitrack' && project.tracks) {
      const rendered = await renderCompositionOffline(project.tracks, {
        sampleRate: settings.sampleRate,
        channels: settings.channels,
        normalize: settings.normalizeOnExport,
        targetPeakDb: settings.targetPeakDb,
      });
      const encoded = await encodeAudioBuffer(
        rendered.buffer,
        settings.defaultExportFormat,
        settings.bitDepth
      );
      triggerBlobDownload(
        encoded.blob,
        buildExportFilename(project.name, encoded.extension)
      );
      notify(`Re-rendered "${project.name}"`);
    }
  };

  const handleImportRecipeFile = async (file: File) => {
    try {
      const text = await file.text();
      const result = parseRecipeJson(text);
      if (!result.valid || !result.sanitized) {
        notify(`Invalid recipe: ${result.errors[0] ?? 'Validation error'}`);
        return;
      }
      const imported = result.sanitized;
      setActiveRecipe(imported);
      setActiveSection('generator');
      notify(`Imported recipe "${imported.name}" into Generator`);
    } catch {
      notify('Could not read recipe JSON file.');
    }
  };

  return (
    <StudioShell
      activeSection={activeSection}
      onNavigate={(sec) => {
        if (sec !== 'generator') waveformRef.current?.stop();
        audioEngine.stopPlayback();
        setLibraryPlayingId(null);
        setIsEditorPlaying(false);
        setActiveSection(sec);
      }}
      presetCount={presets.length}
      creationsCount={projects.length}
      favouritesCount={favouriteIds.size}
    >
      {statusMessage && (
        <div
          role="status"
          className="mb-4 px-4 py-2.5 rounded-full bg-[#18181F] text-white text-xs font-medium shadow-md inline-flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-[#A78BFA]" />
          <span>{statusMessage}</span>
        </div>
      )}

      {activeSection === 'home' && (
        <HomePage
          presets={presets}
          recentRecipes={recentRecipes}
          recentProjects={projects}
          favouriteIds={favouriteIds}
          onNavigate={setActiveSection}
          onSelectCategory={handleSelectCategory}
          onOpenGenerator={handleOpenGenerator}
          onPreviewRecipe={handlePreviewRecipe}
          onSearchLibrary={handleSearchLibrary}
          onToggleFavourite={toggleFavourite}
        />
      )}

      {activeSection === 'library' && (
        <SoundLibraryPage
          key={`${libraryCategory}-${libraryQuery}`}
          presets={presets}
          initialCategory={libraryCategory}
          initialQuery={libraryQuery}
          favouriteIds={favouriteIds}
          playingId={libraryPlayingId}
          onPreview={handlePreviewRecipe}
          onPreviewSample={(s) => void handlePreviewSample(s)}
          onDownloadSample={(s) => void handleDownloadSample(s)}
          onStopPreview={handleStopPreview}
          onCustomise={handleOpenGenerator}
          onToggleFavourite={toggleFavourite}
          onDownload={(r) => void handleExportRecipe(r)}
        />
      )}

      {activeSection === 'generator' && (
        <SoundGeneratorPage
          presets={presets}
          activeRecipe={activeRecipe}
          onSelectPreset={(r) => setActiveRecipe(structuredClone(r))}
          onUpdateRecipe={(r) => setActiveRecipe(r)}
          onRegenerateSeed={() => {
            if (!activeRecipe) return;
            const nextSeed = Math.floor(10000 + Math.random() * 899999);
            setActiveRecipe({ ...activeRecipe, seed: nextSeed });
          }}
          onRandomise={() => {
            if (!activeRecipe) return;
            setActiveRecipe(randomiseRecipe(activeRecipe));
          }}
          onTogglePlay={() => waveformRef.current?.playPause()}
          isPlaying={isGeneratorPlaying}
          isRendering={isGeneratorRendering}
          playbackTime={generatorPlaybackTime}
          peakDb={generatorPeakDb}
          audioBlob={generatorAudioBlob}
          waveformRef={waveformRef}
          onPlayStateChange={setIsGeneratorPlaying}
          onPlaybackTimeUpdate={setGeneratorPlaybackTime}
          onSaveToCreations={() => void handleSaveGeneratorCreation()}
          onSendToEditor={handleSendToEditor}
          onExportAudio={(opts) => {
            if (!activeRecipe) return;
            void handleExportRecipe(activeRecipe, opts);
          }}
          onExportJson={() => {
            if (!activeRecipe) return;
            const json = serializeRecipeJson(activeRecipe);
            const blob = new Blob([json], { type: 'application/json' });
            triggerBlobDownload(
              blob,
              buildExportFilename(activeRecipe.name, 'json', 'recipe')
            );
          }}
          exportFormat={exportFormat}
          setExportFormat={setExportFormat}
          exportSampleRate={exportSampleRate}
          setExportSampleRate={setExportSampleRate}
          exportChannels={exportChannels}
          setExportChannels={setExportChannels}
          exportBitDepth={exportBitDepth}
          setExportBitDepth={setExportBitDepth}
          normalizeExport={normalizeExport}
          setNormalizeExport={setNormalizeExport}
        />
      )}

      {activeSection === 'editor' && (
        <SoundEditorPage
          tracks={editorTracks}
          availablePresets={presets}
          isPlaying={isEditorPlaying}
          isRendering={isEditorRendering}
          renderProgress={editorRenderProgress}
          totalDuration={totalEditorDuration}
          projectName={editorProjectName}
          onProjectNameChange={setEditorProjectName}
          onAddLayer={(recipe) =>
            setEditorTracks((prev) => [
              ...prev,
              {
                id: crypto.randomUUID(),
                name: recipe.name,
                recipe: structuredClone(recipe),
                startTime: 0,
                trimStart: 0,
                trimEnd: 0,
                volume: 100,
                pitchSemitones: 0,
                pan: 0,
                fadeIn: 0,
                fadeOut: 0,
                reverbSend: 0,
                delaySend: 0,
                muted: false,
                solo: false,
              },
            ])
          }
          onUpdateLayer={(id, patch) =>
            setEditorTracks((prev) =>
              prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
            )
          }
          onDuplicateLayer={(id) =>
            setEditorTracks((prev) => {
              const found = prev.find((t) => t.id === id);
              if (!found) return prev;
              return [
                ...prev,
                {
                  ...structuredClone(found),
                  id: crypto.randomUUID(),
                  name: `${found.name} Copy`,
                },
              ];
            })
          }
          onRemoveLayer={(id) =>
            setEditorTracks((prev) => prev.filter((t) => t.id !== id))
          }
          onTogglePlay={() => void handleToggleEditorPlay()}
          onRenderAndDownload={() => void handleRenderAndDownloadEditor()}
          onCancelRender={() => editorAbortRef.current?.abort()}
          onSaveProject={() => void handleSaveEditorProject()}
        />
      )}

      {activeSection === 'creations' && (
        <MyCreationsPage
          projects={projects}
          storageSummary={storageSummary}
          onReopenProject={handleReopenProject}
          onRenameProject={(id, name) => void handleRenameProject(id, name)}
          onDuplicateProject={(id) => void handleDuplicateProject(id)}
          onDeleteProject={(id) => void handleDeleteProject(id)}
          onRerenderDownload={(p) => void handleRerenderProjectDownload(p)}
          onExportRecipeJson={(proj) => {
            if (!proj.recipe) return;
            const json = serializeRecipeJson(proj.recipe);
            triggerBlobDownload(
              new Blob([json], { type: 'application/json' }),
              buildExportFilename(proj.name, 'json', 'recipe')
            );
          }}
          onImportRecipeJson={(file) => void handleImportRecipeFile(file)}
        />
      )}

      {activeSection === 'favourites' && (
        <FavouritesPage
          presets={presets}
          favouriteIds={favouriteIds}
          onPreview={handlePreviewRecipe}
          onCustomise={handleOpenGenerator}
          onToggleFavourite={toggleFavourite}
          onDownload={(r) => void handleExportRecipe(r)}
          onBrowseLibrary={() => setActiveSection('library')}
        />
      )}

      {activeSection === 'settings' && (
        <SettingsPage
          settings={settings}
          onUpdateSettings={(next) => {
            setSettings(next);
            setExportFormat(next.defaultExportFormat);
            setExportSampleRate(next.sampleRate);
            setExportChannels(next.channels);
            setExportBitDepth(next.bitDepth);
            setNormalizeExport(next.normalizeOnExport);
          }}
          storageSummary={storageSummary}
          onClearLocalData={() => {
            void clearAllProjects().then(() => setProjects([]));
            setFavouriteIds(new Set());
            notify('Cleared all locally saved projects and favourites.');
          }}
        />
      )}
    </StudioShell>
  );
}

export default App;
