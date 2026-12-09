import React, { useEffect, useRef, useState } from 'react';
import { Lock, Shuffle, Sparkles, Zap } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import {
  getPowerUpInventoryCount,
  getShopPowerUpById,
  getTotalPowerUpCharges,
  SHOP_POWERUPS,
  type ShopPowerUpDef,
} from '../game/powerUps';
import {
  clearBgLandingState,
  createBgLandingState,
  renderBgLandingEffects,
  renderPremiumBgAtmosphere,
  spawnBgLandingEffect,
  updateBgLandingEffects,
} from '../game/backgroundFx';
import {
  getShopSkinById,
  getSovereignAuraPalette,
  isAscendedSovereignSkin,
  isDarkCoreSovereignSkin,
  isSkinUnlockedForSale,
  MAX_SOVEREIGN_SKIN_PRICE_LUMENS,
  PREMIUM_BG_SKIN_PRICE_LUMENS,
  SHOP_SKINS,
  SKIN_PRICE_LUMENS,
  SOVEREIGN_SKIN_PRICE_LUMENS,
  type ShopSkinDef,
  type SkinCategory,
} from '../game/skins';
import { useTranslation } from '../game/i18n';
import type { PowerUpKind } from '../game/types';

interface ShopModalProps {
  lumenBalance: number;
  ownedSkins: string[];
  equippedDotSkin: string | null;
  equippedBgSkin: string | null;
  randomizeOnStart: boolean;
  act3Completed?: boolean;
  powerUpInventory?: Partial<Record<PowerUpKind, number>>;
  equippedStartingPowerUp?: PowerUpKind | null;
  canActivatePowerUpNow?: boolean;
  onBuySkin: (skinId: string) => void;
  onEquipSkin: (category: SkinCategory, skinId: string | null) => void;
  onRandomizeSkins: () => void;
  onToggleRandomizeOnStart: (enabled: boolean) => void;
  onBuyPowerUp?: (kind: PowerUpKind) => void;
  onEquipStartingPowerUp?: (kind: PowerUpKind | null) => void;
  onActivatePowerUpNow?: (kind: PowerUpKind) => void;
  onPreviewSkinChange?: (
    previewDotSkin: string | null,
    previewBgSkin: string | null,
  ) => void;
  onClose: () => void;
}

type ShopSection = 'skins' | 'powerups';
type ShopFilter = 'all' | 'dot' | 'sovereign' | 'background';

const PREVIEW_DURATION_MS = 4000;

