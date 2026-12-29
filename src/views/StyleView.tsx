import React from 'react';
import { Check } from 'lucide-react';
import type { StylePreset } from '../types';

interface StyleViewProps {
  currentStyle: StylePreset;
  onSelectStyle: (style: StylePreset) => Promise<void>;
}

const PRESETS: { id: StylePreset; title: string; description: string; sample: string }[] = [
  {
    id: 'natural',
    title: 'Natural',
    description: 'Remove vícios de linguagem e mantém seu ritmo espontâneo para mensagens e notas.',
    sample: 'Enviei a proposta revisada agora pouco, me avisa se precisa ajustar algum prazo.',
  },
  {
    id: 'formal',
    title: 'Formal',
    description: 'Pontuação completa e acabamento executivo ideal para e-mails e documentos corporativos.',
    sample: 'Encaminhei a proposta revisada há pouco. Por favor, informe se há ajustes de prazo necessários.',
  },
  {
    id: 'direto',
    title: 'Direto',
    description: 'Corta rodeios e expressões hesitantes para respostas objetivas em chat e tickets.',
    sample: 'Proposta revisada enviada. Confirme os prazos.',
  },
  {
    id: 'codigo',
    title: 'Técnico / Código',
    description: 'Preserva capitalização original, comandos e identificadores sem forçar pontuação final.',
    sample: 'git checkout -b fix/audio-buffer && npm test',
  },
];

export const StyleView: React.FC<StyleViewProps> = ({ currentStyle, onSelectStyle }) => {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 pb-20 md:pb-8">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--foreground)' }}>
          Estilo &amp; Tom de Escrita
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
          Escolha como o polidor local formata suas transcrições antes de colar no aplicativo ativo.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {PRESETS.map((preset) => {
          const active = currentStyle === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectStyle(preset.id)}
              className="flex flex-col items-start gap-3 rounded-2xl border p-5 text-left transition-all cursor-pointer"
              style={{
                backgroundColor: 'var(--card)',
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                boxShadow: active ? '0 0 0 2px var(--accent-soft)' : 'var(--shadow-sm)',
              }}
            >
              <div className="flex w-full items-center justify-between">
                <span className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
                  {preset.title}
                </span>
                {active && (
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'var(--accent)', color: '#fcfcfb' }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--foreground-muted)' }}>
                {preset.description}
              </p>
              <div
                className="w-full rounded-lg border p-3 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--background-tertiary)',
                  borderColor: 'var(--border)',
                  color: 'var(--foreground)',
                }}
              >
                <span className={preset.id === 'codigo' ? 'font-mono-code' : ''}>{preset.sample}</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
