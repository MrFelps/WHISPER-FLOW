import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false }) => {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="./whisper-flow-icon.png"
        alt="WHISPER FLOW"
        className="h-8 w-8 rounded-lg object-contain"
        draggable={false}
      />
      {!compact && (
        <span className="text-[15px] font-semibold tracking-[0.06em]" style={{ color: 'var(--foreground)' }}>
          WHISPER FLOW
        </span>
      )}
    </div>
  );
};
