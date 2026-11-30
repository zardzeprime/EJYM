import { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * Emblema vetorial do Eclipse fechado da EJ Consultoria:
 * Anel contínuo em prata escovado com duas pontas opostas assimétricas
 * no sistema de coordenadas 140x140 (centro 70, 70).
 */
export const ECLIPSE_COMPLETE_RING_PATH =
  'M 112.3 57.9 A 44 44 0 0 1 49.3 108.8 C 40.5 103.8 32.8 103.6 26.0 107.0 C 32.5 98.8 31.6 90.6 27.7 82.1 A 44 44 0 0 1 90.7 31.2 C 99.5 36.2 107.2 36.4 114.0 33.0 C 107.5 41.2 108.4 49.4 112.3 57.9 Z M 70 36.5 A 33.5 33.5 0 1 0 70 103.5 A 33.5 33.5 0 1 0 70 36.5 Z';

export const EJ_LETTER_E_PATH =
  'M 45.8 53.5 H 68.2 V 59.8 H 53.2 V 66.6 H 66.5 V 72.7 H 53.2 V 80.2 H 68.8 V 86.5 H 45.8 Z';

export const EJ_LETTER_J_PATH =
  'M 74.0 53.5 H 92.8 V 73.2 C 92.8 82.5 87.2 87.4 78.8 87.4 C 74.5 87.4 70.9 85.7 68.8 82.9 L 73.5 77.9 C 74.9 79.6 76.6 80.7 79.0 80.7 C 83.2 80.7 85.4 78.2 85.4 73.2 V 59.8 H 74.0 Z';

export interface RadialTick {
  angle: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  tier: 'major' | 'medium' | 'minor';
}

/**
 * 72 raios geométricos solares da coroa da Temperança em 360° ao redor do anel.
 */
export const ECLIPSE_RADIAL_TICKS: RadialTick[] = Array.from(
  { length: 72 },
  (_, index) => {
    const angle = index * 5;
    const rad = ((angle - 90) * Math.PI) / 180;
    const tier: RadialTick['tier'] =
      index % 6 === 0 ? 'major' : index % 3 === 0 ? 'medium' : 'minor';
    const rStart = 48.2;
    const rEnd = tier === 'major' ? 63.8 : tier === 'medium' ? 57.4 : 52.8;

    return {
      angle,
      x1: Number((70 + Math.cos(rad) * rStart).toFixed(2)),
      y1: Number((70 + Math.sin(rad) * rStart).toFixed(2)),
      x2: Number((70 + Math.cos(rad) * rEnd).toFixed(2)),
      y2: Number((70 + Math.sin(rad) * rEnd).toFixed(2)),
      tier,
    };
  }
);

interface LogoEJProps {
  variant?: 'header' | 'emblem' | 'splash';
  animated?: boolean;
  className?: string;
}

export function LogoEJ({
  variant = 'header',
  animated = true,
  className = '',
}: LogoEJProps) {
  const uid = useId().replace(/:/g, '');

  const silverRingId = `ej-ring-${uid}`;
  const silverTextId = `ej-text-${uid}`;
  const crimsonAuraId = `ej-aura-${uid}`;
  const crimsonBezelId = `ej-bezel-${uid}`;
  const sheenClipId = `ej-clip-${uid}`;
  const sheenGradId = `ej-sheen-${uid}`;
  const shadowId = `ej-shadow-${uid}`;

  const renderSvg = (
    sizeClass: string,
    detailedTicks: boolean,
    withSheen: boolean,
    spinCorona: boolean
  ) => {
    const ticks = detailedTicks
      ? ECLIPSE_RADIAL_TICKS
      : ECLIPSE_RADIAL_TICKS.filter((t) => t.tier !== 'minor');

    return (
      <svg
        viewBox="0 0 140 140"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={sizeClass}
        aria-label="Emblema EJ Consultoria"
        role="img"
      >
        <defs>
          <linearGradient
            id={silverRingId}
            x1="22"
            y1="20"
            x2="118"
            y2="118"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="18%" stopColor="#E5E7EB" />
            <stop offset="44%" stopColor="#8A919E" />
            <stop offset="68%" stopColor="#F9FAFB" />
            <stop offset="86%" stopColor="#B6BDC8" />
            <stop offset="100%" stopColor="#E5E7EB" />
          </linearGradient>

          <linearGradient
            id={silverTextId}
            x1="44"
            y1="52"
            x2="96"
            y2="88"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="32%" stopColor="#E5E7EB" />
            <stop offset="62%" stopColor="#8E96A3" />
            <stop offset="100%" stopColor="#F8FAFC" />
          </linearGradient>

          <radialGradient id={crimsonAuraId} cx="50%" cy="50%" r="50%">
            <stop offset="56%" stopColor="#7F1D1D" stopOpacity="0.06" />
            <stop offset="72%" stopColor="#B91C1C" stopOpacity="0.4" />
            <stop offset="85%" stopColor="#991B1B" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#991B1B" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id={crimsonBezelId}
            x1="22"
            y1="22"
            x2="118"
            y2="118"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#EF4444" stopOpacity="0.9" />
            <stop offset="38%" stopColor="#991B1B" stopOpacity="0.72" />
            <stop offset="70%" stopColor="#DC2626" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#7F1D1D" stopOpacity="0.68" />
          </linearGradient>

          <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="46%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.88" />
            <stop offset="54%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          <filter id={shadowId} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2"
              floodColor="#000000"
              floodOpacity="0.85"
            />
          </filter>

          <clipPath id={sheenClipId} clipRule="evenodd">
            <path d={ECLIPSE_COMPLETE_RING_PATH} clipRule="evenodd" />
            <path d={EJ_LETTER_E_PATH} />
            <path d={EJ_LETTER_J_PATH} />
          </clipPath>
        </defs>

        {/* Aura luminosa carmesim discreta sob a coroa */}
        <circle
          cx="70"
          cy="70"
          r="64"
          fill={`url(#${crimsonAuraId})`}
          className={animated ? 'animate-eclipse-halo' : undefined}
        />

        {/* Coroa solar geométrica da Temperança + bezel carmesim */}
        <g
          className={
            animated
              ? spinCorona
                ? 'animate-solar-corona'
                : 'animate-dial-breathe'
              : undefined
          }
        >
          <circle
            cx="70"
            cy="70"
            r="47.6"
            stroke={`url(#${crimsonBezelId})`}
            strokeWidth={detailedTicks ? '1.35' : '1.85'}
          />

          {ticks.map((tick) => (
            <line
              key={tick.angle}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={
                tick.tier === 'major'
                  ? 'rgba(229, 231, 235, 0.72)'
                  : tick.tier === 'medium'
                    ? 'rgba(220, 38, 38, 0.65)'
                    : 'rgba(185, 28, 28, 0.38)'
              }
              strokeWidth={
                tick.tier === 'major'
                  ? detailedTicks
                    ? 0.9
                    : 1.25
                  : tick.tier === 'medium'
                    ? detailedTicks
                      ? 0.68
                      : 0.95
                    : 0.46
              }
              strokeLinecap="round"
            />
          ))}
        </g>

        {/* Anel fechado em prata escovado + pontas assimétricas + monograma EJ */}
        <g filter={`url(#${shadowId})`}>
          <path
            d={ECLIPSE_COMPLETE_RING_PATH}
            fill={`url(#${silverRingId})`}
            fillRule="evenodd"
            stroke="rgba(255,255,255,0.48)"
            strokeWidth="0.6"
          />
          <path
            d={EJ_LETTER_E_PATH}
            fill={`url(#${silverTextId})`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.45"
          />
          <path
            d={EJ_LETTER_J_PATH}
            fill={`url(#${silverTextId})`}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.45"
          />
        </g>

        {/* Varredura especular metálica periódica */}
        {withSheen && animated && (
          <g clipPath={`url(#${sheenClipId})`}>
            <motion.rect
              x="-140"
              y="-140"
              width="420"
              height="420"
              fill={`url(#${sheenGradId})`}
              initial={{ x: -150, y: -150 }}
              animate={{ x: [-150, 150, 150], y: [-150, 150, 150] }}
              transition={{
                duration: 5.2,
                times: [0, 0.36, 1],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          </g>
        )}
      </svg>
    );
  };

  if (variant === 'emblem') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center ${className}`}
      >
        {renderSvg('h-11 w-11', false, false, true)}
      </span>
    );
  }

  if (variant === 'splash') {
    return (
      <div
        className={`relative flex flex-col items-center justify-center select-none ${className}`}
      >
        {renderSvg(
          'h-44 w-44 drop-shadow-[0_14px_34px_rgba(0,0,0,0.9)]',
          true,
          true,
          true
        )}
        <span className="silver-text mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.28em] pl-[0.28em]">
          EJYM
        </span>
        <span className="mt-1 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.26em] text-[#9CA3AF]">
          by EJ CONSULTORIA
        </span>
      </div>
    );
  }

  // variant === 'header' (compacto mobile-first: EJYM by EJ Consultoria)
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap select-none ${className}`}
    >
      {renderSvg('h-9 w-9 shrink-0', false, true, true)}
      <span className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5">
          <span className="silver-text font-[family-name:var(--font-display)] text-[15px] font-extrabold tracking-[0.2em]">
            EJYM
          </span>
          <span className="rounded border border-[#DC2626]/50 bg-[#991B1B]/25 px-1 py-0.5 font-[family-name:var(--font-mono)] text-[8px] font-semibold uppercase tracking-wider text-[#FAFAFA]">
            V2
          </span>
        </span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="h-px w-4 bg-gradient-to-r from-[#DC2626] to-transparent" />
          <span className="font-[family-name:var(--font-mono)] text-[8.5px] uppercase tracking-[0.16em] text-[#9CA3AF]">
            by EJ Consultoria
          </span>
        </span>
      </span>
    </span>
  );
}
