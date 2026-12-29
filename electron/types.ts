export type PillStatus =
  | 'idle'
  | 'listening'
  | 'locked'
  | 'transcribing'
  | 'success'
  | 'error';

export type StylePreset = 'natural' | 'formal' | 'direto' | 'codigo';

export type WhisperModelId =
  | 'onnx-community/whisper-tiny'
  | 'onnx-community/whisper-base'
  | 'onnx-community/whisper-small';

export interface DictationRecord {
  id: number;
  rawText: string;
  polishedText: string;
  language: string;
  style: StylePreset;
  durationMs: number;
  wordCount: number;
  wpm: number;
  targetApp: string;
  createdAt: string;
}

export interface DictionaryTerm {
  id: number;
  spoken: string;
  replacement: string;
  createdAt: string;
}

export interface SnippetItem {
  id: number;
  trigger: string;
  content: string;
  createdAt: string;
}

export interface NoteItem {
  id: number;
  title: string;
  content: string;
  updatedAt: string;
}

export type EngineMode = 'local' | 'groq' | 'gemini';

export interface AppSettings {
  theme: 'light' | 'dark';
  language: 'pt' | 'en' | 'auto';
  engineMode: EngineMode;
  groqApiKey: string;
  geminiApiKey: string;
  noiseFilter: boolean;
  model: WhisperModelId;
  style: StylePreset;
  hotkey: string;
  autoPaste: boolean;
  removeFillers: boolean;
  restoreClipboard: boolean;
  soundEffects: boolean;
  launchAtStartup: boolean;
  openHistoryAfterHandsFree: boolean;
  ollamaModel: string;
}

export interface DashboardStats {
  totalWords: number;
  totalDictations: number;
  averageWpm: number;
  minutesSaved: number;
}

export interface PillEventPayload {
  status: PillStatus;
  message?: string;
  level?: number;
  lastText?: string;
}
