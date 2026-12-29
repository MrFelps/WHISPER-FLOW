import React, { useEffect, useRef, useState } from 'react';
import { Lock, Check, AlertCircle } from 'lucide-react';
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

  const isActive = pill.status === 'listening' || pill.status === 'locked' || pill.status === 'transcribing';
  const labelMap: Record<PillEventPayload['status'], string> = {
    idle: 'WHISPER FLOW',
    listening: 'Ouvindo...',
    locked: 'Mãos livres',
    transcribing: 'Transcrevendo',
    success: 'Inserido',
    error: pill.message || 'Erro no áudio',
  };

  return (
    <div
      className="flex h-screen w-screen flex-col items-center justify-start pt-2 select-none"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <button
        type="button"
        onClick={() => window.whisperFlow?.toggleDictation()}
        title="Caps Lock (segurar) ou Ctrl+Alt+Space (Mãos Livres)"
        className="flex items-center justify-center gap-3 rounded-full cursor-pointer"
        style={{
          height: isActive ? '46px' : '38px',
          minWidth: isActive ? '168px' : '116px',
          padding: isActive ? '0 18px' : '0 14px',
          backgroundColor: '#111111',
          color: '#fcfcfb',
          border:
            pill.status === 'locked'
              ? '1.5px solid #965ace'
              : pill.status === 'success'
                ? '1.5px solid #68bdb0'
                : '1px solid rgba(252, 252, 251, 0.16)',
          boxShadow: sleeping ? 'none' : '0 10px 24px -6px rgba(0, 0, 0, 0.45)',
          transform: sleeping ? 'translateY(-36px)' : 'translateY(0)',
          opacity: sleeping ? 0.55 : 1,
          transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease, width 220ms ease',
        }}
      >
        {pill.status === 'locked' && <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: '#cea8f8' }} />}
        {pill.status === 'success' && <Check className="h-4 w-4 shrink-0" style={{ color: '#68bdb0' }} />}
        {pill.status === 'error' && <AlertCircle className="h-4 w-4 shrink-0" style={{ color: '#ffa946' }} />}

        <WaveformBars status={pill.status} level={level} barCount={isActive ? 9 : 7} size={isActive ? 'md' : 'sm'} />

        {isActive && (
          <span className="text-xs font-medium tracking-wide whitespace-nowrap">
            {labelMap[pill.status]}
          </span>
        )}
      </button>

      {pill.status === 'error' && pill.message && (
        <div
          className="mt-2 max-w-[300px] truncate rounded-full px-3 py-1 text-xs font-medium shadow-md"
          style={{ backgroundColor: '#1a1a1a', color: '#ffa946', border: '1px solid rgba(255,169,70,0.35)' }}
        >
          {pill.message}
        </div>
      )}
    </div>
  );
};
