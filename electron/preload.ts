import { contextBridge, ipcRenderer } from 'electron';
import type { AppSettings, PillEventPayload } from './types';

function onChannel<T>(channel: string, cb: (data: T) => void): () => void {
  const listener = (_event: Electron.IpcRendererEvent, data: T) => cb(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('whisperFlow', {
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (partial: Partial<AppSettings>) => ipcRenderer.invoke('settings:save', partial),
  getStats: () => ipcRenderer.invoke('stats:get'),
  listDictations: (search?: string) => ipcRenderer.invoke('dictations:list', search),
  deleteDictation: (id: number) => ipcRenderer.invoke('dictations:delete', id),
  listDictionary: () => ipcRenderer.invoke('dictionary:list'),
  addDictionaryTerm: (spoken: string, replacement: string) =>
    ipcRenderer.invoke('dictionary:add', spoken, replacement),
  deleteDictionaryTerm: (id: number) => ipcRenderer.invoke('dictionary:delete', id),
  listSnippets: () => ipcRenderer.invoke('snippets:list'),
  addSnippet: (trigger: string, content: string) => ipcRenderer.invoke('snippets:add', trigger, content),
  deleteSnippet: (id: number) => ipcRenderer.invoke('snippets:delete', id),
  listNotes: () => ipcRenderer.invoke('notes:list'),
  saveNote: (title: string, content: string, id?: number) => ipcRenderer.invoke('notes:save', title, content, id),
  deleteNote: (id: number) => ipcRenderer.invoke('notes:delete', id),
  copyText: (text: string) => ipcRenderer.invoke('clipboard:copy', text),
  openScratchpad: () => ipcRenderer.invoke('window:openScratchpad'),
  openHub: () => ipcRenderer.invoke('window:openHub'),
  toggleDictation: () => ipcRenderer.invoke('dictation:toggle'),
  sendAudioLevel: (level: number) => ipcRenderer.invoke('pill:setLevel', level),
  setPillIgnoreMouse: (ignore: boolean) => ipcRenderer.invoke('pill:setIgnoreMouse', ignore),
  hidePill: () => ipcRenderer.invoke('pill:hide'),
  getWhisperStatus: () => ipcRenderer.invoke('whisper:status'),
  transcribeAndInsert: (payload: {
    samples: number[];
    durationMs: number;
    targetApp?: string;
    skipPaste?: boolean;
  }) => ipcRenderer.invoke('whisper:transcribeAndInsert', payload),
  onPillState: (cb: (payload: PillEventPayload) => void) => onChannel('pill:state', cb),
  onPillLevel: (cb: (level: number) => void) => onChannel('pill:level', cb),
  onDictationCommand: (cb: (cmd: 'start' | 'stop') => void) => onChannel('dictation:command', cb),
  onDictationsUpdated: (cb: (record: unknown) => void) => onChannel('dictations:updated', cb),
  onSettingsChanged: (cb: (settings: AppSettings) => void) => onChannel('settings:changed', cb),
  onWhisperProgress: (cb: (evt: { status: string; file?: string; progress?: number }) => void) =>
    onChannel('whisper:progress', cb),
  onHubNavigate: (cb: (tab: string) => void) => onChannel('hub:navigate', cb),
});
