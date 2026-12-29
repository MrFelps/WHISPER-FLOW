import React, { useState } from 'react';
import { Plus, Trash2, ArrowRight } from 'lucide-react';
import { BottomSheetModal } from '../components/modals/BottomSheetModal';
import type { DictionaryTerm } from '../types';

interface DictionaryViewProps {
  terms: DictionaryTerm[];
  onAdd: (spoken: string, replacement: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const DictionaryView: React.FC<DictionaryViewProps> = ({ terms, onAdd, onDelete }) => {
  const [open, setOpen] = useState(false);
  const [spoken, setSpoken] = useState('');
  const [replacement, setReplacement] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spoken.trim() || !replacement.trim()) return;
    await onAdd(spoken.trim(), replacement.trim());
    setSpoken('');
    setReplacement('');
    setOpen(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-20 md:pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--foreground)' }}>
            Dicionário Pessoal
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
            Ensine nomes próprios, jargões técnicos e siglas para correção automática offline.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
        >
          <Plus className="h-4 w-4" />
          <span>Adicionar Termo</span>
        </button>
      </div>

      {terms.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-10 text-center text-sm"
          style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
        >
          Nenhum termo cadastrado. Exemplo: <span className="font-mono-code">supabase</span> →{' '}
          <span className="font-mono-code">Supabase</span>.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {terms.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between gap-3 rounded-xl border px-4 py-3"
              style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-mono-code rounded px-2 py-0.5" style={{ backgroundColor: 'var(--background-tertiary)' }}>
                  {t.spoken}
                </span>
                <ArrowRight className="h-3.5 w-3.5" style={{ color: 'var(--foreground-muted)' }} />
                <span className="font-semibold" style={{ color: 'var(--foreground)' }}>{t.replacement}</span>
              </div>
              <button
                type="button"
                onClick={() => onDelete(t.id)}
                className="flex h-11 w-11 items-center justify-center rounded-lg border"
                style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
                aria-label="Remover termo"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <BottomSheetModal open={open} title="Novo Termo no Dicionário" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Como o Whisper transcreve</span>
            <input
              value={spoken}
              onChange={(e) => setSpoken(e.target.value)}
              placeholder="ex.: frota cento e sessenta e dois"
              className="min-h-[44px] rounded-lg border px-3 text-sm outline-none"
              style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
              required
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Substituir por</span>
            <input
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="ex.: Frota 162"
              className="min-h-[44px] rounded-lg border px-3 text-sm outline-none"
              style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
              required
            />
          </label>
          <button
            type="submit"
            className="min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
          >
            Salvar Termo
          </button>
        </form>
      </BottomSheetModal>
    </div>
  );
};
