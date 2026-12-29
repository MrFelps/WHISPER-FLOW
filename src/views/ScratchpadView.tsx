import React, { useEffect, useState } from 'react';
import { Copy, Check, Mic, Square, Save } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

export const ScratchpadView: React.FC = () => {
  const [title, setTitle] = useState('Rascunho Rápido');
  const [content, setContent] = useState('');
  const [noteId, setNoteId] = useState<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    const api = window.whisperFlow;
    if (!api) return;
    api.getSettings().then((s) => {
      document.documentElement.setAttribute('data-theme', s.theme);
    });
    api.listNotes().then((list) => {
      if (list.length > 0) {
        setNoteId(list[0].id);
        setTitle(list[0].title);
        setContent(list[0].content);
      }
    });
    const unsub = api.onPillState((p) => {
      setIsRecording(p.status === 'listening' || p.status === 'locked');
    });
    return () => unsub();
  }, []);

  const handleSave = async () => {
    const api = window.whisperFlow;
    if (!api) return;
    const saved = await api.saveNote(title || 'Rascunho Rápido', content, noteId);
    setNoteId(saved.id);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1400);
  };

  const handleCopy = async () => {
    if (window.whisperFlow) await window.whisperFlow.copyText(content);
    else await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div className="flex h-screen flex-col" style={{ backgroundColor: 'var(--background)' }}>
      <header
        className="flex items-center justify-between border-b px-4 py-3"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--background-tertiary)' }}
      >
        <BrandMark compact />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="mx-3 flex-1 bg-transparent text-sm font-semibold outline-none"
          style={{ color: 'var(--foreground)' }}
          aria-label="Título do rascunho"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => window.whisperFlow?.toggleDictation()}
            className="flex h-11 w-11 items-center justify-center rounded-lg transition-colors"
            style={{
              backgroundColor: isRecording ? '#965ace' : 'var(--foreground)',
              color: '#fcfcfb',
            }}
            aria-label={isRecording ? 'Parar ditado' : 'Ditar no rascunho'}
          >
            {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex h-11 w-11 items-center justify-center rounded-lg border"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
            aria-label="Salvar nota"
          >
            {savedNotice ? <Check className="h-4 w-4" style={{ color: '#4daa9d' }} /> : <Save className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-11 w-11 items-center justify-center rounded-lg border"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
            aria-label="Copiar conteúdo"
          >
            {copied ? <Check className="h-4 w-4" style={{ color: '#4daa9d' }} /> : <Copy className="h-4 w-4" />}
          </button>
        </div>
      </header>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Fale usando o atalho global ou digite suas ideias aqui..."
        className="flex-1 resize-none bg-transparent p-4 text-[15px] leading-relaxed outline-none"
        style={{ color: 'var(--foreground)' }}
      />
    </div>
  );
};
