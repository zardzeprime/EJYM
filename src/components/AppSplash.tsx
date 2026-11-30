import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogoEJ } from './LogoEJ.tsx';

interface AppSplashProps {
  onComplete?: () => void;
}

const SPLASH_SESSION_KEY = 'ejym_v6_splash_shown';

export function AppSplash({ onComplete }: AppSplashProps) {
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    try {
      if (window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1') {
        return false;
      }
      window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    } catch {
      // Ignore sessionStorage restrictions
    }
    return true;
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return;
    }

    const durationMs = 1550;
    const start = performance.now();
    let rafId = 0;
    let dismissId = 0;

    const tick = (now: number) => {
      const ratio = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - ratio, 2.5);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        dismissId = window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, 260);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(dismissId);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] } }}
          onClick={() => {
            setVisible(false);
            onComplete?.();
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0C] px-6 select-none"
          style={{
            paddingTop: 'var(--sat)',
            paddingBottom: 'var(--sab)',
          }}
        >
          {/* Ambient crimson bloom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(55% 42% at 50% 46%, rgba(153, 27, 27, 0.16) 0%, transparent 72%)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <LogoEJ variant="splash" animated />

            <div className="mt-6 w-44">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#26262E]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FFFFFF] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-[#9CA3AF]">
                <span>
                  {progress < 45
                    ? 'PERFORMANCE'
                    : progress < 85
                      ? 'MENTE & CORPO'
                      : 'PRONTO'}
                </span>
                <span className="tabular-nums text-[#D1D5DB]">
                  {String(progress).padStart(3, '0')}%
                </span>
              </div>
            </div>
          </motion.div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setVisible(false);
              onComplete?.();
            }}
            className="absolute right-5 bottom-8 min-h-[44px] px-3 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.2em] uppercase text-[#9CA3AF]/75 active:text-white"
            style={{ bottom: 'calc(var(--sab) + 1.5rem)' }}
          >
            Pular
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
