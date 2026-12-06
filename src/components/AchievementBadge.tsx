import React from 'react';
import type { AchievementId, AchievementTier } from '../game/achievements';

interface AchievementBadgeIconProps {
  id: AchievementId;
  tier: AchievementTier;
  unlocked: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const TIER_FRAME_STYLES: Record<
  AchievementTier,
  { unlocked: string; icon: string }
> = {
  bronze: {
    unlocked: 'bg-amber-900/35 border-amber-500/45 shadow-amber-500/15',
    icon: 'text-amber-300',
  },
  silver: {
    unlocked: 'bg-sky-900/35 border-sky-400/50 shadow-sky-400/15',
    icon: 'text-sky-300',
  },
  gold: {
    unlocked: 'bg-amber-500/20 border-amber-300/65 shadow-amber-400/25',
    icon: 'text-amber-200',
  },
  prismatic: {
    unlocked: 'bg-fuchsia-500/20 border-fuchsia-300/65 shadow-fuchsia-400/25',
    icon: 'text-fuchsia-200',
  },
};

function renderGlyph(id: AchievementId): React.ReactNode {
  switch (id) {
    case 'first_death':
      return (
        <>
          <circle cx="12" cy="12" r="7.5" strokeWidth="1.75" />
          <path d="M12 5.5l-2 4.5 3.5 2-2 6" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
    case 'first_lumen':
    case 'lumen_25':
    case 'hundredth_lumen':
      return (
        <>
          <polygon points="12,3 19.5,12 12,21 4.5,12" strokeWidth="1.75" strokeLinejoin="round" />
          <line x1="12" y1="3" x2="12" y2="21" strokeWidth="1.25" opacity="0.65" />
          <line x1="4.5" y1="12" x2="19.5" y2="12" strokeWidth="1.25" opacity="0.65" />
          {id === 'hundredth_lumen' && (
            <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
          )}
        </>
      );
    case 'perfect_chapter_clear':
    case 'five_perfect_clears':
      return (
        <>
          <polygon
            points="12,3.2 14.5,8.7 20.5,9.3 16,13.4 17.3,19.4 12,16.2 6.7,19.4 8,13.4 3.5,9.3 9.5,8.7"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {id === 'five_perfect_clears' && (
            <circle cx="12" cy="12.2" r="2.1" fill="currentColor" stroke="none" />
          )}
        </>
      );
    case 'ink_disperser':
      return (
        <>
          <path d="M6.5 16.5a5.5 5.5 0 0 1 11 0z" strokeWidth="1.75" strokeLinejoin="round" />
          <line x1="5" y1="5" x2="19" y2="19" strokeWidth="1.75" strokeLinecap="round" />
        </>
      );
    case 'act1_clear':
      return (
        <>
          <rect x="5" y="5" width="14" height="14" rx="2" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
        </>
      );
    case 'sanctuary_awakened':
      return (
        <>
          <polygon points="12,3.5 19.5,8 19.5,16 12,20.5 4.5,16 4.5,8" strokeWidth="1.75" strokeLinejoin="round" />
          <polyline points="4.5,8 12,12.5 19.5,8" strokeWidth="1.4" />
          <line x1="12" y1="12.5" x2="12" y2="20.5" strokeWidth="1.4" />
        </>
      );
    case 'act2_clear':
      return (
        <>
          <rect x="4.5" y="4.5" width="10" height="10" strokeWidth="1.65" />
          <rect x="9.5" y="9.5" width="10" height="10" strokeWidth="1.65" />
          <line x1="4.5" y1="4.5" x2="9.5" y2="9.5" strokeWidth="1.3" />
          <line x1="14.5" y1="4.5" x2="19.5" y2="9.5" strokeWidth="1.3" />
        </>
      );
    case 'sovereign_ascension':
      return (
        <>
          <path d="M4.5 17.5h15l-1.2-9-3.8 3.6L12 5.5l-2.5 6.6-3.8-3.6-1.2 9z" strokeWidth="1.7" strokeLinejoin="round" />
        </>
      );
    case 'omni_continuum':
      return (
        <>
          <circle cx="12" cy="12" r="7.5" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(-24 12 12)" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="8.5" ry="3.4" transform="rotate(24 12 12)" strokeWidth="1.4" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </>
      );
    case 'unwritten_margin_clear':
      return (
        <>
          <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" strokeWidth="1.6" />
          <path d="M8 16L16 8" strokeWidth="1.75" strokeLinecap="round" />
          <circle cx="8.5" cy="8.5" r="1.8" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="15.5" r="1.8" fill="currentColor" stroke="none" />
        </>
      );
    case 'fifth_axis_sovereign':
      return (
        <>
          <polygon points="12,3 20.2,9 17.1,19 6.9,19 3.8,9" strokeWidth="1.65" strokeLinejoin="round" />
          <polygon points="12,7 16.5,10.3 14.8,15.8 9.2,15.8 7.5,10.3" strokeWidth="1.35" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
        </>
      );
    case 'boss_vanquisher':
      return (
        <>
          <polygon points="12,3.5 19.5,12 12,20.5 4.5,12" strokeWidth="1.65" strokeLinejoin="round" />
          <line x1="7" y1="7" x2="17" y2="17" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="17" y1="7" x2="7" y2="17" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'hard_precision':
      return (
        <>
          <path d="M12 3.5l7 3v5.4c0 4.3-2.9 7.5-7 8.6-4.1-1.1-7-4.3-7-8.6V6.5l7-3z" strokeWidth="1.75" strokeLinejoin="round" />
          <polyline points="9,12 11.2,14.2 15.5,9.8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      );
  }
}

export const AchievementBadgeIcon: React.FC<AchievementBadgeIconProps> = ({
  id,
  tier,
  unlocked,
  size = 'md',
}) => {
  const frameSize =
    size === 'sm'
      ? 'w-7 h-7 rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 rounded-2xl'
        : 'w-10 h-10 rounded-xl';
  const svgSize =
    size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5';
  const style = TIER_FRAME_STYLES[tier];

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 border shadow-sm transition-colors ${frameSize} ${
        unlocked
          ? `${style.unlocked} ${style.icon}`
          : 'bg-white/[0.03] border-white/10 text-slate-600'
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        className={svgSize}
        aria-hidden="true"
      >
        {renderGlyph(id)}
      </svg>
    </span>
  );
};
