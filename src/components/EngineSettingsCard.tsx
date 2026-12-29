import React from 'react';
import { Cpu } from 'lucide-react';
import type { AppSettings, EngineMode, WhisperModelId } from '../types';

interface EngineSettingsCardProps {
  settings: AppSettings;
  onUpdate: (partial: Partial<AppSettings>) => Promise<void>;
}

const ENGINES: { id: EngineMode; label: string; note: string }[] = [
  { id: 'groq', label: 'Groq Ultra-Rápido (< 1s)', note: 'Whisper Large-v3-Turbo + Llama 3.3 (API Key gratuita em console.groq.com)' },
  { id: 'gemini', label: 'Gemini 2.5 Flash (~1s)', note: 'Entende áudio baixo/sujo + reescreve direto (API Key gratuita em aistudio.google.com)' },
  { id: 'local', label: 'Local Offline (CPU)', note: '100% sem internet usando Whisper ONNX nesta máquina' },
];

const LOCAL_MODELS: { id: WhisperModelId; label: string; note: string }[] = [
  { id: 'onnx-community/whisper-tiny', label: 'Whisper Tiny (q8)', note: 'Mais rápido (~75 MB) para CPU básica' },
  { id: 'onnx-community/whisper-base', label: 'Whisper Base (q8)', note: 'Equilíbrio velocidade/precisão (~145 MB)' },
  { id: 'onnx-community/whisper-small', label: 'Whisper Small (q8)', note: 'Melhor PT-BR offline (~310 MB)' },
];

export const EngineSettingsCard: React.FC<EngineSettingsCardProps> = ({ settings, onUpdate }) => {
  return (
    <section
      className="flex flex-col gap-4 rounded-2xl border p-5"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center gap-2 text-sm font-semibold">
        <Cpu className="h-4 w-4" />
        <span>Motor de Transcrição &amp; Limpeza de Áudio</span>
      </div>

      <div className="flex flex-col gap-2">
        {ENGINES.map((eng) => (
          <label
            key={eng.id}
            className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer"
            style={{
              borderColor: settings.engineMode === eng.id ? 'var(--accent)' : 'var(--border)',
              backgroundColor: settings.engineMode === eng.id ? 'var(--accent-soft)' : 'transparent',
            }}
          >
            <div>
              <p className="text-sm font-semibold">{eng.label}</p>
              <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>{eng.note}</p>
            </div>
            <input
              type="radio"
              name="engine-mode"
              checked={settings.engineMode === eng.id}
              onChange={() => onUpdate({ engineMode: eng.id })}
              className="h-4 w-4"
            />
          </label>
        ))}
      </div>

      {settings.engineMode === 'groq' && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          <span>Chave API gratuita do Groq (salva só no seu SQLite local)</span>
          <input
            type="password"
            value={settings.groqApiKey || ''}
            onChange={(e) => onUpdate({ groqApiKey: e.target.value })}
            placeholder="gsk_..."
            className="font-mono-code min-h-[44px] rounded-lg border px-3 text-sm outline-none"
            style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
          />
        </label>
      )}

      {settings.engineMode === 'gemini' && (
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          <span>Chave API gratuita do Google AI Studio (salva só no seu SQLite local)</span>
          <input
            type="password"
            value={settings.geminiApiKey || ''}
            onChange={(e) => onUpdate({ geminiApiKey: e.target.value })}
            placeholder="AIza..."
            className="font-mono-code min-h-[44px] rounded-lg border px-3 text-sm outline-none"
            style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
          />
        </label>
      )}

      {settings.engineMode === 'local' && (
        <div className="flex flex-col gap-2 pt-1">
          {LOCAL_MODELS.map((m) => (
            <label
              key={m.id}
              className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer"
              style={{
                borderColor: settings.model === m.id ? 'var(--accent)' : 'var(--border)',
                backgroundColor: settings.model === m.id ? 'var(--accent-soft)' : 'transparent',
              }}
            >
              <div>
                <p className="text-sm font-semibold">{m.label}</p>
                <p className="text-xs" style={{ color: 'var(--foreground-muted)' }}>{m.note}</p>
              </div>
              <input
                type="radio"
                name="whisper-model"
                checked={settings.model === m.id}
                onChange={() => onUpdate({ model: m.id })}
                className="h-4 w-4"
              />
            </label>
          ))}
        </div>
      )}

      <label className="flex min-h-[44px] items-center justify-between gap-3 text-sm cursor-pointer">
        <span>Filtro de áudio sujo e amplificação de voz baixa (High-Pass 85Hz + Compressor)</span>
        <input
          type="checkbox"
          checked={Boolean(settings.noiseFilter)}
          onChange={(e) => onUpdate({ noiseFilter: e.target.checked })}
          className="h-5 w-5"
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        <span>Idioma da Transcrição</span>
        <select
          value={settings.language}
          onChange={(e) => onUpdate({ language: e.target.value as AppSettings['language'] })}
          className="min-h-[44px] rounded-lg border px-3 text-sm"
          style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
        >
          <option value="pt">Português (Brasil)</option>
          <option value="en">Inglês</option>
          <option value="auto">Detecção Automática</option>
        </select>
      </label>
    </section>
  );
};
