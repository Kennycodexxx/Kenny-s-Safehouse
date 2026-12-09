import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import {
  LANGUAGE_OPTIONS,
  useTranslation,
  type SupportedLanguage,
} from '../game/i18n';

interface LanguageSelectorProps {
  variant?: 'frosty' | 'modal';
  isLightBg?: boolean;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'frosty',
  isLightBg = false,
}) => {
  const { language, setLanguage, t, languageInfo } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  const handleSelect = (code: SupportedLanguage) => {
    setLanguage(code);
    setOpen(false);
  };

  if (variant === 'modal') {
    return (
      <div className="w-full flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/[0.03] border border-white/10 px-3.5 py-2.5 text-left">
        <div className="inline-flex items-center gap-2 text-xs text-slate-300 font-medium shrink-0">
          <Globe className="w-3.5 h-3.5 text-sky-300 shrink-0" aria-hidden="true" />
          <span>{t.common.language}</span>
        </div>

        <div
          role="group"
          aria-label={t.common.selectLanguage}
          className="flex flex-wrap items-center justify-end gap-1"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => handleSelect(opt.code)}
                aria-pressed={active}
                title={opt.englishName}
                className={`px-2.5 py-1 min-h-[30px] rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                  active
                    ? 'bg-amber-500 border-amber-400 text-slate-950 font-semibold'
                    : 'bg-white/[0.04] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {opt.nativeName}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.common.language}: ${languageInfo.nativeName}`}
        className={`inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-xl backdrop-saturate-150 ${
          isLightBg
            ? 'bg-white/75 border-sky-900/15 text-slate-800 hover:bg-white shadow-sm'
            : 'bg-sky-100/[0.10] border-sky-100/25 text-sky-50 hover:bg-sky-100/[0.18] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
        }`}
      >
        <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="sm:hidden font-mono">{languageInfo.shortCode}</span>
        <span className="hidden sm:inline">{languageInfo.nativeName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.common.selectLanguage}
          className={`absolute right-0 mt-2 w-48 rounded-xl border p-1.5 shadow-2xl backdrop-blur-2xl backdrop-saturate-150 z-50 ${
            isLightBg
              ? 'bg-white/95 border-sky-900/15 text-slate-800 shadow-sky-950/15'
              : 'bg-[#0A1628]/95 border-sky-100/25 text-sky-50 shadow-[0_18px_42px_rgba(2,10,24,0.65)]'
          }`}
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = opt.code === language;
            return (
              <button
                key={opt.code}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => handleSelect(opt.code)}
                className={`w-full flex items-center justify-between gap-2 px-3 min-h-[38px] rounded-lg text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? isLightBg
                      ? 'bg-sky-700 text-white font-semibold'
                      : 'bg-sky-300/20 text-cyan-100 font-semibold border border-sky-200/30'
                    : isLightBg
                      ? 'text-slate-700 hover:bg-sky-900/8'
                      : 'text-sky-100/85 hover:bg-white/[0.10] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-[10px] opacity-75 shrink-0">
                    {opt.shortCode}
                  </span>
                  <span className="truncate">{opt.nativeName}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
