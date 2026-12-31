import React, { useEffect, useRef, useState } from 'react';
import { Lock, Check, AlertCircle, X } from 'lucide-react';
import { WaveformBars } from '../components/WaveformBars';
import type { PillEventPayload } from '../types';

const IDLE_SLEEP_MS = 10000;

export const StatusPillView: React.FC = () => {
  const [pill, setPill] = useState<PillEventPayload>({ status: 'idle' });
  const [level, setLevel] = useState(0);
  const [sleeping, setSleeping] = useState(false);
  const [hovered, setHovered] = useState(false);
  const sleepTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('status-transparent');
    document.body.classList.add('status-transparent');
    const api = window.whisperFlow;
    api?.setPillIgnoreMouse?.(true);
    if (!api) return;
    const u1 = api.onPillState((p) => {
      setPill(p);
      if (p.status !== 'idle') setSleeping(false);
    });
    const u2 = api.onPillLevel((lvl) => setLevel(lvl));
    return () => {
      document.documentElement.classList.remove('status-transparent');
      document.body.classList.remove('status-transparent');
      u1();
      u2();
    };
  }, []);

  useEffect(() => {
    if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    if (pill.status === 'idle' && !hovered) {
      sleepTimerRef.current = window.setTimeout(() => setSleeping(true), IDLE_SLEEP_MS);
    } else {
      setSleeping(false);
    }
    return () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    };
  }, [pill.status, hovered]);

  const handleEnter = () => {
    setHovered(true);
    window.whisperFlow?.setPillIgnoreMouse?.(false);
  };

  const handleLeave = () => {
    setHovered(false);
    window.whisperFlow?.setPillIgnoreMouse?.(true);
  };

  const isActive = pill.status === 'listening' || pill.status === 'locked' || pill.status === 'transcribing';
  const labelMap: Record<PillEventPayload['status'], string> = {
    idle: 'WHISPER FLOW',
    listening: 'Ouvindo...',
    locked: 'Mãos livres',
    transcribing: 'Transcrevendo',
    success: 'Inserido',
    error: pill.message || 'Erro',
  };

  return (
    <div className="flex h-screen w-screen items-start justify-center pt-1.5 select-none pointer-events-none">
      <div
        className="inline-flex items-center gap-1.5 pointer-events-auto"
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        style={{
          transform: sleeping ? 'translateY(-24px)' : 'translateY(0)',
          opacity: sleeping ? 0.85 : 1,
          transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
        }}
      >
        <button
          type="button"
          onClick={() => window.whisperFlow?.toggleDictation()}
          title="Caps Lock (segurar) ou Ctrl+Alt+Space (Mãos Livres)"
          className="flex items-center justify-center gap-2.5 rounded-full cursor-pointer"
          style={{
            height: isActive ? '42px' : '36px',
            minWidth: isActive ? '148px' : '108px',
            padding: isActive ? '0 14px' : '0 12px',
            backgroundColor: '#111111',
            color: '#fcfcfb',
            border:
              pill.status === 'locked'
                ? '1.5px solid #965ace'
                : pill.status === 'success'
                  ? '1.5px solid #68bdb0'
                  : '1px solid rgba(252, 252, 251, 0.16)',
            boxShadow: sleeping ? 'none' : '0 8px 20px -6px rgba(0, 0, 0, 0.45)',
          }}
        >
          {pill.status === 'locked' && <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: '#cea8f8' }} />}
          {pill.status === 'success' && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: '#68bdb0' }} />}
          {pill.status === 'error' && <AlertCircle className="h-3.5 w-3.5 shrink-0" style={{ color: '#ffa946' }} />}

          <WaveformBars status={pill.status} level={level} barCount={isActive ? 7 : 7} size="sm" />

          {isActive && (
            <span className="text-[11px] font-medium tracking-wide whitespace-nowrap">
              {labelMap[pill.status]}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => window.whisperFlow?.hidePill?.()}
          title="Fechar pílula (reabra pelo ícone perto do relógio ou atalho)"
          aria-label="Fechar pílula"
          className="flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer"
          style={{
            backgroundColor: '#111111',
            color: 'rgba(252, 252, 251, 0.78)',
            border: '1px solid rgba(252, 252, 251, 0.16)',
            boxShadow: sleeping ? 'none' : '0 6px 14px -4px rgba(0, 0, 0, 0.45)',
          }}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
