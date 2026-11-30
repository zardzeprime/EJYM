import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Dumbbell,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getDefaultGifForMuscleGroup } from '../data/exerciseLibrary.ts';
import { SPRING_SHEET } from '../lib/motion.ts';
import type { ExerciseLibraryItem } from '../types/app.ts';

interface ExerciseDetailSheetProps {
  exercise: ExerciseLibraryItem | null;
  onClose: () => void;
}

/**
 * Bottom Sheet Gestual & Didático da Biblioteca de Exercícios (EJYM V4):
 * 1. GIF animado real em loop (grande e nítido)
 * 2. Como Executar na Prática (leitura confortável line-height 1.65)
 * 3. Biomecânica do Movimento (técnica e postura)
 */
export function ExerciseDetailSheet({
  exercise,
  onClose,
}: ExerciseDetailSheetProps) {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);
  const dragControls = useDragControls();

  const resolvedGifUrl = exercise
    ? exercise.gifUrl || getDefaultGifForMuscleGroup(exercise.grupoMuscular)
    : '';

  useEffect(() => {
    if (exercise) {
      setImgStatus('loading');
      setRetryKey(0);
    }
  }, [exercise?.id, resolvedGifUrl]);

  useEffect(() => {
    if (!exercise) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exercise, onClose]);

  return (
    <AnimatePresence>
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_SHEET}
            drag="y"
            dragListener={false}
            dragControls={dragControls}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 500) {
                onClose();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="native-scroll relative max-h-[91dvh] w-full max-w-[460px] overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-[#141417] shadow-[0_-20px_60px_rgba(0,0,0,0.88)]"
            style={{ paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 1.5rem) + 0.75rem)' }}
          >
            {/* Alça gestual isolada (não bloqueia scroll do corpo) */}
            <div className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#141417]/95 px-5 pt-2 pb-4 backdrop-blur-md">
              <div
                onPointerDown={(e) => dragControls.start(e)}
                className="flex cursor-grab touch-none justify-center py-2 active:cursor-grabbing"
                aria-hidden="true"
              >
                <div className="h-1 w-10 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-numeric text-[11px] font-medium text-[#DC2626]">
                    {exercise.grupoMuscular} · {exercise.equipamento}
                  </span>
                  <h2 className="mt-0.5 truncate text-lg font-semibold text-[#FAFAFA]">
                    {exercise.nomePt}
                  </h2>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={onClose}
                  aria-label="Fechar detalhes do exercício"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1C1C21] text-[#A1A1AA] transition-all duration-200 ease-out active:scale-[0.94] active:text-white"
                >
                  <X className="h-4 w-4" />
                </motion.button>
              </div>
            </div>

            <div className="space-y-6 p-5">
              {/* BLOCO 1 — GIF ANIMADO REAL EM LOOP */}
              <section className="space-y-3.5">
                <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#FAFAFA] p-2.5">
                  <div className="relative flex aspect-square max-h-[270px] w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                    {imgStatus === 'loading' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#18181E]">
                        <div className="skeleton-shimmer h-40 w-40 rounded-2xl" />
                        <span className="font-numeric text-[11px] text-[#A1A1AA]">
                          Carregando animação...
                        </span>
                      </div>
                    )}

                    {imgStatus !== 'error' ? (
                      exercise.mediaType === 'video' ||
                      /\.(mp4|webm)(\?|$)/i.test(resolvedGifUrl) ||
                      resolvedGifUrl.startsWith('data:video/') ? (
                        <video
                          key={`${exercise.id}-${retryKey}`}
                          src={resolvedGifUrl}
                          autoPlay
                          loop
                          muted
                          playsInline
                          onLoadedData={() => setImgStatus('loaded')}
                          onError={() => setImgStatus('error')}
                          className={`h-full w-full object-contain transition-opacity duration-300 ${imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                            }`}
                        />
                      ) : (
                        <img
                          key={`${exercise.id}-${retryKey}`}
                          src={resolvedGifUrl}
                          alt={`Execução animada: ${exercise.nomePt}`}
                          loading="eager"
                          decoding="async"
                          onLoad={() => setImgStatus('loaded')}
                          onError={() => setImgStatus('error')}
                          className={`h-full w-full object-contain transition-opacity duration-300 ${imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                            }`}
                        />
                      )
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#111115] px-5 text-center">
                        <Dumbbell className="h-7 w-7 text-[#DC2626]" />
                        <p className="text-xs font-medium text-[#FAFAFA]">
                          Sem conexão para carregar a animação agora
                        </p>
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setImgStatus('loading');
                            setRetryKey((k) => k + 1);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25 px-3.5 py-2 text-xs font-medium text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Tentar novamente
                        </motion.button>
                      </div>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between px-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#09090B]">
                      <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                      Musculatura ativa em destaque
                    </span>
                    <span className="font-numeric text-[10px] text-[#52525B]">
                      Biblioteca EJYM
                    </span>
                  </div>
                </div>

                {/* Recrutamento Muscular */}
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/35 bg-[#991B1B]/20 px-3 py-1.5 text-xs font-medium text-white">
                    <Dumbbell className="h-3.5 w-3.5 text-[#DC2626]" />
                    {exercise.musculoPrimario}
                  </span>
                  {exercise.musculosSecundarios.map((musc) => (
                    <span
                      key={musc}
                      className="rounded-xl border border-white/[0.06] bg-[#18181E]/80 px-3 py-1.5 text-xs font-medium text-[#A1A1AA]"
                    >
                      {musc}
                    </span>
                  ))}
                </div>
              </section>

              {/* BLOCO 2 — COMO EXECUTAR NA PRÁTICA */}
              <section className="space-y-4 rounded-2xl border border-white/[0.06] bg-[#09090B]/80 p-5">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#DC2626]" />
                  <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                    Como Executar na Prática
                  </h3>
                </div>

                <p className="prose-reading text-sm text-[#FAFAFA]/90">
                  {exercise.explicacaoPratica ||
                    exercise.instrucoesExecucao.join(' ')}
                </p>

                {exercise.instrucoesExecucao.length > 0 && (
                  <ol className="space-y-2.5 border-t border-white/[0.06] pt-4 text-[13px] text-[#A1A1AA]">
                    {exercise.instrucoesExecucao.map((step, idx) => (
                      <li key={idx} className="prose-reading flex items-start gap-2.5">
                        <span className="font-numeric mt-0.5 text-[11px] font-semibold text-[#DC2626]">
                          0{idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {exercise.errosComuns.length > 0 && (
                  <div className="rounded-xl border border-[#DC2626]/25 bg-[#991B1B]/10 p-3.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
                      <span className="text-xs font-semibold text-[#FAFAFA]">
                        Evite na execução
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#FAFAFA]/85">
                      {exercise.errosComuns.map((err, idx) => (
                        <li key={idx} className="prose-reading flex items-start gap-2">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#DC2626]" />
                          <span>{err}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* BLOCO 3 — BIOMECÂNICA DO MOVIMENTO */}
              <section className="space-y-3.5 rounded-2xl border border-white/[0.06] bg-[#18181E]/60 p-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#DC2626]" />
                  <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                    Biomecânica do Movimento
                  </h3>
                </div>

                <p className="prose-reading text-[13px] text-[#FAFAFA]/85">
                  {exercise.biomecanicaTecnica ||
                    `Ação biomecânica direcionada ao recrutamento de ${exercise.musculoPrimario}, com controle excêntrico e estabilização articular durante toda a amplitude.`}
                </p>

                {exercise.dicasPostura.length > 0 && (
                  <div className="border-t border-white/[0.06] pt-3.5">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#A1A1AA]" />
                      <span className="text-xs font-medium text-[#A1A1AA]">
                        Ajuste postural e respiração
                      </span>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-[#A1A1AA]">
                      {exercise.dicasPostura.map((tip, idx) => (
                        <li key={idx} className="prose-reading flex items-start gap-2">
                          <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/60" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
