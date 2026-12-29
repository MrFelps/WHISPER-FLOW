import React, { useCallback, useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { BrandMark } from './components/BrandMark';
import { HomeView } from './views/HomeView';
import { DictionaryView } from './views/DictionaryView';
import { SnippetsView } from './views/SnippetsView';
import { StyleView } from './views/StyleView';
import { NotesView } from './views/NotesView';
import { SettingsView } from './views/SettingsView';
import { StatusPillView } from './views/StatusPillView';
import { ScratchpadView } from './views/ScratchpadView';
import { useWhisperApp } from './hooks/useWhisperApp';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import type { HubTab } from './types';

function HubShell(): React.ReactElement {
  const app = useWhisperApp();
  const [tab, setTab] = useState<HubTab>('home');
  const [audioLevel, setAudioLevel] = useState(0);

  const handleLevel = useCallback((lvl: number) => {
    setAudioLevel(lvl);
    window.whisperFlow?.sendAudioLevel(lvl);
  }, []);

  const recorder = useAudioRecorder(handleLevel);

  const finishRecording = useCallback(async () => {
    if (!recorder.recording) return;
    const { samples, durationMs } = await recorder.stop();
    if (window.whisperFlow) {
      await window.whisperFlow.transcribeAndInsert({
        samples: Array.from(samples),
        durationMs,
      });
    }
  }, [recorder]);

  useEffect(() => {
    const api = window.whisperFlow;
    if (!api) return;
    const u1 = api.onDictationCommand((cmd) => {
      if (cmd === 'start') recorder.start();
      else finishRecording();
    });
    const u2 = api.onHubNavigate?.((nextTab) => setTab(nextTab));
    return () => {
      u1();
      u2?.();
    };
  }, [recorder, finishRecording]);

  const toggleDictation = async () => {
    if (window.whisperFlow) {
      await window.whisperFlow.toggleDictation();
    } else if (recorder.recording) {
      await finishRecording();
    } else {
      await recorder.start();
    }
  };

  return (
    <div className="flex min-h-screen w-full" style={{ backgroundColor: 'var(--background)' }}>
      <Sidebar
        activeTab={tab}
        theme={app.settings.theme}
        onSelectTab={setTab}
        onToggleTheme={() => app.updateSettings({ theme: app.settings.theme === 'light' ? 'dark' : 'light' })}
        onOpenScratchpad={() => window.whisperFlow?.openScratchpad()}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header
          className="flex md:hidden items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--background-tertiary)' }}
        >
          <BrandMark />
        </header>

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          {tab === 'home' && (
            <HomeView
              settings={app.settings}
              stats={app.stats}
              dictations={app.dictations}
              pill={app.pill}
              audioLevel={audioLevel}
              recording={recorder.recording}
              micError={recorder.micError}
              whisperProgress={app.whisperProgress}
              search={app.search}
              onSearchChange={app.setSearch}
              onToggleDictation={toggleDictation}
              onCopy={(text) => window.whisperFlow?.copyText(text) ?? navigator.clipboard.writeText(text)}
              onDelete={async (id) => {
                await window.whisperFlow?.deleteDictation(id);
                await app.refreshAll();
              }}
            />
          )}
          {tab === 'dictionary' && (
            <DictionaryView
              terms={app.dictionary}
              onAdd={async (s, r) => {
                await window.whisperFlow?.addDictionaryTerm(s, r);
                await app.refreshAll();
              }}
              onDelete={async (id) => {
                await window.whisperFlow?.deleteDictionaryTerm(id);
                await app.refreshAll();
              }}
            />
          )}
          {tab === 'snippets' && (
            <SnippetsView
              snippets={app.snippets}
              onAdd={async (t, c) => {
                await window.whisperFlow?.addSnippet(t, c);
                await app.refreshAll();
              }}
              onDelete={async (id) => {
                await window.whisperFlow?.deleteSnippet(id);
                await app.refreshAll();
              }}
            />
          )}
          {tab === 'style' && (
            <StyleView
              currentStyle={app.settings.style}
              onSelectStyle={(style) => app.updateSettings({ style })}
            />
          )}
          {tab === 'notes' && (
            <NotesView
              notes={app.notes}
              onSave={async (t, c, id) => {
                await window.whisperFlow?.saveNote(t, c, id);
                await app.refreshAll();
              }}
              onDelete={async (id) => {
                await window.whisperFlow?.deleteNote(id);
                await app.refreshAll();
              }}
              onOpenScratchpad={() => window.whisperFlow?.openScratchpad()}
            />
          )}
          {tab === 'settings' && <SettingsView settings={app.settings} onUpdate={app.updateSettings} />}
        </main>
      </div>
    </div>
  );
}

export function App(): React.ReactElement {
  const hash = window.location.hash || '#/hub';
  if (hash.startsWith('#/status')) return <StatusPillView />;
  if (hash.startsWith('#/scratchpad')) return <ScratchpadView />;
  return <HubShell />;
}
