import React from 'react';
import type { PillStatus } from '../types';

interface WaveformBarsProps {
  status: PillStatus;
  level: number;
  barCount?: number;
  size?: 'sm' | 'md';
}

const BASE_PROFILE = [0.35, 0.55, 0.85, 0.65, 1, 0.72, 0.9, 0.5, 0.35];

export const WaveformBars: React.FC<WaveformBarsProps> = ({
  status,
  level,
  barCount = 9,
  size = 'md',
}) => {
  const isListening = status === 'listening' || status === 'locked';
  const isTranscribing = status === 'transcribing';
  const maxH = size === 'sm' ? 16 : 22;
  const barW = size === 'sm' ? 2.5 : 3;

  return (
    <div className="flex items-center justify-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: barCount }).map((_, idx) => {
        const profile = BASE_PROFILE[idx % BASE_PROFILE.length];
        const dynamicScale = isListening
          ? Math.max(0.28, Math.min(1, 0.28 + level * 1.45 * profile))
          : status === 'idle'
            ? 0.28 + profile * 0.22
            : 0.65;

        const barHeight = Math.round(maxH * dynamicScale);
        return (
          <span
            key={idx}
            className={isTranscribing ? 'bar-transcribing rounded-full' : 'rounded-full transition-all duration-75'}
            style={{
              width: `${barW}px`,
              height: `${isTranscribing ? Math.round(maxH * profile) : barHeight}px`,
              backgroundColor:
                status === 'error'
                  ? '#ffa946'
                  : status === 'success'
                    ? '#68bdb0'
                    : '#fcfcfb',
              animationDelay: isTranscribing ? `${idx * 70}ms` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};
