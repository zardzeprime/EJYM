import type { ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'silver' | 'crimson';
  onClick?: () => void;
}

/**
 * Superfície mobile-native em Grafite Fosco (#141417) com borda sutil 1px,
 * hairline metálico/carmesim e resposta tátil imediata (sem tracking de mouse).
 */
export function SpotlightCard({
  children,
  className = '',
  accent = 'silver',
  onClick,
}: SpotlightCardProps) {
  const isCrimson = accent === 'crimson';

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl border bg-[#141417]/95 transition-all duration-200 ease-out ${
        isCrimson
          ? 'border-[#DC2626]/30 shadow-[0_14px_34px_rgba(0,0,0,0.52),0_0_22px_rgba(153,27,27,0.12)]'
          : 'border-white/[0.07] shadow-[0_10px_26px_rgba(0,0,0,0.42)]'
      } ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px ${
          isCrimson ? 'crimson-hairline opacity-90' : 'silver-hairline opacity-55'
        }`}
      />

      {isCrimson && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full opacity-35 blur-2xl"
          style={{
            background:
              'radial-gradient(circle, rgba(220, 38, 38, 0.42) 0%, transparent 72%)',
          }}
        />
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}
