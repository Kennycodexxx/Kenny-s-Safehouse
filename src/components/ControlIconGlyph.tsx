import React from 'react';
import type { ControlGlyphId } from '../game/controlsConfig';

interface ControlIconGlyphProps {
  glyph: ControlGlyphId;
  side?: 'left' | 'right';
  planeLabel?: 'A' | 'B';
  className?: string;
}

export const ControlIconGlyph: React.FC<ControlIconGlyphProps> = ({
  glyph,
  side = 'left',
  planeLabel = 'A',
  className = 'w-4 h-4',
}) => {
  switch (glyph) {
    // Move glyphs
    case 'arrows':
      return (
        <span className="text-base font-bold leading-none" aria-hidden="true">
          {side === 'left' ? '←' : '→'}
        </span>
      );
    case 'chevrons':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          {side === 'left' ? (
            <polyline points="15 6 9 12 15 18" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <polyline points="9 6 15 12 9 18" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      );
    case 'triangles':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          {side === 'left' ? (
            <polygon points="16,5 7,12 16,19" />
          ) : (
            <polygon points="8,5 17,12 8,19" />
          )}
        </svg>
      );
    case 'keys_ad':
      return (
        <span className="text-sm font-mono font-bold leading-none" aria-hidden="true">
          {side === 'left' ? 'A' : 'D'}
        </span>
      );

    // Jump glyphs
    case 'arrow_up':
      return (
        <span className="text-base font-extrabold leading-none" aria-hidden="true">
          ↑
        </span>
      );
    case 'double_chevron':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <polyline points="7 12 12 7 17 12" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points="7 18 12 13 17 18" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'feather':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M19.5 4.5c-5.5 0-11 4.2-13.5 11.5l3 3c7.3-2.5 11.5-8 11.5-13.5l-1-1z" strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 19l8-8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'ring_boost':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="14" r="5" strokeWidth="2.1" />
          <polyline points="8.5 7 12 3.5 15.5 7" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // Phase glyphs
    case 'plane_letter':
      return (
        <span className="text-[11px] font-bold leading-none" aria-hidden="true">
          {planeLabel}
        </span>
      );
    case 'split_diamond':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <polygon points="12,3.5 20,12 12,20.5 4,12" strokeWidth="2" strokeLinejoin="round" />
          <line x1="12" y1="3.5" x2="12" y2="20.5" strokeWidth="1.7" />
        </svg>
      );
    case 'prism':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <polygon points="12,4 20.5,18.5 3.5,18.5" strokeWidth="2" strokeLinejoin="round" />
          <line x1="12" y1="4" x2="12" y2="18.5" strokeWidth="1.5" />
        </svg>
      );
    case 'eclipse':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="9.5" cy="12" r="5.5" strokeWidth="2" />
          <circle cx="14.5" cy="12" r="5.5" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );

    // Echo glyphs
    case 'clone_ring':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="9.5" cy="12" r="4.5" strokeWidth="2" />
          <circle cx="15" cy="12" r="4.5" strokeWidth="1.8" strokeDasharray="2.5 2" />
        </svg>
      );
    case 'ghost_dot':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M6.5 18V11a5.5 5.5 0 0 1 11 0v7l-2.75-2-2.75 2-2.75-2L6.5 18z" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="10" cy="10.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="14" cy="10.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'ribbon':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M4 15c3.5-6 6.5-6 8 0s4.5 6 8 0" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="18.5" cy="10.5" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'echo_wave':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none" />
          <circle cx="12" cy="12" r="6" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="9" strokeWidth="1.4" strokeDasharray="3 2.5" />
        </svg>
      );

    // Ink Cast glyphs
    case 'ink_ledge':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <rect x="4" y="13.5" width="16" height="4.5" rx="1.5" strokeWidth="2" />
          <circle cx="12" cy="7.5" r="2.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'droplet':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M12 3.5C8.5 8.2 6.5 11.4 6.5 14.3a5.5 5.5 0 0 0 11 0c0-2.9-2-6.1-5.5-10.8z" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'brush':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M15.5 4.5l4 4L9.5 18.5l-5 1 1-5 10-10z" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'slab':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <rect x="4.5" y="9" width="15" height="6" rx="2" fill="currentColor" opacity="0.25" stroke="none" />
          <rect x="4.5" y="9" width="15" height="6" rx="2" strokeWidth="2" />
        </svg>
      );

    // Interact glyphs
    case 'speech':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M5 6.5h14v9.5H10l-4 3.5V16H5V6.5z" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="9" cy="13" r="3" strokeWidth="2" />
          <path d="M14.5 9.5a4.5 4.5 0 0 1 0 7" strokeWidth="2" strokeLinecap="round" />
          <path d="M17.5 7a8 8 0 0 1 0 12" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'beacon_chat':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <polygon points="12,4 14.4,9.2 20,10 15.8,13.9 16.9,19.5 12,16.7 7.1,19.5 8.2,13.9 4,10 9.6,9.2" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      );

    // Retry glyphs
    case 'loop_arrow':
      return (
        <span className="text-sm font-semibold leading-none" aria-hidden="true">
          ↺
        </span>
      );
    case 'undo':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <polyline points="9 8 4 12 9 16" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4 12h11a4.5 4.5 0 1 1 0 9h-2" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'flag_reset':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <line x1="6" y1="4.5" x2="6" y2="20" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M6 5.5h11l-2.5 3.5L17 12.5H6" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    // Hint glyphs
    case 'bulb':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M9 18h6M10 21h4M8.5 14.5C7 13.2 6.5 11.4 6.5 9.8a5.5 5.5 0 1 1 11 0c0 1.6-.6 3.4-2 4.7-.5.5-.8 1.1-.9 1.8H9.4c-.1-.7-.4-1.3-.9-1.8z" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" strokeWidth="1.9" />
          <polygon points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
    case 'eye':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
          <path d="M2.5 12s3.8-6 9.5-6 9.5 6 9.5 6-3.8 6-9.5 6-9.5-6-9.5-6z" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      );
  }
};
