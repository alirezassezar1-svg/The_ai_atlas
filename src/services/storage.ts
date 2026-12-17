import {
  AcquisitionLogItem,
  AlgorithmRecord,
  EngineeringIssueRecord,
  FamilyRecord,
  GlossaryTermRecord,
  GraphEdge,
  Language,
  ModelRecord,
  PaperRecord,
  ResearcherRecord,
  ResearchGapRecord,
  ThemeMode,
  TimelineEventRecord,
} from '../types/atlas';

const DB_NAME = 'the_ai_atlas_db';
const DB_VERSION = 1;
const STORE_RECORDS = 'atlas_state';
const THEME_KEY = 'ai_atlas_theme';
const LANG_KEY = 'ai_atlas_lang';

export interface PersistedAtlasPayload {
  customModels: ModelRecord[];
  customFamilies: FamilyRecord[];
  customPapers: PaperRecord[];
  reviewQueuePapers: PaperRecord[];
  acquisitionLogs: AcquisitionLogItem[];
  customEdges: GraphEdge[];
  updatedAt: string;
}

export interface FullAtlasSnapshot {
  schemaVersion: string;
  exportedAt: string;
  families: FamilyRecord[];
  models: ModelRecord[];
  researchers: ResearcherRecord[];
  papers: PaperRecord[];
  algorithms: AlgorithmRecord[];
  engineeringIssues: EngineeringIssueRecord[];
  timeline: TimelineEventRecord[];
  researchGaps: ResearchGapRecord[];
  glossary: GlossaryTermRecord[];
  edges: GraphEdge[];
}

export function loadThemePreference(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark') return val;
  } catch {
    // ignore storage block
  }
  return 'dark';
}

export function saveThemePreference(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadLanguagePreference(): Language {
  try {
    const val = localStorage.getItem(LANG_KEY);
    if (val === 'fa' || val === 'en') return val;
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguagePreference(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

function openAtlasDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_RECORDS)) {
        db.createObjectStore(STORE_RECORDS, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadPersistedAtlasState(): Promise<PersistedAtlasPayload | null> {
  try {
    const db = await openAtlasDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RECORDS, 'readonly');
      const store = tx.objectStore(STORE_RECORDS);
      const req = store.get('payload');
      req.onsuccess = () => resolve(req.result?.value ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    try {
      const raw = localStorage.getItem('ai_atlas_payload_fallback');
      return raw ? (JSON.parse(raw) as PersistedAtlasPayload) : null;
    } catch {
      return null;
    }
  }
}

export async function savePersistedAtlasState(payload: PersistedAtlasPayload): Promise<void> {
  try {
    const db = await openAtlasDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_RECORDS, 'readwrite');
      const store = tx.objectStore(STORE_RECORDS);
      const req = store.put({ key: 'payload', value: payload });
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem('ai_atlas_payload_fallback', JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }
}
