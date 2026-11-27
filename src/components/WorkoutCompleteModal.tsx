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
import { SPRING_NATIVE } from '../lib/integrations.ts';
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
  if (!entry) return null;

  const shareText = `Treino pago no EGYM (by EJ Consultoria)!\n• ${entry.divisionCode} — ${entry.divisionTitle}\n• Tempo: ${formatDuration(entry.durationSeconds)}\n• Volume total: ${entry.totalVolumeKg.toLocaleString('pt-BR')} kg\n• Séries: ${entry.completedSets}/${entry.totalSets}\n• Semana: ${weeklyCount}/${weeklyGoal} dias concluídos!`;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0 }}
          transition={SPRING_NATIVE}
          onClick={(e) => e.stopPropagation()}
          className="glass-surface relative w-full max-w-sm overflow-hidden rounded-3xl border-[#DC2626]/50 p-5 text-center shadow-[0_24px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(220,38,38,0.2)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
          />

          <motion.div
            initial={{ scale: 0.6, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ ...SPRING_NATIVE, delay: 0.08 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#DC2626]/70 bg-[#991B1B]/30 shadow-[0_0_30px_rgba(220,38,38,0.4)]"
          >
            <Award className="h-8 w-8 text-[#FAFAFA]" />
          </motion.div>

          <p className="mt-3.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
            Sessão Concluída · EGYM
          </p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-extrabold text-[#FAFAFA]">
            Parabéns, {studentName.split(' ')[0]}!
          </h2>
          <p className="mt-0.5 text-xs text-[#A1A1AA]">
            Treino {entry.divisionCode} · {entry.divisionTitle}
          </p>

          {/* Métricas da Conquista */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 text-left">
            <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                <Clock className="h-3.5 w-3.5 text-[#DC2626]" />
                Tempo Total
              </div>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-base font-bold tabular-nums text-white">
                {formatDuration(entry.durationSeconds)}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                <TrendingUp className="h-3.5 w-3.5 text-[#DC2626]" />
                Volume Total
              </div>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-base font-bold tabular-nums text-white">
                {entry.totalVolumeKg.toLocaleString('pt-BR')} kg
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                <Dumbbell className="h-3.5 w-3.5 text-[#FAFAFA]" />
                Exercícios
              </div>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-base font-bold tabular-nums text-white">
                {entry.exerciseSnapshots.length} · {entry.completedSets} séries
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3">
              <div className="flex items-center gap-1.5 text-[10px] text-[#A1A1AA]">
                <Flame className="h-3.5 w-3.5 text-[#DC2626]" />
                Na Semana
              </div>
              <p className="mt-1 font-[family-name:var(--font-mono)] text-base font-bold tabular-nums text-white">
                {weeklyCount}/{weeklyGoal} dias
              </p>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#18181E]/70 px-3 py-2 text-[11px] text-[#A1A1AA]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
            <span>Histórico salvo e treinador EJ notificado automaticamente.</span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2">
            <a
              href={buildWhatsAppUrl(shareText)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-metallic-secondary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
            >
              <Share2 className="h-3.5 w-3.5 text-[#DC2626]" />
              Enviar Resumo ao Treinador (WhatsApp)
            </a>

            <button
              type="button"
              onClick={onClose}
              className="btn-crimson-accent w-full rounded-xl py-3 text-xs font-bold"
            >
              Fechar e Continuar
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
