import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { useTranslation } from './i18n';

interface DimensionalTransitionProps {
  onFinish: () => void;
}

export const DimensionalTransition: React.FC<DimensionalTransitionProps> = ({
  onFinish,
}) => {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);

  useEffect(() => {
    soundEngine.playAscensionChord();
    const t1 = window.setTimeout(() => setStep(1), 650);
    const t2 = window.setTimeout(() => setStep(2), 1950);
    const t3 = window.setTimeout(() => onFinish(), 3600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [onFinish]);

  return (
    <div className="relative w-full h-full bg-[#070A12] flex flex-col items-center justify-center overflow-hidden px-6 text-center">
      {/* Expanding Perspective Grid Ring */}
      <div
        className={`relative flex items-center justify-center transition-transform duration-1000 ease-out ${
          step === 0
            ? 'scale-75 opacity-60'
            : step === 1
              ? 'scale-110 opacity-100'
              : 'scale-150 opacity-0'
        }`}
        style={{ perspective: '700px' }}
      >
        <div
          className="w-56 h-56 rounded-full border border-amber-400/40 flex items-center justify-center transition-transform duration-1000"
          style={{
            transform:
              step === 0
                ? 'rotateX(0deg) rotateY(0deg)'
                : 'rotateX(62deg) rotateY(22deg)',
          }}
        >
          <div className="w-36 h-36 rounded-full border border-sky-300/40 flex items-center justify-center">
            <div className="w-7 h-7 rounded-full bg-amber-100 shadow-[0_0_40px_rgba(251,191,36,0.9)]" />
          </div>
        </div>
      </div>

      <div className="mt-10 max-w-md space-y-2">
        <p className="text-xs uppercase tracking-[0.22em] text-amber-300/80 font-medium">
          {t.transition.crossing}
        </p>
        <h2 className="font-display text-2xl md:text-3xl font-semibold text-white">
          {step < 2
            ? t.transition.foldingAway
            : t.transition.depthAwakens}
        </h2>
      </div>

      <button
        type="button"
        onClick={onFinish}
        className="mt-10 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white border border-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0"
      >
        {t.transition.enterThirdAxis}
      </button>
    </div>
  );
};
