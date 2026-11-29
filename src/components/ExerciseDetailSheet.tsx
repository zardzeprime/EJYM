import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cpu,
  Dumbbell,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { getDefaultGifForMuscleGroup } from '../data/exerciseLibrary.ts';
import { SPRING_NATIVE } from '../lib/integrations.ts';
import type { ExerciseLibraryItem } from '../types/app.ts';

interface ExerciseDetailSheetProps {
  exercise: ExerciseLibraryItem | null;
  onClose: () => void;
}

/**
 * Pop-up Didático & Biomecânico da Biblioteca de Exercícios (EGYM V3.2):
 * 1. GIF animado real em loop (grande e nítido — ZERO bonecos vetoriais improvisados)
 * 2. Execução na Prática (linguagem simples e direta para qualquer nível)
 * 3. Biomecânica do Movimento (plano, articulações, agonistas, sinergistas e estabilização)
 */
export function ExerciseDetailSheet({
  exercise,
  onClose,
}: ExerciseDetailSheetProps) {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  const resolvedGifUrl = exercise
    ? exercise.gifUrl || getDefaultGifForMuscleGroup(exercise.grupoMuscular)
    : '';

  useEffect(() => {
    if (exercise) {
      setImgStatus('loading');
      setRetryKey(0);
    }
  }, [exercise?.id, resolvedGifUrl]);

  return (
    <AnimatePresence>
      {exercise && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/82 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_NATIVE}
            onClick={(e) => e.stopPropagation()}
            className="native-scroll relative max-h-[91dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] shadow-[0_-20px_60px_rgba(0,0,0,0.88)] sm:rounded-3xl"
            style={{ paddingBottom: 'calc(max(var(--sab), 1.25rem) + 0.5rem)' }}
          >
            {/* Cabeçalho fixo limpo */}
            <div className="sticky top-0 z-20 flex items-center justify-between border-b border-white/[0.08] bg-[#111115]/95 px-4 py-3.5 backdrop-blur-md">
              <div className="min-w-0 pr-3">
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.14em] text-[#DC2626]">
                  {exercise.grupoMuscular} · {exercise.equipamento}
                </span>
                <h2 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-[#FAFAFA]">
                  {exercise.nomePt}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar detalhes do exercício"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:text-white active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-4">
              {/* BLOCO 1 — GIF ANIMADO REAL EM LOOP */}
              <section className="space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-[#DC2626]/35 bg-[#FAFAFA] p-2">
                  <div className="relative flex aspect-square max-h-[270px] w-full items-center justify-center overflow-hidden rounded-xl bg-white">
                    {imgStatus === 'loading' && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#18181E]">
                        <div className="skeleton-shimmer h-40 w-40 rounded-2xl" />
                        <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                          Carregando animação...
                        </span>
                      </div>
                    )}

                    {imgStatus !== 'error' ? (
                      <img
                        key={`${exercise.id}-${retryKey}`}
                        src={resolvedGifUrl}
                        alt={`Execução animada: ${exercise.nomePt}`}
                        loading="eager"
                        decoding="async"
                        onLoad={() => setImgStatus('loaded')}
                        onError={() => setImgStatus('error')}
                        className={`h-full w-full object-contain transition-opacity duration-300 ${
                          imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[#111115] px-5 text-center">
                        <Dumbbell className="h-7 w-7 text-[#DC2626]" />
                        <p className="text-xs font-semibold text-white">
                          Sem conexão para carregar a animação agora
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setImgStatus('loading');
                            setRetryKey((k) => k + 1);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/25 px-3 py-1.5 text-xs font-semibold text-white active:scale-95"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Tentar novamente
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between px-1.5">
                    <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-[#09090B]">
                      <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                      Musculatura ativa em destaque
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#52525B]">
                      Biblioteca de Exercícios
                    </span>
                  </div>
                </div>

                {/* Badges de Recrutamento */}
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
              </section>

              {/* BLOCO 2 — COMO EXECUTAR NA PRÁTICA (DIDÁTICA) */}
              <section className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#09090B] p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#DC2626]" />
                  <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                    Como Executar na Prática
                  </h3>
                </div>

                <p className="text-[13px] leading-relaxed text-[#FAFAFA]/92">
                  {exercise.explicacaoPratica ||
                    exercise.instrucoesExecucao.join(' ')}
                </p>

                {exercise.instrucoesExecucao.length > 0 && (
                  <ol className="space-y-1.5 border-t border-white/[0.07] pt-3 text-xs leading-relaxed text-[#A1A1AA]">
                    {exercise.instrucoesExecucao.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#DC2626]">
                          0{idx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {exercise.errosComuns.length > 0 && (
                  <div className="rounded-xl border border-[#DC2626]/30 bg-[#991B1B]/10 p-3">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-[#DC2626]" />
                      <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                        Evite na execução
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#FAFAFA]/85">
                      {exercise.errosComuns.map((err, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#DC2626]" />
                          <span>{err}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* BLOCO 3 — BIOMECÂNICA DO MOVIMENTO (TÉCNICA) */}
              <section className="space-y-2.5 rounded-2xl border border-white/[0.08] bg-[#18181E]/75 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#DC2626]" />
                    <h3 className="font-[family-name:var(--font-mono)] text-[11px] font-bold uppercase tracking-[0.14em] text-[#FAFAFA]">
                      Biomecânica do Movimento
                    </h3>
                  </div>
                  <Cpu className="h-3.5 w-3.5 text-[#A1A1AA]/60" />
                </div>

                <p className="text-xs leading-relaxed text-[#FAFAFA]/85">
                  {exercise.biomecanicaTecnica ||
                    `Ação biomecânica direcionada ao recrutamento de ${exercise.musculoPrimario}, com controle excêntrico e estabilização articular durante toda a amplitude.`}
                </p>

                {exercise.dicasPostura.length > 0 && (
                  <div className="border-t border-white/[0.07] pt-2.5">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#A1A1AA]" />
                      <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        Ajuste postural &amp; respiração
                      </span>
                    </div>
                    <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-[#A1A1AA]">
                      {exercise.dicasPostura.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-white/70" />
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
