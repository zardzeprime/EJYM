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
      ? Math.max(0, Math.min(100, (timer.remainingSeconds / timer.totalSeconds) * 100))
      : 0;
  const isFinished = timer.remainingSeconds === 0 && !timer.isRunning;

  return (
    <AnimatePresence>
      {timer.isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.96 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-x-0 z-40 mx-auto w-full max-w-md px-3"
          style={{
            bottom: 'calc(max(var(--sab), 0.35rem) + 4.55rem)',
          }}
        >
          <div
            className={`glass-surface overflow-hidden rounded-2xl shadow-[0_14px_38px_rgba(0,0,0,0.75)] transition-colors ${
              isFinished
                ? 'border-[#DC2626]/80 shadow-[0_0_24px_rgba(220,38,38,0.28)]'
                : 'border-[#26262E]'
            }`}
          >
            {/* Barra de progresso carmesim no topo */}
            <div className="h-[3px] w-full bg-[#26262E]">
              <div
                className="h-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FFFFFF]/80 transition-[width] duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setExpanded((prev) => !prev)}
                className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    isFinished
                      ? 'border-[#DC2626]/70 bg-[#991B1B]/30 text-white'
                      : 'border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB]'
                  }`}
                >
                  <Timer className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-[family-name:var(--font-mono)] text-lg font-semibold tabular-nums tracking-tight text-white">
                      {formatSeconds(timer.remainingSeconds)}
                    </span>
                    <span className="truncate text-[11px] font-medium text-[#9CA3AF]">
                      {isFinished ? 'Descanso concluído!' : timer.label}
                    </span>
                  </div>
                </div>
                {expanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                ) : (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#9CA3AF]" />
                )}
              </button>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onAdjust(15);
                  }}
                  className="flex h-8 items-center gap-0.5 rounded-lg border border-[#26262E] bg-[#0A0A0C] px-2 font-[family-name:var(--font-mono)] text-[11px] text-[#D1D5DB] active:scale-95"
                  aria-label="Adicionar 15 segundos"
                >
                  <Plus className="h-3 w-3" />
                  15s
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    onToggleRun();
                  }}
                  aria-label={timer.isRunning ? 'Pausar descanso' : 'Retomar descanso'}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#DC2626]/60 bg-[#991B1B]/30 text-white active:scale-95"
                >
                  {timer.isRunning ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onClose();
                  }}
                  aria-label="Fechar cronômetro"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF] hover:text-white active:scale-95"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {expanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-t border-[#26262E]/80 bg-[#0A0A0C]/70 px-3.5 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {[45, 60, 90, 120].map((sec) => {
                        const selected = timer.totalSeconds === sec;
                        return (
                          <button
                            key={sec}
                            type="button"
                            onClick={() => {
                              triggerHaptic(10);
                              onSetPreset(sec);
                            }}
                            className={`rounded-lg border px-2.5 py-1.5 font-[family-name:var(--font-mono)] text-[11px] transition-colors active:scale-95 ${
                              selected
                                ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                                : 'border-[#26262E] bg-[#121216] text-[#9CA3AF]'
                            }`}
                          >
                            {sec}s
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        onReset();
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#26262E] bg-[#121216] px-2.5 py-1.5 text-[11px] text-[#D1D5DB] active:scale-95"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Zerar
                    </button>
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