const LivePreviewCanvas: React.FC<{
  dotSkin?: ShopSkinDef;
  bgSkin?: ShopSkinDef;
}> = ({ dotSkin, bgSkin }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotSkinRef = useRef(dotSkin);
  dotSkinRef.current = dotSkin;
  const bgSkinRef = useRef(bgSkin);
  bgSkinRef.current = bgSkin;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();
    let lastNow = start;
    const landingFxState = createBgLandingState();
    let prevSinHop = 0;
    let lastBgId: string | null = bgSkinRef.current?.id ?? null;

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      const t = prefersReducedMotion ? 0 : (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 220;
      const cssH = canvas.clientHeight || 96;
      const targetW = Math.max(1, Math.floor(cssW * dpr));
      const targetH = Math.max(1, Math.floor(cssH * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const activeDotSkin = dotSkinRef.current;
      const activeDot = activeDotSkin?.dotPalette;
      const activeBgSkin = bgSkinRef.current;
      const activeBg = activeBgSkin?.bgPalette;
      const hasSovereign = isAscendedSovereignSkin(activeDotSkin?.id);

      const bgTop = activeBg?.bgTop ?? '#0C1A2B';
      const bgBottom = activeBg?.bgBottom ?? '#152A44';
      const gridColor = activeBg?.gridColor ?? 'rgba(148, 163, 184, 0.12)';
      const stroke = activeBg?.platformStroke ?? '#60A5FA';
      const accent = activeBg?.accent ?? '#F59E0B';
      const platFill =
        activeBg?.platformFill ??
        (activeBg?.isLightBg ? '#FFFFFF' : '#182438');

      const dotColor =
        activeDot?.dotColor ?? (activeBg?.isLightBg ? '#0F172A' : '#F8FAFC');
      const eyeColor =
        activeDot?.dotEyeColor ??
        (activeBg?.isLightBg ? '#F8FAFC' : '#0F172A');
      const dotGlow =
        activeDot?.dotGlow ??
        (activeBg?.isLightBg
          ? 'rgba(217, 119, 6, 0.28)'
          : 'rgba(251, 191, 36, 0.38)');
      const trailColor = activeDot?.trailRimColor ?? accent;

      const platY = cssH - 20;
      const sinHop = Math.sin(t * 2.4);
      const hop = Math.abs(sinHop) * 12;
      const dotX = cssW * 0.5 + Math.sin(t * 1.15) * 26;
      const dotY = platY - 12 - hop;

      const currentBgId = activeBgSkin?.id ?? null;
      if (currentBgId !== lastBgId) {
        lastBgId = currentBgId;
        clearBgLandingState(landingFxState);
        if (activeBg?.premiumFx) {
          spawnBgLandingEffect(
            landingFxState,
            dotX,
            platY,
            activeBg.premiumFx,
            0.9,
            prefersReducedMotion,
            true,
          );
        }
      }

      const justLanded =
        (prevSinHop >= 0 && sinHop < 0) || (prevSinHop <= 0 && sinHop > 0);
      prevSinHop = sinHop;
      if (justLanded && activeBg?.premiumFx && !prefersReducedMotion) {
        spawnBgLandingEffect(
          landingFxState,
          dotX,
          platY,
          activeBg.premiumFx,
          0.85,
          prefersReducedMotion,
          true,
        );
      }
      updateBgLandingEffects(landingFxState, dt);

      ctx.save();
      ctx.scale(dpr, dpr);

      // Sky wash
      const grad = ctx.createLinearGradient(0, 0, 0, cssH);
      grad.addColorStop(0, bgTop);
      grad.addColorStop(1, bgBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cssW, cssH);

      if (activeBg?.premiumFx) {
        renderPremiumBgAtmosphere(
          ctx,
          cssW,
          cssH,
          t,
          t * 18,
          0,
          activeBg.premiumFx,
          prefersReducedMotion,
          true,
        );
      }

      // Blueprint grid
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      const step = 24;
      const scrollOff = (t * 14) % step;
      ctx.beginPath();
      for (let x = -scrollOff; x < cssW; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, cssH);
      }
      for (let y = 0; y < cssH; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(cssW, y);
      }
      ctx.stroke();

      // Platform ledge
      ctx.fillStyle = platFill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(16, platY, cssW - 32, 10, 3);
      ctx.fill();
      ctx.stroke();

      // Exquisite background landing shockwaves & blossom/star/prism bursts
      renderBgLandingEffects(ctx, landingFxState);

      const trailGrad = ctx.createLinearGradient(dotX - 36, dotY, dotX, dotY);
      trailGrad.addColorStop(0, 'rgba(0,0,0,0)');
      trailGrad.addColorStop(1, trailColor);
      ctx.save();
      ctx.globalAlpha = 0.42;
      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dotX - 32, dotY + hop * 0.25);
      ctx.lineTo(dotX, dotY);
      ctx.stroke();
      ctx.restore();

      const sovereignAuraPal = hasSovereign
        ? getSovereignAuraPalette(activeDotSkin?.id)
        : null;
      const isDarkSovereignCore = isDarkCoreSovereignSkin(activeDotSkin?.id);

      if (hasSovereign && sovereignAuraPal) {
        const auraRgb = activeDot?.auraRgb ?? '232, 121, 249';
        // Floating glowing motes drifting behind Dot in preview
        for (let i = 0; i < 8; i++) {
          const cycle = (t * 0.85 + i * 0.125) % 1;
          const px = dotX - 8 - cycle * 38 + Math.sin(t * 4 + i * 1.7) * 4;
          const py = dotY - cycle * 16 + Math.cos(t * 3.5 + i * 2.1) * 5;
          const pAlpha = Math.sin(cycle * Math.PI);
          const pr = 1.8 + (1 - cycle) * 1.6;
          ctx.save();
          ctx.globalAlpha = pAlpha * 0.35;
          ctx.fillStyle = `rgba(${auraRgb}, 0.6)`;
          ctx.beginPath();
          ctx.arc(px, py, pr * 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = pAlpha * 0.92;
          ctx.fillStyle =
            sovereignAuraPal.particleColors[
              i % sovereignAuraPal.particleColors.length
            ];
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Twin Sovereign orbital crown rings & 4 cardinal diamond sparks
        ctx.save();
        ctx.translate(dotX, dotY);
        const spin = prefersReducedMotion ? 0.35 : t * 1.2;
        ctx.globalAlpha = 0.88;
        ctx.strokeStyle =
          activeDot?.trailRimColor ?? sovereignAuraPal.particleColors[1];
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 19, 4.2, spin, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = sovereignAuraPal.particleColors[0];
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.ellipse(0, 0, 17, 3.6, -spin * 1.35 + Math.PI * 0.25, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = sovereignAuraPal.particleColors[0];
        for (let k = 0; k < 4; k++) {
          const ka = spin * 1.2 + (k * Math.PI) / 2;
          const kx = Math.cos(ka) * 19.5;
          const ky = Math.sin(ka) * 19.5;
          ctx.save();
          ctx.translate(kx, ky);
          ctx.rotate(ka + Math.PI * 0.25);
          ctx.beginPath();
          ctx.moveTo(0, -2.0);
          ctx.lineTo(1.2, 0);
          ctx.lineTo(0, 2.0);
          ctx.lineTo(-1.2, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      } else {
        const halo = ctx.createRadialGradient(dotX, dotY, 3, dotX, dotY, 34);
        halo.addColorStop(0, dotGlow);
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 34, 0, Math.PI * 2);
        ctx.fill();
      }

      if (hasSovereign && sovereignAuraPal) {
        const bodyGrad = ctx.createRadialGradient(
          dotX - 3.3,
          dotY - 3.5,
          1.4,
          dotX,
          dotY,
          11,
        );
        if (isDarkSovereignCore) {
          bodyGrad.addColorStop(0, activeDot?.darkCoreHighlight ?? '#5B54D6');
          bodyGrad.addColorStop(0.55, dotColor);
          bodyGrad.addColorStop(1, activeDot?.darkCoreEdge ?? '#1E1B4B');
        } else if (activeDot?.holidayMotif === 'solstice_crown') {
          bodyGrad.addColorStop(0, '#FFFFFF');
          bodyGrad.addColorStop(0.5, '#FEF3C7');
          bodyGrad.addColorStop(1, '#E11D48');
        } else {
          bodyGrad.addColorStop(0, '#FFFFFF');
          bodyGrad.addColorStop(0.52, dotColor);
          bodyGrad.addColorStop(1, sovereignAuraPal.particleColors[1] ?? dotColor);
        }
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
        ctx.fill();

        const isFestiveCrown = activeDot?.holidayMotif === 'solstice_crown';
        ctx.strokeStyle = isDarkSovereignCore
          ? (activeDot?.trailRimColor ?? '#FDE047')
          : isFestiveCrown
            ? '#FDE047'
            : (activeDot?.trailInkColor ?? '#1E1B4B');
        ctx.lineWidth = isDarkSovereignCore || isFestiveCrown ? 1.65 : 1.45;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 10.5, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = dotColor;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Blinking eyes
      const blink = Math.sin(t * 1.9) > 0.96 ? 0.6 : 2.3;
      const lookDir = Math.cos(t * 1.15) >= 0 ? 1.8 : -1.8;
      ctx.fillStyle = eyeColor;
      ctx.beginPath();
      ctx.ellipse(dotX + lookDir - 3, dotY - 1, 1.8, blink, 0, 0, Math.PI * 2);
      ctx.ellipse(dotX + lookDir + 3, dotY - 1, 1.8, blink, 0, 0, Math.PI * 2);
      ctx.fill();

      if (hasSovereign && blink > 1.2) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(dotX + lookDir - 3.5, dotY - 1.9, 0.62, 0, Math.PI * 2);
        ctx.arc(dotX + lookDir + 2.5, dotY - 1.9, 0.62, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Live appearance preview"
      className="w-48 sm:w-56 h-24 rounded-xl border border-white/15 shrink-0"
    />
  );
};

const SkinArtworkPreview: React.FC<{ skin: ShopSkinDef; locked?: boolean }> = ({
  skin,
  locked = false,
}) => {
  if (skin.category === 'dot' && skin.dotPalette) {
    const dp = skin.dotPalette;
    const isSovereign = Boolean(skin.hasSovereignAura);
    const pColors = dp.sovereignAura?.particleColors;
    const isDarkCore = isDarkCoreSovereignSkin(skin.id);
    const gradId = `dot-grad-${skin.id}`;
    return (
      <div className="relative h-24 w-full rounded-xl bg-[#090E1A] overflow-hidden flex items-center justify-center">
        <div
          aria-hidden="true"
          className={`absolute w-28 h-28 rounded-full blur-md ${isSovereign ? 'opacity-40' : 'opacity-70'}`}
          style={{
            background: `radial-gradient(circle, ${dp.dotGlow} 0%, transparent 72%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute left-8 w-14 h-3 rounded-full opacity-55"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${dp.trailInkColor} 65%, ${dp.trailRimColor} 100%)`,
          }}
        />
        <svg
          width="54"
          height="54"
          viewBox="0 0 54 54"
          aria-hidden="true"
          className="relative z-10"
        >
          {isSovereign && (
            <defs>
              <radialGradient id={gradId} cx="36%" cy="34%" r="68%">
                <stop
                  offset="0%"
                  stopColor={
                    isDarkCore ? (dp.darkCoreHighlight ?? '#5B54D6') : '#FFFFFF'
                  }
                />
                <stop
                  offset="56%"
                  stopColor={
                    dp.holidayMotif === 'solstice_crown' ? '#FEF3C7' : dp.dotColor
                  }
                />
                <stop
                  offset="100%"
                  stopColor={
                    isDarkCore
                      ? (dp.darkCoreEdge ?? '#1E1B4B')
                      : dp.holidayMotif === 'solstice_crown'
                        ? '#E11D48'
                        : (pColors?.[1] ?? dp.dotColor)
                  }
                />
              </radialGradient>
            </defs>
          )}
          {isSovereign && (
            <>
              <ellipse
                cx="27"
                cy="27"
                rx="23"
                ry="8.5"
                transform="rotate(-22 27 27)"
                fill="none"
                stroke={dp.trailRimColor}
                strokeWidth="1.45"
                strokeOpacity="0.82"
              />
              <ellipse
                cx="27"
                cy="27"
                rx="21.5"
                ry="7.5"
                transform="rotate(28 27 27)"
                fill="none"
                stroke={pColors?.[0] ?? dp.trailRimColor}
                strokeWidth="1.25"
                strokeOpacity="0.84"
              />
              {pColors && (
                <>
                  <circle cx="9" cy="18" r="1.8" fill={pColors[0]} opacity="0.92" />
                  <circle cx="13" cy="36" r="1.4" fill={pColors[1]} opacity="0.88" />
                  <circle cx="44" cy="17" r="1.6" fill={pColors[2]} opacity="0.9" />
                  <circle cx="41" cy="38" r="1.3" fill={pColors[3]} opacity="0.85" />
                </>
              )}
            </>
          )}
          <circle
            cx="27"
            cy="27"
            r="14"
            fill={isSovereign ? `url(#${gradId})` : dp.dotColor}
            stroke={
              isSovereign
                ? isDarkCore
                  ? dp.trailRimColor
                  : dp.holidayMotif === 'solstice_crown'
                    ? '#FDE047'
                    : dp.trailInkColor
                : undefined
            }
            strokeWidth={
              isSovereign
                ? isDarkCore || dp.holidayMotif === 'solstice_crown'
                  ? '1.6'
                  : '1.4'
                : undefined
            }
          />
          <ellipse cx="24" cy="25.5" rx="2.1" ry="2.7" fill={dp.dotEyeColor} />
          <ellipse cx="31" cy="25.5" rx="2.1" ry="2.7" fill={dp.dotEyeColor} />
          {isSovereign && (
            <>
              <circle cx="23.4" cy="24.5" r="0.7" fill="#FFFFFF" opacity="0.9" />
              <circle cx="30.4" cy="24.5" r="0.7" fill="#FFFFFF" opacity="0.9" />
            </>
          )}
        </svg>
        {locked && (
          <span className="absolute top-2.5 right-3 inline-flex items-center gap-1 text-[10px] font-medium text-amber-200/85">
            <Lock className="w-3 h-3" aria-hidden="true" />
            <span>Act III</span>
          </span>
        )}
      </div>
    );
  }

  const bg = skin.bgPalette;
  const top = bg?.bgTop ?? '#0B1324';
  const bottom = bg?.bgBottom ?? '#172542';
  const stroke = bg?.platformStroke ?? '#60A5FA';
  const accent = bg?.accent ?? '#F59E0B';
  const platFill = bg?.platformFill ?? (bg?.isLightBg ? '#FFFFFF' : '#182438');
  const fx = bg?.premiumFx;

  return (
    <div
      className="relative h-24 w-full rounded-xl overflow-hidden flex items-end justify-center px-4 pb-3"
      style={{
        background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)`,
      }}
    >
      <svg
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full ${
          fx ? 'opacity-90' : bg?.isLightBg ? 'opacity-40' : 'opacity-25'
        }`}
        viewBox="0 0 220 96"
        preserveAspectRatio="none"
      >
        <g opacity={fx ? 0.22 : 1}>
          <line x1="0" y1="32" x2="220" y2="32" stroke={stroke} strokeWidth="0.7" />
          <line x1="0" y1="64" x2="220" y2="64" stroke={stroke} strokeWidth="0.7" />
          <line x1="55" y1="0" x2="55" y2="96" stroke={stroke} strokeWidth="0.7" />
          <line x1="165" y1="0" x2="165" y2="96" stroke={stroke} strokeWidth="0.7" />
        </g>

        {fx?.style === 'aurora' && (
          <g>
            <path
              d="M0,26 Q55,8 110,24 T220,18 L220,52 Q165,42 110,54 T0,48 Z"
              fill={fx.ambientColors[0]}
              fillOpacity="0.24"
            />
            <path
              d="M0,38 Q65,20 130,36 T220,30 L220,62 Q155,52 90,64 T0,58 Z"
              fill={fx.ambientColors[1]}
              fillOpacity="0.18"
            />
            <ellipse
              cx="110"
              cy="72"
              rx="42"
              ry="7"
              fill="none"
              stroke={fx.landingRingColor}
              strokeWidth="1.4"
              strokeOpacity="0.82"
            />
            <circle cx="88" cy="54" r="1.7" fill={fx.landingColors[0]} />
            <circle cx="112" cy="46" r="2.0" fill={fx.landingColors[1]} />
            <circle cx="134" cy="56" r="1.6" fill={fx.landingColors[2]} />
          </g>
        )}

        {fx?.style === 'celestial_orrery' && (
          <g>
            <circle
              cx="166"
              cy="32"
              r="24"
              fill="none"
              stroke={fx.ambientColors[0]}
              strokeWidth="1.1"
              strokeOpacity="0.55"
            />
            <circle
              cx="166"
              cy="32"
              r="16"
              fill="none"
              stroke={fx.ambientColors[1]}
              strokeWidth="1"
              strokeDasharray="3 3"
              strokeOpacity="0.65"
            />
            <circle cx="190" cy="32" r="2.3" fill={fx.ambientColors[0]} />
            <circle cx="150" cy="32" r="1.8" fill={fx.ambientColors[1]} />
            <ellipse
              cx="110"
              cy="72"
              rx="42"
              ry="7"
              fill="none"
              stroke={fx.landingRingColor}
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            <path
              d="M110,44 L112,50 L118,52 L112,54 L110,60 L108,54 L102,52 L108,50 Z"
              fill={fx.landingColors[0]}
              fillOpacity="0.92"
            />
          </g>
        )}

        {fx?.style === 'lotus_nebula' && (
          <g>
            <circle cx="172" cy="28" r="14" fill={fx.ambientColors[1]} fillOpacity="0.82" />
            <circle cx="167" cy="26" r="12.5" fill="#0F0618" />
            <ellipse
              cx="110"
              cy="72"
              rx="42"
              ry="7"
              fill="none"
              stroke={fx.landingRingColor}
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            <ellipse cx="86" cy="53" rx="3.4" ry="1.8" transform="rotate(-24 86 53)" fill={fx.landingColors[0]} />
            <ellipse cx="114" cy="46" rx="3.8" ry="2.0" transform="rotate(18 114 46)" fill={fx.landingColors[1]} />
            <ellipse cx="136" cy="55" rx="3.2" ry="1.7" transform="rotate(-12 136 55)" fill={fx.landingColors[2]} />
          </g>
        )}

        {fx?.style === 'prismatic_storm' && (
          <g>
            <polygon points="28,0 56,0 92,96 64,96" fill={fx.ambientColors[0]} fillOpacity="0.16" />
            <polygon points="88,0 116,0 152,96 124,96" fill={fx.ambientColors[1]} fillOpacity="0.15" />
            <polygon points="148,0 170,0 206,96 184,96" fill={fx.ambientColors[2]} fillOpacity="0.14" />
            <ellipse
              cx="110"
              cy="72"
              rx="42"
              ry="7"
              fill="none"
              stroke={fx.landingRingColor}
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            <polygon points="110,44 114,52 110,60 106,52" fill={fx.landingColors[0]} />
            <polygon points="90,50 93,56 90,62 87,56" fill={fx.landingColors[1]} />
            <polygon points="130,50 133,56 130,62 127,56" fill={fx.landingColors[2]} />
          </g>
        )}

        {fx?.style === 'winter_festival' && (
          <g>
            <path
              d="M0,12 Q55,26 110,14 T220,18"
              fill="none"
              stroke="rgba(186, 230, 253, 0.35)"
              strokeWidth="1"
            />
            <circle cx="38" cy="20" r="2.2" fill="#FDE047" />
            <circle cx="82" cy="18" r="2.1" fill="#FB7185" />
            <circle cx="126" cy="15" r="2.2" fill="#34D399" />
            <circle cx="172" cy="20" r="2.1" fill="#67E8F9" />
            <circle cx="204" cy="18" r="2.1" fill="#FDE047" />
            <g stroke="#E0F2FE" strokeWidth="1.2" strokeLinecap="round" opacity="0.9">
              <line x1="158" y1="31" x2="158" y2="43" />
              <line x1="152.8" y1="34" x2="163.2" y2="40" />
              <line x1="163.2" y1="34" x2="152.8" y2="40" />
            </g>
            <circle cx="58" cy="40" r="1.4" fill="#E0F2FE" opacity="0.82" />
            <circle cx="96" cy="34" r="1.1" fill="#E0F2FE" opacity="0.75" />
            <circle cx="188" cy="46" r="1.3" fill="#E0F2FE" opacity="0.8" />
            <ellipse
              cx="110"
              cy="72"
              rx="42"
              ry="7"
              fill="none"
              stroke={fx.landingRingColor}
              strokeWidth="1.4"
              strokeOpacity="0.86"
            />
            <circle cx="88" cy="54" r="1.8" fill={fx.landingColors[0]} />
            <circle cx="112" cy="46" r="2.0" fill={fx.landingColors[1]} />
            <circle cx="134" cy="55" r="1.8" fill={fx.landingColors[2]} />
          </g>
        )}
      </svg>

      {fx && (
        <span
          className="absolute top-2.5 left-3 font-mono text-[10px] tracking-wide"
          style={{ color: fx.landingRingColor }}
        >
          {fx.effectBadgeLabel}
        </span>
      )}

      <div
        aria-hidden="true"
        className="relative z-10 w-full h-3 rounded"
        style={{
          backgroundColor: platFill,
          border: `1.5px solid ${stroke}`,
          boxShadow: fx
            ? `0 0 18px ${fx.landingGlowRgba}`
            : `0 0 14px ${accent}33`,
        }}
      />
    </div>
  );
};

const PowerUpArtworkPreview: React.FC<{ powerUp: ShopPowerUpDef }> = ({
  powerUp,
}) => {
  const { t } = useTranslation();
  return (
    <div className="relative h-24 w-full rounded-xl bg-[#090E1A] overflow-hidden flex items-center justify-center">
      <div
        aria-hidden="true"
        className="absolute w-28 h-28 rounded-full blur-md opacity-75"
        style={{
          background: `radial-gradient(circle, ${powerUp.glowRgba} 0%, transparent 72%)`,
        }}
      />
      <span className="absolute top-2.5 left-3 font-mono tabular-nums text-[10px] text-slate-400">
        {t.shop.hotkeyLabel.toUpperCase()} [{powerUp.hotkey}]
      </span>
      <span className="absolute top-2.5 right-3 font-mono tabular-nums text-[10px] text-slate-300">
        {powerUp.durationSeconds > 0
          ? `${powerUp.durationSeconds}s`
          : t.shop.instantCast}
      </span>
      <svg
        width="46"
        height="46"
        viewBox="0 0 46 46"
        aria-hidden="true"
        className="relative z-10"
      >
        <circle
          cx="23"
          cy="23"
          r="16"
          fill={powerUp.glowRgba}
          stroke={powerUp.color}
          strokeWidth="2.2"
        />
        {powerUp.id === 'speed' && (
          <path
            d="M18 16 L28 23 L18 30"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {powerUp.id === 'invincible' && (
          <polygon
            points="23,14 31,18.5 31,27.5 23,32 15,27.5 15,18.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {powerUp.id === 'magnet' && (
          <path
            d="M17 17 V24 A6 6 0 0 0 29 24 V17"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        )}
        {powerUp.id === 'beacon' && (
          <path
            d="M23 14 V32 M14 23 H32 M17.5 17.5 L28.5 28.5 M17.5 28.5 L28.5 17.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        )}
        {powerUp.id === 'feather' && (
          <path
            d="M16 29 Q20 16 30 17 Q26 27 16 29 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {powerUp.id === 'shield' && (
          <path
            d="M23 14 L31 17.5 V23.5 C31 28.2 27.6 31.4 23 33 C18.4 31.4 15 28.2 15 23.5 V17.5 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {powerUp.id === 'time_dilation' && (
          <path
            d="M16 15 H30 L24.5 23 L30 31 H16 L21.5 23 Z"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        )}
        {powerUp.id === 'void_blink' && (
          <path
            d="M14 23 H24 M19 17 L25 23 L19 29 M26 16 L32 23 L26 30"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>
    </div>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  lumenBalance,
  ownedSkins,
  equippedDotSkin,
  equippedBgSkin,
  randomizeOnStart,
  act3Completed = false,
  powerUpInventory,
  equippedStartingPowerUp = null,
  canActivatePowerUpNow = false,
  onBuySkin,
  onEquipSkin,
  onRandomizeSkins,
  onToggleRandomizeOnStart,
  onBuyPowerUp,
  onEquipStartingPowerUp,
  onActivatePowerUpNow,
  onPreviewSkinChange,
  onClose,
}) => {
  const { t, languageInfo } = useTranslation();
  const [section, setSection] = useState<ShopSection>('skins');
  const [filter, setFilter] = useState<ShopFilter>('all');
  const [previewState, setPreviewState] = useState<{
    skinId: string;
    expiresAt: number;
  } | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const previewSkin = previewState
    ? getShopSkinById(previewState.skinId)
    : undefined;

  // Notify parent so live 2D/3D canvas behind the modal also reflects the temporary preview
  useEffect(() => {
    if (!onPreviewSkinChange) return;
    if (!previewSkin) {
      onPreviewSkinChange(null, null);
      return;
    }
    onPreviewSkinChange(
      previewSkin.category === 'dot' ? previewSkin.id : null,
      previewSkin.category === 'background' ? previewSkin.id : null,
    );
  }, [previewSkin, onPreviewSkinChange]);

  // Clear preview on unmount
  useEffect(() => {
    return () => {
      onPreviewSkinChange?.(null, null);
    };
  }, [onPreviewSkinChange]);

  // Brief timed preview countdown & auto-revert
  useEffect(() => {
    if (!previewState) return;
    setNowMs(Date.now());
    const interval = window.setInterval(() => {
      const t = Date.now();
      if (t >= previewState.expiresAt) {
        setPreviewState(null);
      } else {
        setNowMs(t);
      }
    }, 100);
    return () => window.clearInterval(interval);
  }, [previewState]);

  const handleTogglePreview = (skin: ShopSkinDef) => {
    soundEngine.unlock();
    soundEngine.playShopEquip();
    if (previewState?.skinId === skin.id) {
      setPreviewState(null);
      return;
    }
    const now = Date.now();
    setNowMs(now);
    setPreviewState({
      skinId: skin.id,
      expiresAt: now + PREVIEW_DURATION_MS,
    });
  };

  const ownedSet = new Set(ownedSkins);
  const effectiveDotId =
    previewSkin?.category === 'dot' ? previewSkin.id : equippedDotSkin;
  const effectiveBgId =
    previewSkin?.category === 'background' ? previewSkin.id : equippedBgSkin;
  const activeDot = getShopSkinById(effectiveDotId);
  const activeBg = getShopSkinById(effectiveBgId);

  const previewRemainingMs = previewState
    ? Math.max(0, previewState.expiresAt - nowMs)
    : 0;
  const previewRemainingSec = Math.ceil(previewRemainingMs / 1000);
  const previewProgressPct = previewState
    ? Math.max(
        0,
        Math.min(100, (previewRemainingMs / PREVIEW_DURATION_MS) * 100),
      )
    : 0;

  const visibleSkins =
    filter === 'all'
      ? SHOP_SKINS
      : filter === 'sovereign'
        ? SHOP_SKINS.filter((s) => Boolean(s.requiresAct3Complete))
        : filter === 'dot'
          ? SHOP_SKINS.filter(
              (s) => s.category === 'dot' && !s.requiresAct3Complete,
            )
          : SHOP_SKINS.filter((s) => s.category === 'background');

  const basicDotCount = SHOP_SKINS.filter(
    (s) => s.category === 'dot' && !s.requiresAct3Complete,
  ).length;
  const sovereignCount = SHOP_SKINS.filter(
    (s) => Boolean(s.requiresAct3Complete),
  ).length;
  const bgCount = SHOP_SKINS.filter((s) => s.category === 'background').length;
  const standardBgCount = SHOP_SKINS.filter(
    (s) => s.category === 'background' && s.priceLumens < PREMIUM_BG_SKIN_PRICE_LUMENS,
  ).length;
  const exquisiteBgCount = SHOP_SKINS.filter(
    (s) => s.category === 'background' && s.priceLumens >= PREMIUM_BG_SKIN_PRICE_LUMENS,
  ).length;
  const totalPowerUpCharges = getTotalPowerUpCharges(powerUpInventory);
  const armedPowerUpDef = getShopPowerUpById(equippedStartingPowerUp);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/70 p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skin-shop-title"
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#0D1321]/95 border border-white/15 p-4 sm:p-6 shadow-2xl my-auto text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/85 font-medium">
              {t.shop.atelierExchange}
            </p>
            <h2
              id="skin-shop-title"
              className="font-display text-2xl font-semibold text-white mt-0.5"
            >
              {t.shop.lumensShop}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">
                {t.shop.availableCurrency}
              </div>
              <div className="font-mono tabular-nums text-base font-semibold text-amber-300">
                {lumenBalance.toLocaleString(languageInfo.bcp47)} {t.common.lumens}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setPreviewState(null);
                onClose();
              }}
              className="px-4 py-2 rounded-lg border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        </div>

        {/* Primary Shop Switcher: Skins vs Power-Ups */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Shop sections"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={section === 'skins'}
              onClick={() => setSection('skins')}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'skins'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.shop.skinsTab} ({SHOP_SKINS.length})
              </span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'powerups'}
              onClick={() => {
                setPreviewState(null);
                setSection('powerups');
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                section === 'powerups'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {t.shop.powerUpsTab} ({SHOP_POWERUPS.length})
              </span>
              {totalPowerUpCharges > 0 && (
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    section === 'powerups' ? 'text-slate-900' : 'text-amber-300'
                  }`}
                >
                  · {totalPowerUpCharges}
                </span>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-400">
            {section === 'skins'
              ? `${basicDotCount + standardBgCount} (${SKIN_PRICE_LUMENS.toLocaleString(languageInfo.bcp47)}) · ${exquisiteBgCount} (${PREMIUM_BG_SKIN_PRICE_LUMENS.toLocaleString(languageInfo.bcp47)}) · ${sovereignCount} ${t.shop.sovereign} (${SOVEREIGN_SKIN_PRICE_LUMENS.toLocaleString(languageInfo.bcp47)}–${MAX_SOVEREIGN_SKIN_PRICE_LUMENS.toLocaleString(languageInfo.bcp47)})`
              : `${SHOP_POWERUPS.length} ${t.shop.charges} · 1–8`}
          </p>
        </div>

        {section === 'skins' ? (
          <>
            {/* Live Animated Preview Stage */}
            <div className="mt-4 py-4 border-y border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                <LivePreviewCanvas dotSkin={activeDot} bgSkin={activeBg} />

            <div className="text-xs space-y-1.5 text-center sm:text-left min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="font-semibold text-white">
                  {previewSkin
                    ? `${t.shop.previewing} · ${previewSkin.name}`
                    : t.shop.activeAppearance}
                </span>
                {previewSkin && (
                  <span className="font-mono tabular-nums text-sky-300">
                    {previewRemainingSec}s
                  </span>
                )}
              </div>

              <div className="text-slate-300 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span>
                  Dot: {activeDot ? activeDot.name : t.shop.chapterDefault}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.shop.background}: {activeBg ? activeBg.name : t.shop.chapterDefault}
                </span>
              </div>

              {previewSkin && (
                <div className="w-48 mx-auto sm:mx-0 h-1 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full bg-sky-400 transition-[width] duration-100"
                    style={{ width: `${previewProgressPct}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col items-center sm:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
              <button
                type="button"
                disabled={ownedSkins.length === 0}
                onClick={() => {
                  setPreviewState(null);
                  onRandomizeSkins();
                }}
                title={
                  ownedSkins.length === 0
                    ? t.shop.randomize
                    : t.shop.randomize
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  ownedSkins.length > 0
                    ? 'border-amber-400/45 text-amber-200 hover:bg-amber-500/15 cursor-pointer'
                    : 'border-white/10 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.shop.randomize}</span>
              </button>

              {previewSkin && (
                <button
                  type="button"
                  onClick={() => setPreviewState(null)}
                  className="px-3 py-1.5 rounded-lg border border-sky-400/45 text-xs font-medium text-sky-200 hover:bg-sky-400/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.shop.endPreview}
                </button>
              )}
              {equippedDotSkin && !previewSkin && (
                <button
                  type="button"
                  onClick={() => onEquipSkin('dot', null)}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.shop.resetDot}
                </button>
              )}
              {equippedBgSkin && !previewSkin && (
                <button
                  type="button"
                  onClick={() => onEquipSkin('background', null)}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.shop.resetBackground}
                </button>
              )}
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={randomizeOnStart}
              onClick={() => onToggleRandomizeOnStart(!randomizeOnStart)}
              className="inline-flex items-center gap-2.5 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.shop.randomizeOnStart}</span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors ${
                  randomizeOnStart
                    ? 'bg-amber-500 border-amber-400'
                    : 'bg-white/10 border-white/20'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                    randomizeOnStart
                      ? 'translate-x-4 bg-slate-950'
                      : 'translate-x-0.5 bg-slate-300'
                  }`}
                />
              </span>
              <span
                className={`font-mono tabular-nums text-[11px] font-semibold ${
                  randomizeOnStart ? 'text-amber-300' : 'text-slate-400'
                }`}
              >
                {randomizeOnStart ? t.common.on : t.common.off}
              </span>
            </button>
          </div>
        </div>

        {/* Category Filter Segmented Control */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter skins by category"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/5 border border-white/10"
          >
            {(
              [
                { id: 'all', label: `${t.shop.allSkins} (${SHOP_SKINS.length})` },
                { id: 'dot', label: `${t.shop.basicDot} (${basicDotCount})` },
                { id: 'sovereign', label: `${t.shop.sovereign} (${sovereignCount})` },
                { id: 'background', label: `${t.shop.background} (${bgCount})` },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400">
            {act3Completed ? t.shop.act3UnlockedMsg : t.shop.act3LockedMsg}
          </p>
        </div>

        {/* Skins Grid */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
          {visibleSkins.map((skin) => {
            const owned = ownedSet.has(skin.id);
            const unlockedForSale = isSkinUnlockedForSale(skin, act3Completed);
            const equipped =
              skin.category === 'dot'
                ? equippedDotSkin === skin.id
                : equippedBgSkin === skin.id;
            const isPreviewing = previewState?.skinId === skin.id;
            const canAfford = lumenBalance >= skin.priceLumens;
            const deficit = Math.max(0, skin.priceLumens - lumenBalance);

            return (
              <div
                key={skin.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                  isPreviewing
                    ? 'bg-sky-500/10 border-sky-400/60'
                    : equipped
                      ? 'bg-amber-500/10 border-amber-400/50'
                      : owned
                        ? 'bg-white/[0.04] border-white/15'
                        : !unlockedForSale
                          ? 'bg-white/[0.015] border-white/10'
                          : 'bg-white/[0.02] border-white/10'
                }`}
              >
                <div className="space-y-2.5">
                  <SkinArtworkPreview
                    skin={skin}
                    locked={!owned && !unlockedForSale}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">
                        {skin.name}
                      </h3>
                      <span className="font-mono tabular-nums text-xs text-amber-300 shrink-0">
                        {owned
                          ? t.shop.owned
                          : !unlockedForSale
                            ? t.common.locked
                            : `${skin.priceLumens.toLocaleString(languageInfo.bcp47)} ${t.common.lumens}`}
                      </span>
                    </div>

                    <div className="mt-0.5 text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span>
                        {skin.category === 'dot'
                          ? t.shop.dotSkin
                          : t.shop.bgSkin}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          skin.category === 'background' && skin.priceLumens >= 4000
                            ? 'text-cyan-300 font-medium'
                            : skin.priceLumens >= 4000
                              ? 'text-fuchsia-300 font-medium'
                              : undefined
                        }
                      >
                        {skin.tierLabel ?? 'Basic Tier'}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-300 leading-snug">
                      {skin.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={isPreviewing}
                    onClick={() => handleTogglePreview(skin)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isPreviewing
                        ? 'bg-sky-400/20 border-sky-400/60 text-sky-200 hover:bg-sky-400/30'
                        : 'border-white/15 text-slate-200 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {isPreviewing
                      ? `${t.shop.previewing} (${previewRemainingSec}s)`
                      : t.shop.preview}
                  </button>

                  {owned ? (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewState(null);
                        onEquipSkin(skin.category, equipped ? null : skin.id);
                      }}
                      className={`flex-1 py-2 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        equipped
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                          : 'bg-white/10 hover:bg-white/20 text-white border border-white/15'
                      }`}
                    >
                      {equipped ? t.shop.equippedUnequip : t.shop.equipSkin}
                    </button>
                  ) : !unlockedForSale ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 py-2 px-4 rounded-lg text-xs font-semibold bg-white/5 text-slate-400 border border-white/10 cursor-not-allowed whitespace-nowrap inline-flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.shop.completeAct3}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => {
                        setPreviewState(null);
                        onBuySkin(skin.id);
                      }}
                      className={`flex-1 py-2 px-4 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        canAfford
                          ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                          : 'bg-white/5 text-slate-400 border border-white/10 cursor-not-allowed'
                      }`}
                    >
                      {canAfford
                        ? `${t.shop.buy} · ${skin.priceLumens.toLocaleString(languageInfo.bcp47)} ${t.common.lumens}`
                        : `${t.shop.needMorePrefix} ${deficit.toLocaleString(languageInfo.bcp47)} ${t.shop.needMoreSuffix}`.trim()}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer guidance */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            +100 {t.common.lumens}
          </span>
          <span className="font-mono tabular-nums text-slate-300">
            {t.shop.owned} {ownedSkins.length}/{SHOP_SKINS.length}
          </span>
        </div>
          </>
        ) : (
          <>
            {/* Power-Up Satchel & Starting Loadout Summary */}
            <div className="mt-4 py-4 border-y border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs space-y-1">
                <div className="font-semibold text-white">
                  {t.shop.powerUpSatchel} ·{' '}
                  <span className="font-mono tabular-nums text-amber-300">
                    {totalPowerUpCharges}{' '}
                    {totalPowerUpCharges === 1 ? t.shop.charge : t.shop.charges}
                  </span>
                </div>
                <div className="text-slate-300">
                  {t.shop.armedOnStart}:{' '}
                  <span
                    className="font-medium"
                    style={{ color: armedPowerUpDef?.color ?? '#CBD5E1' }}
                  >
                    {armedPowerUpDef
                      ? (t.hud.powerUps[armedPowerUpDef.id]?.name ?? armedPowerUpDef.name)
                      : t.shop.none}
                  </span>
                </div>
              </div>

              {equippedStartingPowerUp && onEquipStartingPowerUp && (
                <button
                  type="button"
                  onClick={() => onEquipStartingPowerUp(null)}
                  className="px-3 py-1.5 rounded-lg border border-white/15 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.shop.clearStartingLoadout}
                </button>
              )}
            </div>

            {/* Power-Ups Grid */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[420px] overflow-y-auto pr-1">
              {SHOP_POWERUPS.map((pu) => {
                const charges = getPowerUpInventoryCount(
                  powerUpInventory,
                  pu.id,
                );
                const isArmed = equippedStartingPowerUp === pu.id;
                const canAfford = lumenBalance >= pu.priceLumens;
                const deficit = Math.max(0, pu.priceLumens - lumenBalance);
                const localizedName = t.hud.powerUps[pu.id]?.name ?? pu.name;

                return (
                  <div
                    key={pu.id}
                    className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${
                      isArmed
                        ? 'bg-amber-500/10 border-amber-400/50'
                        : charges > 0
                          ? 'bg-white/[0.04] border-white/15'
                          : 'bg-white/[0.02] border-white/10'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <PowerUpArtworkPreview powerUp={pu} />

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-white truncate">
                            {localizedName}
                          </h3>
                          <span className="font-mono tabular-nums text-xs text-amber-300 shrink-0">
                            {charges > 0
                              ? `${t.shop.charges}: ${charges}`
                              : `${pu.priceLumens.toLocaleString(languageInfo.bcp47)} ${t.common.lumens}`}
                          </span>
                        </div>

                        <div className="mt-0.5 text-[11px] text-slate-400 flex items-center gap-1.5">
                          <span>
                            {pu.durationSeconds > 0
                              ? `${t.shop.durationLabel} ${pu.durationSeconds}s`
                              : t.shop.instantCast}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {t.shop.hotkeyLabel} [{pu.hotkey}]
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {pu.priceLumens.toLocaleString(languageInfo.bcp47)} {t.common.lumens}
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-slate-300 leading-snug">
                          {pu.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyPowerUp?.(pu.id)}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                            : 'bg-white/5 text-slate-400 border border-white/10 cursor-not-allowed'
                        }`}
                      >
                        {canAfford
                          ? `${t.shop.buy} +1 · ${pu.priceLumens.toLocaleString(languageInfo.bcp47)} ${t.common.lumens}`
                          : `${t.shop.needMorePrefix} ${deficit.toLocaleString(languageInfo.bcp47)} ${t.shop.needMoreSuffix}`.trim()}
                      </button>

                      {charges > 0 && onEquipStartingPowerUp && (
                        <button
                          type="button"
                          onClick={() =>
                            onEquipStartingPowerUp(isArmed ? null : pu.id)
                          }
                          className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isArmed
                              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/30'
                              : 'border-white/15 text-slate-200 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          {isArmed ? t.shop.armed : t.shop.armStart}
                        </button>
                      )}

                      {charges > 0 && canActivatePowerUpNow && onActivatePowerUpNow && (
                        <button
                          type="button"
                          onClick={() => {
                            onActivatePowerUpNow(pu.id);
                            onClose();
                          }}
                          className="px-3 py-2 rounded-lg text-xs font-semibold bg-sky-400/20 border border-sky-400/50 text-sky-200 hover:bg-sky-400/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.shop.useNow}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer guidance */}
            <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>{t.shop.powerUpSatchel} · 1–8</span>
              <span className="font-mono tabular-nums text-slate-300">
                {t.shop.satchel} {totalPowerUpCharges}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
