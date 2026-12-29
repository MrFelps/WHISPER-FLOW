import React, { useState } from 'react';
import { Mic, Square, Search, Copy, Check, Trash2, Activity, Clock, FileText } from 'lucide-react';
import { WaveformBars } from '../components/WaveformBars';
import type { AppSettings, DashboardStats, DictationRecord, PillEventPayload, WhisperProgress } from '../types';

interface HomeViewProps {
  settings: AppSettings;
  stats: DashboardStats;
  dictations: DictationRecord[];
  pill: PillEventPayload;
  audioLevel: number;
  recording: boolean;
  micError: string | null;
  whisperProgress: WhisperProgress | null;
  search: string;
  onSearchChange: (q: string) => void;
  onToggleDictation: () => void;
  onCopy: (text: string) => void;
  onDelete: (id: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  stats,
  dictations,
  pill,
  audioLevel,
  recording,
  micError,
  whisperProgress,
  search,
  onSearchChange,
  onToggleDictation,
  onCopy,
  onDelete,
}) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const handleCopy = (item: DictationRecord) => {
    onCopy(item.polishedText);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pb-20 md:pb-8">
      <section className="aurora-surface rounded-2xl border p-6 sm:p-8" style={{ borderColor: 'var(--border)' }}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--foreground-muted)' }}>
              DITADO 100% LOCAL &amp; OFFLINE
            </p>
            <h1 className="font-editorial mt-1 text-4xl sm:text-5xl font-normal tracking-tight" style={{ color: 'var(--foreground)' }}>
              Pare de digitar, comece a fluir.
            </h1>
            <p className="mt-2 max-w-xl text-sm sm:text-base" style={{ color: 'var(--foreground-muted)' }}>
              Segure <kbd className="font-mono-code rounded border px-1.5 py-0.5 text-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>Caps Lock</kbd> (falar e soltar) ou pressione{' '}
              <kbd className="font-mono-code rounded border px-1.5 py-0.5 text-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>{settings.hotkey}</kbd> (Mãos Livres) em qualquer app.
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3">
            <button
              type="button"
              onClick={onToggleDictation}
              className="flex min-h-[48px] items-center gap-3 rounded-full px-6 text-sm font-semibold shadow-lg transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: recording ? '#7232a6' : '#1a1a1a',
                color: '#fcfcfb',
              }}
            >
              {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              <span>{recording ? 'Parar e Transcrever' : 'Iniciar Ditado Agora'}</span>
              <WaveformBars status={pill.status} level={audioLevel} barCount={5} size="sm" />
            </button>

            {whisperProgress && (
              <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                Preparando modelo local ({whisperProgress.progress ?? 0}%)...
              </span>
            )}
            {micError && (
              <span className="text-xs font-medium" style={{ color: '#af6a06' }}>
                Microfone: {micError}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: 'Palavras Ditadas', value: stats.totalWords.toLocaleString('pt-BR'), icon: FileText },
          { label: 'Velocidade Média', value: `${stats.averageWpm || 0} WPM`, icon: Activity },
          { label: 'Tempo Economizado', value: `${stats.minutesSaved} min`, icon: Clock },
        ].map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-xl border p-4"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-sm)' }}
          >
            <div>
              <p className="text-xs font-medium" style={{ color: 'var(--foreground-muted)' }}>{label}</p>
              <p className="mt-1 text-2xl font-semibold" style={{ color: 'var(--foreground)' }}>{value}</p>
            </div>
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{ backgroundColor: 'var(--background-tertiary)', color: 'var(--foreground)' }}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold" style={{ color: 'var(--foreground)' }}>
            Histórico de Ditados
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--foreground-muted)' }} />
            <input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar transcrições..."
              className="min-h-[44px] w-full rounded-lg border pl-9 pr-3 text-sm outline-none"
              style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
            />
          </div>
        </div>

        {dictations.length === 0 ? (
          <div
            className="rounded-xl border border-dashed p-10 text-center"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
          >
            Nenhum ditado registrado ainda. Clique em <strong>Iniciar Ditado Agora</strong> ou use{' '}
            <span className="font-mono-code">{settings.hotkey}</span>.
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {dictations.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border p-4 transition-colors"
                style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[15px] leading-relaxed" style={{ color: 'var(--foreground)' }}>
                    {item.polishedText}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border"
                      style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                      aria-label="Copiar texto"
                    >
                      {copiedId === item.id ? <Check className="h-4 w-4" style={{ color: '#4daa9d' }} /> : <Copy className="h-4 w-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="flex h-11 w-11 items-center justify-center rounded-lg border"
                      style={{ borderColor: 'var(--border)', color: 'var(--foreground-muted)' }}
                      aria-label="Excluir ditado"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs" style={{ color: 'var(--foreground-muted)' }}>
                  <span>{new Date(item.createdAt).toLocaleString('pt-BR')}</span>
                  <span>•</span>
                  <span>{item.wordCount} palavras ({item.wpm} WPM)</span>
                  <span>•</span>
                  <span className="uppercase">{item.style}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
