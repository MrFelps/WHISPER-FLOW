import React from 'react';
import { ShieldCheck, Keyboard } from 'lucide-react';
import { EngineSettingsCard } from '../components/EngineSettingsCard';
import type { AppSettings } from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdate: (partial: Partial<AppSettings>) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdate }) => {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 pb-20 md:pb-8">
      <div>
        <h1 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--foreground)' }}>
          Configurações Locais
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--foreground-muted)' }}>
          Sem assinatura, sem paywall, sem conta. Escolha entre APIs gratuitas ultrarrápidas ou modo 100% offline.
        </p>
      </div>

      <EngineSettingsCard settings={settings} onUpdate={onUpdate} />

      <section
        className="flex flex-col gap-4 rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Keyboard className="h-4 w-4" />
          <span>Atalhos &amp; Injeção no Windows</span>
        </div>

        <label className="flex flex-col gap-1.5 text-sm font-medium">
          <span>Atalho Global (Mãos Livres)</span>
          <select
            value={settings.hotkey}
            onChange={(e) => onUpdate({ hotkey: e.target.value })}
            className="font-mono-code min-h-[44px] rounded-lg border px-3 text-sm"
            style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
          >
            <option value="Ctrl+Alt+Space">Ctrl+Alt+Space</option>
            <option value="Ctrl+Shift+Space">Ctrl+Shift+Space</option>
            <option value="Alt+Space">Alt+Space</option>
          </select>
          <span className="text-xs" style={{ color: 'var(--foreground-muted)' }}>
            Push-to-Talk (segurar, falar e soltar): tecla <span className="font-mono-code">Caps Lock</span> sempre ativa.
          </span>
        </label>

        {[
          { key: 'launchAtStartup' as const, label: 'Iniciar com o Windows (acordar somente a pílula no topo)' },
          { key: 'openHistoryAfterHandsFree' as const, label: 'Abrir Histórico automaticamente ao finalizar Mãos Livres' },
          { key: 'autoPaste' as const, label: 'Colar automaticamente na janela ativa (Ctrl+V)' },
          { key: 'removeFillers' as const, label: 'Remover vícios de fala ("tipo assim", "ééé", "hum")' },
          { key: 'restoreClipboard' as const, label: 'Restaurar área de transferência anterior após colar' },
        ].map(({ key, label }) => (
          <label key={key} className="flex min-h-[44px] items-center justify-between gap-3 text-sm cursor-pointer">
            <span>{label}</span>
            <input
              type="checkbox"
              checked={Boolean(settings[key])}
              onChange={(e) => onUpdate({ [key]: e.target.checked })}
              className="h-5 w-5"
            />
          </label>
        ))}

        <label className="flex flex-col gap-1.5 text-sm font-medium pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <span>Reescrita Semântica Local via Ollama (opcional no modo offline)</span>
          <input
            value={settings.ollamaModel || ''}
            onChange={(e) => onUpdate({ ollamaModel: e.target.value })}
            placeholder="ex.: qwen2.5:1.5b (deixe vazio para polidor instantâneo)"
            className="font-mono-code min-h-[44px] rounded-lg border px-3 text-sm outline-none"
            style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
          />
        </label>
      </section>

      <div
        className="flex items-center gap-3 rounded-xl border p-4 text-xs"
        style={{ backgroundColor: 'var(--fathom-50)', borderColor: '#b8e4dc', color: '#034f46' }}
      >
        <ShieldCheck className="h-5 w-5 shrink-0" />
        <span>
          Privacidade garantida: histórico, dicionário, snippets, notas e chaves ficam exclusivamente no SQLite local desta máquina.
        </span>
      </div>
    </div>
  );
};
