import type { AppSettings } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'pt',
  engineMode: 'local',
  groqApiKey: '',
  geminiApiKey: '',
  noiseFilter: true,
  model: 'onnx-community/whisper-small',
  style: 'natural',
  hotkey: 'Ctrl+Alt+Space',
  autoPaste: true,
  removeFillers: true,
  restoreClipboard: false,
  soundEffects: true,
  launchAtStartup: true,
  openHistoryAfterHandsFree: true,
  ollamaModel: '',
};

export const DB_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS dictations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    raw_text TEXT NOT NULL,
    polished_text TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'pt',
    style TEXT NOT NULL DEFAULT 'natural',
    duration_ms INTEGER NOT NULL DEFAULT 0,
    word_count INTEGER NOT NULL DEFAULT 0,
    wpm INTEGER NOT NULL DEFAULT 0,
    target_app TEXT NOT NULL DEFAULT 'Desktop',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS dictionary_terms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    spoken TEXT NOT NULL UNIQUE,
    replacement TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS snippets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    trigger TEXT NOT NULL UNIQUE,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;
