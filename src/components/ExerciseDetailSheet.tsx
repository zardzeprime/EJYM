import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Dumbbell,
  ShieldCheck,
  X,
} from 'lucide-react';
import { AnatomyFallbackSvg } from './AnatomyFallbackSvg.tsx';
import { SPRING_NATIVE } from '../lib/integrations.ts';
import type { ExerciseLibraryItem } from '../types/app.ts';

interface ExerciseDetailSheetProps {
  exercise: ExerciseLibraryItem | null;
  onClose: () => void;
}

/**
 * Bottom Sheet / Modal Técnico do Exercício:
 * - Player de GIF anatômico em loop (boneco branco + musculatura destacada em vermelho)
 * - Fallback automático para ilustração vetorial anatômica (nunca exibe ícone quebrado)
 * - Badges de musculatura primária e sinergistas
 * - Guia passo a passo de execução, postura e erros comuns em português
 */
export function ExerciseDetailSheet({
  exercise,
  onClose,
}: ExerciseDetailSheetProps) {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    if (exercise) {
      setImgStatus('loading');
    }
  }, [exercise?.id]);

  return (
    <AnimatePresence>
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_NATIVE}
            onClick={(e) => e.stopPropagation()}
            className="native-scroll relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] shadow-[0_-20px_60px_rgba(0,0,0,0.85)] sm:rounded-3xl"
            style={{ paddingBottom: 'calc(max(var(--sab), 1rem) + 0.5rem)' }}
          >
            {/* Alça visual mobile */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#111115]/95 px-4 py-3 backdrop-blur-md">
              <div className="min-w-0 pr-2">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#DC2626]">
                  {exercise.grupoMuscular} · {exercise.equipamento}
                </span>
                <h2 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-[#FAFAFA]">
                  {exercise.nomePt}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar guia do exercício"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:text-white active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* 1. Player do GIF Animado em Loop com Fallback Anatômico */}
              <div className="relative overflow-hidden rounded-2xl border border-[#DC2626]/35 bg-[#FAFAFA] p-2">
                <div className="relative flex aspect-square max-h-[260px] w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                  {imgStatus === 'loading' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#18181E]">
                      <div className="skeleton-shimmer h-36 w-36 rounded-2xl" />
                      <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        Carregando demonstração...
                      </span>
                    </div>
                  )}

                  {imgStatus !== 'error' ? (
                    <img
                      src={exercise.gifUrl}
                      alt={`Execução anatômica: ${exercise.nomePt}`}
                      loading="eager"
                      onLoad={() => setImgStatus('loaded')}
                      onError={() => setImgStatus('error')}
                      className={`h-full w-full object-contain transition-opacity duration-300 ${
                        imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4 text-center">
                      <AnatomyFallbackSvg
                        muscleGroup={exercise.grupoMuscular}
                        className="h-44 w-44"
                      />
                      <span className="mt-1 rounded-full bg-[#111115] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#FAFAFA]">
                        Mapa Anatômico Offline · {exercise.grupoMuscular}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-2 flex items-center justify-between px-1.5">
                  <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-[#09090B]">
                    <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                    Músculo alvo em destaque
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#52525B]">
                    EGYM · Biomecânica
                  </span>
                </div>
              </div>

              {/* 2. Badges de Musculatura */}
              <div className="space-y-2">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Recrutamento Muscular
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#DC2626]/65 bg-[#991B1B]/25 px-2.5 py-1 text-xs font-semibold text-white">
                    <Dumbbell className="h-3 w-3 text-[#DC2626]" />
                    Principal: {exercise.musculoPrimario}
                  </span>
                  {exercise.musculosSecundarios.map((musc) => (
                    <span
                      key={musc}
                      className="rounded-lg border border-white/[0.08] bg-[#18181E] px-2.5 py-1 text-[11px] font-medium text-[#A1A1AA]"
                    >
                      Sinergista: {musc}
                    </span>
                  ))}
                </div>
              </div>

              {/* 3. Passo a Passo de Execução */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3.5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#DC2626]" />
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    Execução Passo a Passo
                  </h3>
                </div>
                <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-[#FAFAFA]/90">
                  {exercise.instrucoesExecucao.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold text-[#DC2626]">
                        0{idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* 4. Dicas de Postura & Respiração */}
              {exercise.dicasPostura.length > 0 && (
                <div className="rounded-2xl border border-white/[0.08] bg-[#18181E]/70 p-3.5">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#FAFAFA]" />
                    <h3 className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-wider text-white">
                      Postura &amp; Respiração
                    </h3>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {exercise.dicasPostura.map((tip, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* 5. Erros Comuns a Evitar */}
              {exercise.errosComuns.length > 0 && (
                <div className="rounded-2xl border border-[#DC2626]/30 bg-[#991B1B]/10 p-3.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-[#DC2626]" />
                    <h3 className="font-[family-name:var(--font-display)] text-xs font-bold uppercase tracking-wider text-white">
                      O Que Evitar na Série
                    </h3>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#FAFAFA]/85">
                    {exercise.errosComuns.map((err, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#DC2626]" />
                        <span>{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
