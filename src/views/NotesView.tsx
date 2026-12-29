import React, { useState } from 'react';
import { Plus, Trash2, Save, ExternalLink } from 'lucide-react';
import type { NoteItem } from '../types';

interface NotesViewProps {
  notes: NoteItem[];
  onSave: (title: string, content: string, id?: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onOpenScratchpad: () => void;
}

export const NotesView: React.FC<NotesViewProps> = ({ notes, onSave, onDelete, onOpenScratchpad }) => {
  const [selectedId, setSelectedId] = useState<number | undefined>(notes[0]?.id);
  const [title, setTitle] = useState(notes[0]?.title || 'Nova Nota');
  const [content, setContent] = useState(notes[0]?.content || '');

  const selectNote = (note: NoteItem) => {
    setSelectedId(note.id);
    setTitle(note.title);
    setContent(note.content);
  };

  const startNew = () => {
    setSelectedId(undefined);
    setTitle('Nova Nota');
    setContent('');
  };

  const handleSave = async () => {
    await onSave(title.trim() || 'Sem título', content, selectedId);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 pb-20 md:pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--foreground)' }}>
            Notas &amp; Scratchpad
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
            Sincronizado localmente em SQLite com a janela flutuante do Scratchpad.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenScratchpad}
            className="flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 text-sm font-medium cursor-pointer"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)', color: 'var(--foreground)' }}
          >
            <ExternalLink className="h-4 w-4" />
            <span>Abrir Flutuante</span>
          </button>
          <button
            type="button"
            onClick={startNew}
            className="flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
          >
            <Plus className="h-4 w-4" />
            <span>Nova Nota</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-2">
          {notes.map((n) => (
            <div
              key={n.id}
              onClick={() => selectNote(n)}
              className="flex items-center justify-between rounded-xl border p-3 cursor-pointer"
              style={{
                backgroundColor: selectedId === n.id ? 'var(--background-secondary)' : 'var(--card)',
                borderColor: 'var(--border)',
              }}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{n.title}</p>
                <p className="truncate text-xs" style={{ color: 'var(--foreground-muted)' }}>
                  {n.content || 'Vazia'}
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(n.id);
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
                aria-label="Excluir nota"
              >
                <Trash2 className="h-4 w-4" style={{ color: 'var(--foreground-muted)' }} />
              </button>
            </div>
          ))}
        </div>

        <div
          className="flex flex-col gap-3 rounded-xl border p-4 md:col-span-2"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-[44px] border-b bg-transparent text-lg font-semibold outline-none"
            style={{ borderColor: 'var(--border)' }}
            placeholder="Título da nota"
          />
          <textarea
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 resize-none bg-transparent text-sm leading-relaxed outline-none"
            placeholder="Digite ou dite suas notas aqui..."
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              className="flex min-h-[44px] items-center gap-2 rounded-lg px-4 text-sm font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
            >
              <Save className="h-4 w-4" />
              <span>Salvar Nota</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
