import React, { useState } from 'react';
import { Plus, Trash2, Zap } from 'lucide-react';
import { BottomSheetModal } from '../components/modals/BottomSheetModal';
import type { SnippetItem } from '../types';

interface SnippetsViewProps {
  snippets: SnippetItem[];
  onAdd: (trigger: string, content: string) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export const SnippetsView: React.FC<SnippetsViewProps> = ({ snippets, onAdd, onDelete }) => {
  const [open, setOpen] = useState(false);
  const [trigger, setTrigger] = useState('');
  const [content, setContent] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trigger.trim() || !content.trim()) return;
    await onAdd(trigger.trim(), content.trim());
    setTrigger('');
    setContent('');
    setOpen(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-20 md:pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--foreground)' }}>
            Snippets de Voz
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
            Fale um gatilho curto e expanda automaticamente e-mails, links ou textos repetitivos.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium cursor-pointer"
          style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
        >
          <Plus className="h-4 w-4" />
          <span>Novo Snippet</span>
        </button>
      </div>

      {snippets.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-10 text-center text-sm"
          style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
        >
          Nenhum snippet criado. Exemplo: fale <span className="font-mono-code">meu calendário</span> para inserir seu link de agenda.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {snippets.map((sn) => (
            <article
              key={sn.id}
              className="flex flex-col justify-between gap-3 rounded-xl border p-4"
              style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Zap className="h-3 w-3" />
                    {sn.trigger}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(sn.id)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border"
                    style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
                    aria-label="Remover snippet"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--foreground)' }}>
                  {sn.content}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      <BottomSheetModal open={open} title="Novo Snippet de Voz" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Frase gatilho</span>
            <input
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
              placeholder="ex.: minha assinatura"
              className="min-h-[44px] rounded-lg border px-3 text-sm outline-none"
              style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
              required
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            <span>Texto expandido</span>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Texto completo que será inserido..."
              className="rounded-lg border p-3 text-sm outline-none"
              style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
              required
            />
          </label>
          <button
            type="submit"
            className="min-h-[44px] rounded-lg text-sm font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--foreground)', color: 'var(--background)' }}
          >
            Salvar Snippet
          </button>
        </form>
      </BottomSheetModal>
    </div>
  );
};
