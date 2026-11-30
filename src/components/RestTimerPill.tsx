import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronUp,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import type { RestTimerState } from '../types/app.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { ACCORDION_TRANSITION, SPRING_PROGRESS, SPRING_SHEET } from '../lib/motion.ts';

interface RestTimerPillProps {
  timer: RestTimerState;
  onToggleRun: () => void;
  onAdjust: (deltaSeconds: number) => void;
  onSetPreset: (seconds: number) => void;
  onReset: () => void;
  onClose: () => void;
}

function formatSeconds(total: number): string {
  const safe = Math.max(0, Math.floor(total));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function RestTimerPill({
  timer,
  onToggleRun,
  onAdjust,
  onSetPreset,
  onReset,
  onClose,
}: RestTimerPillProps) {
  const [expanded, setExpanded] = useState(false);

  const progress =
    timer.totalSeconds > 0
      ? Math.max(0, Math.min(1, timer.remainingSeconds / timer.totalSeconds))
      : 0;
  const isFinished = timer.remainingSeconds === 0 && !timer.isRunning;

  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progress);

  return (
    <AnimatePresence>
      {timer.isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={SPRING_SHEET}
          className="fixed inset-x-0 z-40 mx-auto w-full max-w-[460px] px-4"
          style={{
            bottom: 'calc(max(env(safe-area-inset-bottom, 0px), 0.5rem) + 4.5rem)',
          }}
        >
          <div
            className={`glass-surface overflow-hidden rounded-2xl shadow-[0_16px_42px_rgba(0,0,0,0.78)] transition-colors ${
              isFinished
                ? 'border-[#DC2626]/70 shadow-[0_0_24px_rgba(220,38,38,0.28)]'
                : 'border-white/[0.08]'
            }`}
          >
            <div className="flex items-center justify-between gap-2.5 px-4 py-3">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                {/* Anel Circular Animado do Descanso */}
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                  <svg className="h-10 w-10 -rotate-90" viewBox="0 0 38 38" aria-hidden="true">
                    <circle
                      cx="19"
                      cy="19"
                      r={ringRadius}
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="2.5"
                    />
                    <motion.circle
                      cx="19"
                      cy="19"
                      r={ringRadius}
                      fill="none"
                      stroke={isFinished ? '#FAFAFA' : '#DC2626'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      initial={{ strokeDashoffset: ringCircumference }}
                      animate={{ strokeDashoffset: ringOffset }}
                      transition={SPRING_PROGRESS}
                    />
                  </svg>
                  <Timer
                    className={`absolute h-4 w-4 ${
                      isFinished ? 'text-white' : 'text-[#FAFAFA]'
                    }`}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="font-numeric text-lg font-semibold tracking-tight text-[#FAFAFA]">
                      {formatSeconds(timer.remainingSeconds)}
                    </span>
                    <span className="truncate text-xs font-medium text-[#A1A1AA]">
                      {isFinished ? 'Descanso concluído' : timer.label}
                    </span>
                  </div>
                </div>

                {expanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
                ) : (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
                )}
              </button>

              <div className="flex shrink-0 items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    triggerHaptic(10);
                    onAdjust(15);
                  }}
                  className="font-numeric flex h-10 items-center gap-0.5 rounded-xl border border-white/[0.07] bg-[#09090B]/90 px-3 text-xs font-medium text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.95]"
                  aria-label="Adicionar 15 segundos"
                >
                  <Plus className="h-3 w-3" />
                  15s
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    triggerHaptic(12);
                    onToggleRun();
                  }}
                  aria-label={timer.isRunning ? 'Pausar descanso' : 'Retomar descanso'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/30 text-white transition-all duration-200 ease-out active:scale-[0.95]"
                >
                  {timer.isRunning ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[0.5px]" />
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    triggerHaptic(8);
                    onClose();
                  }}
                  aria-label="Fechar cronômetro"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-[#09090B]/90 text-[#A1A1AA] transition-all duration-200 ease-out active:scale-[0.95] active:text-white"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={ACCORDION_TRANSITION}
                  className="overflow-hidden border-t border-white/[0.06] bg-[#09090B]/70 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {[45, 60, 90, 120].map((sec) => {
                        const selected = timer.totalSeconds === sec;
                        return (
                          <motion.button
                            key={sec}
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              triggerHaptic(10);
                              onSetPreset(sec);
                            }}
                            className={`font-numeric rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                              selected
                                ? 'border-[#DC2626]/65 bg-[#991B1B]/25 text-white'
                                : 'border-white/[0.06] bg-[#111115] text-[#A1A1AA] hover:text-white'
                            }`}
                          >
                            {sec}s
                          </motion.button>
                        );
                      })}
                    </div>

                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        triggerHaptic(10);
                        onReset();
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-white/[0.06] bg-[#111115] px-2.5 py-1.5 text-[11px] font-medium text-[#FAFAFA]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Zerar
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
