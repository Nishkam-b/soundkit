import {
  DEFAULT_STUDIO_SETTINGS,
  type SavedProject,
  type StudioSettings,
} from '@/types/sound';

const DB_NAME = 'soundkit_nishtek_db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const LS_SETTINGS_KEY = 'soundkit_settings_v1';
const LS_FAVOURITES_KEY = 'soundkit_favourites_v1';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () =>
      reject(req.error ?? new Error('Failed to open IndexedDB.'));
  });
}

export async function listProjects(): Promise<SavedProject[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_PROJECTS, 'readonly');
      const store = tx.objectStore(STORE_PROJECTS);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result as SavedProject[]) ?? [];
        rows.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        resolve(rows);
      };
      req.onerror = () => reject(req.error);
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveProject(project: SavedProject): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.put(project);
    req.onsuccess = () => resolve();
    req.onerror = () =>
      reject(req.error ?? new Error('Could not save project to IndexedDB.'));
    tx.oncomplete = () => db.close();
  });
}

export async function deleteProject(id: string): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.delete(id);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function clearAllProjects(): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.clear();
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

export async function estimateStorageUsageLabel(
  projects: SavedProject[]
): Promise<string> {
  const blobBytes = projects.reduce(
    (sum, p) => sum + (p.audioBlob ? p.audioBlob.size : 0) + 1024,
    0
  );

  try {
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      const used = Math.max(blobBytes, est.usage ?? 0);
      return formatBytes(used) + ' used locally';
    }
  } catch {
    // ignore
  }
  return formatBytes(blobBytes) + ' used locally';
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function loadStudioSettings(): StudioSettings {
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    if (!raw) return DEFAULT_STUDIO_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StudioSettings>;
    return {
      ...DEFAULT_STUDIO_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_STUDIO_SETTINGS;
  }
}

export function saveStudioSettings(settings: StudioSettings): void {
  try {
    localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadFavourites(): Set<string> {
  try {
    const raw = localStorage.getItem(LS_FAVOURITES_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      return new Set(arr.filter((v): v is string => typeof v === 'string'));
    }
    return new Set();
  } catch {
    return new Set();
  }
}

export function saveFavourites(favs: Set<string>): void {
  try {
    localStorage.setItem(LS_FAVOURITES_KEY, JSON.stringify(Array.from(favs)));
  } catch {
    // ignore
  }
}
