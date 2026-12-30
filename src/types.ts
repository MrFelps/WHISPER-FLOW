import type {
  AppSettings,
  DashboardStats,
  DictationRecord,
  DictionaryTerm,
  EngineMode,
  NoteItem,
  PillEventPayload,
  PillStatus,
  SnippetItem,
  StylePreset,
  WhisperModelId,
} from '../electron/types';

export type {
  AppSettings,
  DashboardStats,
  DictationRecord,
  DictionaryTerm,
  EngineMode,
  NoteItem,
  PillEventPayload,
  PillStatus,
  SnippetItem,
  StylePreset,
  WhisperModelId,
};

export type HubTab = 'home' | 'dictionary' | 'snippets' | 'style' | 'notes' | 'settings';

export interface WhisperProgress {
  status: string;
  file?: string;
  progress?: number;
}

export interface WhisperBridge {
  getSettings: () => Promise<AppSettings>;
  saveSettings: (partial: Partial<AppSettings>) => Promise<AppSettings>;
  getStats: () => Promise<DashboardStats>;
  listDictations: (search?: string) => Promise<DictationRecord[]>;
  deleteDictation: (id: number) => Promise<{ ok: boolean }>;
  listDictionary: () => Promise<DictionaryTerm[]>;
  addDictionaryTerm: (spoken: string, replacement: string) => Promise<DictionaryTerm>;
  deleteDictionaryTerm: (id: number) => Promise<{ ok: boolean }>;
  listSnippets: () => Promise<SnippetItem[]>;
  addSnippet: (trigger: string, content: string) => Promise<SnippetItem>;
  deleteSnippet: (id: number) => Promise<{ ok: boolean }>;
  listNotes: () => Promise<NoteItem[]>;
  saveNote: (title: string, content: string, id?: number) => Promise<NoteItem>;
  deleteNote: (id: number) => Promise<{ ok: boolean }>;
  copyText: (text: string) => Promise<{ ok: boolean }>;
  openScratchpad: () => Promise<void>;
  openHub: () => Promise<void>;
  toggleDictation: () => Promise<{ ok: boolean }>;
  sendAudioLevel: (level: number) => Promise<void>;
  setPillIgnoreMouse?: (ignore: boolean) => Promise<void>;
  hidePill?: () => Promise<void>;
  getWhisperStatus: () => Promise<{ loadedModel: WhisperModelId | null; cacheDir: string }>;
  transcribeAndInsert: (payload: {
    samples: number[];
    durationMs: number;
    targetApp?: string;
    skipPaste?: boolean;
  }) => Promise<{ record?: DictationRecord; empty?: boolean; error?: string }>;
  onPillState: (cb: (payload: PillEventPayload) => void) => () => void;
  onPillLevel: (cb: (level: number) => void) => () => void;
  onDictationCommand: (cb: (cmd: 'start' | 'stop') => void) => () => void;
  onDictationsUpdated: (cb: (record: DictationRecord) => void) => () => void;
  onSettingsChanged: (cb: (settings: AppSettings) => void) => () => void;
  onWhisperProgress: (cb: (evt: WhisperProgress) => void) => () => void;
  onHubNavigate?: (cb: (tab: HubTab) => void) => () => void;
}

declare global {
  interface Window {
    whisperFlow?: WhisperBridge;
  }
}
