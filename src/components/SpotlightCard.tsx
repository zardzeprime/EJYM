import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  accent?: 'silver' | 'crimson';
  onClick?: () => void;
}

/**
 * Superfície elevada em Grafite Fosco (#111115) com borda 1px aço escovado
 * e efeito spotlight prata/carmesim responsivo ao toque e ponteiro.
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
      el.style.setProperty('--mx', `${(clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--my', `${(clientY - rect.top).toFixed(1)}px`);
      el.style.setProperty('--spot-opacity', '1');
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) =>
    updateSpot(event.clientX, event.clientY);
  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) =>
    updateSpot(event.clientX, event.clientY);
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
      className={`group relative overflow-hidden rounded-2xl border bg-[#111115]/90 backdrop-blur-md transition-[border-color,box-shadow,transform] duration-200 ${
        isCrimson
          ? 'border-[#DC2626]/28 shadow-[0_14px_38px_rgba(0,0,0,0.52),0_0_24px_rgba(153,27,27,0.12)] hover:border-[#DC2626]/42'
          : 'border-white/[0.06] shadow-[0_10px_28px_rgba(0,0,0,0.42)] hover:border-white/[0.11]'
      } ${onClick ? 'cursor-pointer active:scale-[0.985]' : ''} ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 h-px ${
          isCrimson ? 'crimson-hairline opacity-90' : 'silver-hairline opacity-55'
        }`}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: 'var(--spot-opacity)',
          background:
            'radial-gradient(280px circle at var(--mx) var(--my), rgba(250, 250, 250, 0.08), rgba(220, 38, 38, 0.14) 45%, transparent 75%)',
        }}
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
