import { useCallback, useEffect, useState } from 'react';
import type {
  AppSettings,
  DashboardStats,
  DictationRecord,
  DictionaryTerm,
  NoteItem,
  PillEventPayload,
  SnippetItem,
  WhisperProgress,
} from '../types';

const FALLBACK_SETTINGS: AppSettings = {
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

const EMPTY_STATS: DashboardStats = {
  totalWords: 0,
  totalDictations: 0,
  averageWpm: 0,
  minutesSaved: 0,
};

export function useWhisperApp() {
  const api = window.whisperFlow;
  const [settings, setSettings] = useState<AppSettings>(FALLBACK_SETTINGS);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [dictations, setDictations] = useState<DictationRecord[]>([]);
  const [dictionary, setDictionary] = useState<DictionaryTerm[]>([]);
  const [snippets, setSnippets] = useState<SnippetItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [pill, setPill] = useState<PillEventPayload>({ status: 'idle' });
  const [whisperProgress, setWhisperProgress] = useState<WhisperProgress | null>(null);
  const [search, setSearch] = useState('');

  const refreshAll = useCallback(async () => {
    if (!api) return;
    const [s, st, d, dict, sn, nt] = await Promise.all([
      api.getSettings(),
      api.getStats(),
      api.listDictations(search),
      api.listDictionary(),
      api.listSnippets(),
      api.listNotes(),
    ]);
    setSettings(s);
    setStats(st);
    setDictations(d);
    setDictionary(dict);
    setSnippets(sn);
    setNotes(nt);
  }, [api, search]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    if (!api) return;
    const unsubs = [
      api.onPillState((p) => setPill(p)),
      api.onSettingsChanged((s) => setSettings(s)),
      api.onDictationsUpdated(() => {
        refreshAll();
      }),
      api.onWhisperProgress((evt) => {
        setWhisperProgress(evt.status === 'ready' ? null : evt);
      }),
    ];
    return () => unsubs.forEach((u) => u());
  }, [api, refreshAll]);

  const updateSettings = useCallback(
    async (partial: Partial<AppSettings>) => {
      if (!api) {
        setSettings((prev) => ({ ...prev, ...partial }));
        return;
      }
      const next = await api.saveSettings(partial);
      setSettings(next);
    },
    [api],
  );

  return {
    api,
    settings,
    stats,
    dictations,
    dictionary,
    snippets,
    notes,
    pill,
    whisperProgress,
    search,
    setSearch,
    refreshAll,
    updateSettings,
  };
}
