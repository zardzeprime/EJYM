import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  Share2,
  TrendingUp,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../config/contact.ts';
import { SPRING_SHEET } from '../lib/motion.ts';
import type { WorkoutHistoryEntry } from '../types/app.ts';

interface WorkoutCompleteModalProps {
  entry: WorkoutHistoryEntry | null;
  weeklyCount: number;
  weeklyGoal: number;
  studentName: string;
  onClose: () => void;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return `${h}h ${String(m).padStart(2, '0')}m`;
  }
  return `${m}m ${String(s).padStart(2, '0')}s`;
}

export function WorkoutCompleteModal({
  entry,
  weeklyCount,
  weeklyGoal,
  studentName,
  onClose,
}: WorkoutCompleteModalProps) {
  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [entry, onClose]);

  const shareText = entry
    ? `Treino pago no EJYM (by EJ Consultoria)!\n• ${entry.divisionCode} — ${entry.divisionTitle}\n• Tempo: ${formatDuration(entry.durationSeconds)}\n• Volume total: ${entry.totalVolumeKg.toLocaleString('pt-BR')} kg\n• Séries: ${entry.completedSets}/${entry.totalSets}\n• Semana: ${weeklyCount}/${weeklyGoal} dias concluídos!`
    : '';

  return (
    <AnimatePresence>
      {entry && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 12 }}
            transition={SPRING_SHEET}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface relative w-full max-w-sm overflow-hidden rounded-3xl border-[#DC2626]/40 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(220,38,38,0.18)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
            />

            <motion.div
              initial={{ scale: 0.65, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ ...SPRING_SHEET, delay: 0.06 }}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#DC2626]/55 bg-[#991B1B]/28 shadow-[0_0_28px_rgba(220,38,38,0.35)]"
            >
              <Award className="h-8 w-8 text-[#FAFAFA]" />
            </motion.div>

            <p className="mt-4 text-xs font-medium text-[#DC2626]">
              Sessão concluída · EJYM
            </p>
            <h2 className="mt-1 text-xl font-semibold text-[#FAFAFA]">
              Parabéns, {studentName.split(' ')[0]}!
            </h2>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Treino {entry.divisionCode} · {entry.divisionTitle}
            </p>

            {/* Métricas da Conquista */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 text-left">
              <div className="rounded-2xl border border-white/[0.06] bg-[#09090B]/85 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <Clock className="h-3.5 w-3.5 text-[#DC2626]" />
                  Tempo Total
                </div>
                <p className="font-numeric mt-1 text-base font-semibold text-white">
                  {formatDuration(entry.durationSeconds)}
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-[#09090B]/85 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <TrendingUp className="h-3.5 w-3.5 text-[#DC2626]" />
                  Volume Total
                </div>
                <p className="font-numeric mt-1 text-base font-semibold text-white">
                  {entry.totalVolumeKg.toLocaleString('pt-BR')} kg
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-[#09090B]/85 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <Dumbbell className="h-3.5 w-3.5 text-[#FAFAFA]" />
                  Exercícios
                </div>
                <p className="font-numeric mt-1 text-base font-semibold text-white">
                  {entry.exerciseSnapshots.length} · {entry.completedSets} séries
                </p>
              </div>

              <div className="rounded-2xl border border-white/[0.06] bg-[#09090B]/85 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-[#A1A1AA]">
                  <Flame className="h-3.5 w-3.5 text-[#DC2626]" />
                  Na Semana
                </div>
                <p className="font-numeric mt-1 text-base font-semibold text-white">
                  {weeklyCount}/{weeklyGoal} dias
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/[0.06] bg-[#18181E]/70 px-3 py-2.5 text-xs text-[#A1A1AA]">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
              <span>Histórico salvo e treinador EJ notificado.</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5">
              <motion.a
                whileTap={{ scale: 0.975 }}
                href={buildWhatsAppUrl(shareText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-metallic-secondary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-medium"
              >
                <Share2 className="h-3.5 w-3.5 text-[#DC2626]" />
                Enviar Resumo no WhatsApp
              </motion.a>

              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                onClick={onClose}
                className="btn-crimson-accent w-full rounded-xl py-3 text-xs font-semibold"
              >
                Fechar e Continuar
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
