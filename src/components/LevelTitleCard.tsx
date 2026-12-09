import React, { useEffect, useState } from 'react';

interface LevelTitleCardProps {
  /** Changes whenever a new level starts or restarts to replay the card */
  triggerKey: string | number;
  eyebrow: string;
  title: string;
  description: string;
  accentColor?: string;
  isLightBg?: boolean;
  /** Visible hold duration in ms before exit transition (default 2800ms) */
  durationMs?: number;
  /** Scope positioning to parent container instead of viewport fixed */
  embedded?: boolean;
}

export const LevelTitleCard: React.FC<LevelTitleCardProps> = ({
  triggerKey,
  eyebrow,
  title,
  description,
  accentColor = '#F59E0B',
  isLightBg = false,
  durationMs = 2800,
  embedded = false,
}) => {
  const [phase, setPhase] = useState<'enter' | 'exit' | 'hidden'>('enter');

  useEffect(() => {
    setPhase('enter');
    const exitTimer = window.setTimeout(() => {
      setPhase('exit');
    }, durationMs);
    const hideTimer = window.setTimeout(() => {
      setPhase('hidden');
    }, durationMs + 430);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(hideTimer);
    };
  }, [triggerKey, durationMs]);

  if (phase === 'hidden') return null;

  return (
    <div
      key={triggerKey}
      aria-live="polite"
      className={`pointer-events-none ${
        embedded
          ? 'absolute inset-x-0 top-12'
          : 'fixed inset-x-0 top-[max(3.85rem,calc(env(safe-area-inset-top)+3.25rem))] sm:top-16'
      } z-20 flex justify-center px-3 sm:px-4`}
    >
      <div
        className={`w-[min(340px,86vw)] sm:w-[min(390px,84vw)] rounded-xl border px-3.5 py-2 sm:px-4 sm:py-2.5 text-center ${
          phase === 'enter'
            ? 'animate-title-card-enter'
            : 'animate-title-card-exit'
        } ${
          isLightBg
            ? 'bg-[#F8F4EA]/94 border-slate-900/15 text-slate-900 shadow-md'
            : 'bg-[#090F1D]/92 border-white/15 text-white shadow-xl'
        }`}
      >
        <p
          className={`text-[10px] sm:text-[11px] font-medium tracking-wide truncate ${
            isLightBg ? 'text-slate-600' : 'text-slate-300'
          }`}
        >
          {eyebrow}
        </p>

        <h2
          className={`font-display text-base sm:text-lg font-semibold tracking-tight mt-0.5 leading-tight text-balance ${
            isLightBg ? 'text-slate-950' : 'text-white'
          }`}
        >
          {title}
        </h2>

        <div className="my-1.5 flex items-center justify-center gap-2">
          <span
            aria-hidden="true"
            className="h-px w-9 origin-center animate-title-rule"
            style={{ backgroundColor: accentColor, opacity: 0.7 }}
          />
          <svg
            aria-hidden="true"
            width="8"
            height="8"
            viewBox="0 0 10 10"
            className="shrink-0"
          >
            <polygon
              points="5,0.5 9.5,5 5,9.5 0.5,5"
              fill="none"
              stroke={accentColor}
              strokeWidth="1.4"
            />
          </svg>
          <span
            aria-hidden="true"
            className="h-px w-9 origin-center animate-title-rule"
            style={{ backgroundColor: accentColor, opacity: 0.7 }}
          />
        </div>

        <p
          className={`text-[11px] sm:text-xs leading-snug line-clamp-2 max-w-xs sm:max-w-sm mx-auto ${
            isLightBg ? 'text-slate-700' : 'text-slate-300'
          }`}
        >
          {description}
        </p>
      </div>
    </div>
  );
};
