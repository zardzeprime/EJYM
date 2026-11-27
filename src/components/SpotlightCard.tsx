import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'silver' | 'crimson';
  onClick?: () => void;
}

/**
 * Superfície arquitetônica em Grafite Escuro (#121216) com glassmorphism,
 * borda metálica (#26262E) e efeito spotlight prata/carmesim responsivo ao toque e ponteiro.
 */
export function SpotlightCard({
  children,
  className = '',
  accent = 'silver',
  onClick,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const updateSpot = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      el.style.setProperty('--mx', `${x.toFixed(1)}px`);
      el.style.setProperty('--my', `${y.toFixed(1)}px`);
      el.style.setProperty('--spot-opacity', '1');
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    updateSpot(event.clientX, event.clientY);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    updateSpot(event.clientX, event.clientY);
  };

  const handlePointerLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    el.style.setProperty('--spot-opacity', '0');
  };

  const isCrimson = accent === 'crimson';

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      style={
        {
          '--mx': '50%',
          '--my': '0px',
          '--spot-opacity': '0',
        } as React.CSSProperties
      }
      className={`group relative overflow-hidden rounded-2xl border bg-[#121216]/90 backdrop-blur-md transition-[border-color,box-shadow,transform] duration-200 ${
        isCrimson
          ? 'border-[#991B1B]/45 shadow-[0_14px_38px_rgba(0,0,0,0.55),0_0_24px_rgba(153,27,27,0.12)]'
          : 'border-[#26262E] shadow-[0_14px_34px_rgba(0,0,0,0.48)]'
      } ${onClick ? 'cursor-pointer active:scale-[0.985]' : ''} ${className}`}
    >
      {/* Top hairline */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px ${
          isCrimson ? 'crimson-hairline opacity-90' : 'silver-hairline opacity-60'
        }`}
      />

      {/* Precision L-corner ticks */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-0 left-0 h-2.5 w-2.5 border-t border-l transition-colors duration-200 ${
          isCrimson
            ? 'border-[#DC2626]/75'
            : 'border-white/25 group-hover:border-[#DC2626]/70'
        }`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-2.5 w-2.5 border-r border-b border-white/15"
      />

      {/* Pointer/touch spotlight sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background:
            'radial-gradient(280px circle at var(--mx) var(--my), rgba(209, 213, 219, 0.10), rgba(153, 27, 27, 0.14) 45%, transparent 75%)',
        }}
      />

      {/* Ambient resting spotlight for crimson accent cards */}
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
