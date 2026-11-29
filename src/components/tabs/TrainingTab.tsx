import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Dumbbell,
  History,
  Minus,
  Pause,
  Play,
  PlayCircle,
  Plus,
  RotateCcw,
  Timer,
  TrendingUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { ConsultancyCtaCard } from '../ConsultancyCtaCard.tsx';
import { HistoryView } from '../HistoryView.tsx';
import { EvolutionView } from '../EvolutionView.tsx';
import {
  findLibraryExercise,
  getDefaultGifForMuscleGroup,
} from '../../data/exerciseLibrary.ts';
import type { ConsultationCategoryId } from '../../config/contact.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  ExerciseItem,
  ExerciseLibraryItem,
  UserProfile,
  WorkoutDivision,
  WorkoutHistoryEntry,
} from '../../types/app.ts';

interface TrainingTabProps {
  profile: UserProfile;
  divisions: WorkoutDivision[];
  activeDivisionId: string;
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  bioAssessments: BioimpedanceAssessment[];
  sessionElapsedSeconds: number;
  isSessionTimerRunning: boolean;
  onToggleSessionTimer: () => void;
  onResetSessionTimer: () => void;
  onToggleTimerSound: () => void;
  onSelectDivision: (divisionId: string) => void;
  onToggleSet: (divisionId: string, exerciseId: string, setNumber: number) => void;
  onUpdateSetLoad: (
    divisionId: string,
    exerciseId: string,
    setNumber: number,
    loadKg: number
  ) => void;
  onAddSet: (divisionId: string, exerciseId: string) => void;
  onResetDivisionSets: (divisionId: string) => void;
  onFinishWorkout: (division: WorkoutDivision, notes: string) => Promise<void>;
  onOpenWorkoutManager: (mode?: 'menu' | 'request_ej' | 'build' | 'import') => void;
  onInspectExercise: (exercise: ExerciseLibraryItem) => void;
  onAddWeightEntry: (weightKg: number, note: string, dateIso?: string) => void;
  onAddBioimpedance: (
    assessment: Omit<BioimpedanceAssessment, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
  onStartRestTimer: (seconds: number, label: string) => void;
  onTrackWhatsAppClick: (category: ConsultationCategoryId, summary: string) => void;
}

function formatHms(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function TrainingTab({
  profile,
  divisions,
  activeDivisionId,
  history,
  weightEntries,
  bioAssessments,
  sessionElapsedSeconds,
  isSessionTimerRunning,
  onToggleSessionTimer,
  onResetSessionTimer,
  onToggleTimerSound,
  onSelectDivision,
  onToggleSet,
  onUpdateSetLoad,
  onAddSet,
  onResetDivisionSets,
  onFinishWorkout,
  onOpenWorkoutManager,
  onInspectExercise,
  onAddWeightEntry,
  onAddBioimpedance,
  onStartRestTimer,
  onTrackWhatsAppClick,
}: TrainingTabProps) {
  const [viewMode, setViewMode] = useState<'workout' | 'history' | 'evolution'>('workout');
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [sessionNotes, setSessionNotes] = useState('');
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);
  const [savingSession, setSavingSession] = useState(false);

  const activeDivision =
    divisions.find((d) => d.id === activeDivisionId) ?? divisions[0];

  const effectiveExpandedId = useMemo(() => {
    if (expandedExId !== null) return expandedExId;
    const firstIncomplete = activeDivision?.exercises.find((ex) =>
      ex.sets.some((s) => !s.completed)
    );
    return firstIncomplete?.id ?? activeDivision?.exercises[0]?.id ?? null;
  }, [expandedExId, activeDivision]);

  const sessionStats = useMemo(() => {
    let completedSets = 0;
    let totalSets = 0;
    let volumeKg = 0;

    for (const ex of activeDivision?.exercises ?? []) {
      for (const s of ex.sets) {
        totalSets += 1;
        if (s.completed) {
          completedSets += 1;
          const avgReps = parseInt(s.targetReps, 10) || 10;
          volumeKg += s.loadKg * avgReps;
        }
      }
    }

    const progressPct =
      totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;
    return { completedSets, totalSets, volumeKg: Math.round(volumeKg), progressPct };
  }, [activeDivision]);

  const handleOpenExerciseGuide = (exercise: ExerciseItem) => {
    triggerHaptic(10);
    const lib = findLibraryExercise(exercise.libraryId || exercise.name);
    if (lib) {
      onInspectExercise(lib);
      return;
    }
    // Fallback vinculado a GIF real do grupo muscular (nunca URL vazia ou desenho estático)
    onInspectExercise({
      id: exercise.id,
      nomePt: exercise.name,
      grupoMuscular: 'Peito',
      musculoPrimario: String(exercise.muscleGroup),
      musculosSecundarios: ['Estabilizadores do Core'],
      equipamento: 'Equipamento da Academia',
      gifUrl: getDefaultGifForMuscleGroup(String(exercise.muscleGroup)),
      explicacaoPratica:
        exercise.biomechanicsCue ||
        'Estabilize a postura, controle a descida em 2 a 3 segundos e execute a subida com intenção mantendo respiração cadenciada.',
      biomecanicaTecnica: `Movimento direcionado ao recrutamento de ${String(exercise.muscleGroup)}, priorizando controle articular, amplitude segura e estabilização isométrica do core.`,
      instrucoesExecucao: [
        exercise.biomechanicsCue ||
          'Estabilize a postura antes de iniciar o movimento.',
        'Controle a fase excêntrica (descida) em 2 a 3 segundos e execute a subida com intenção.',
      ],
      dicasPostura: [
        'Mantenha respiração controlada e alinhamento articular neutro durante toda a série.',
      ],
      errosComuns: [
        'Usar impulso excessivo para compensar carga acima do controle técnico.',
      ],
    });
  };

  const handleConfirmFinish = async () => {
    if (!activeDivision || savingSession) return;
    setSavingSession(true);
    triggerHaptic([20, 40, 25]);
    try {
      await onFinishWorkout(activeDivision, sessionNotes.trim());
      setSessionNotes('');
      setConfirmFinishOpen(false);
    } finally {
      setSavingSession(false);
    }
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Cabeçalho Limpo + Switcher Separado: Ficha | Histórico | Evolução */}
      <div className="space-y-2.5 pt-1">
        <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#FAFAFA]">
          Treinos
        </h1>

        <div className="relative grid grid-cols-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-1">
          {(['workout', 'history', 'evolution'] as const).map((tab) => {
            const active = viewMode === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setViewMode(tab);
                }}
                className="relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold"
              >
                {active && (
                  <motion.span
                    layoutId="training-view-pill"
                    transition={SPRING_NATIVE}
                    className="absolute inset-0 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/25"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-1.5 ${
                    active ? 'text-white' : 'text-[#A1A1AA]'
                  }`}
                >
                  {tab === 'workout' ? (
                    <>
                      <Dumbbell className="h-3.5 w-3.5" />
                      Ficha
                    </>
                  ) : tab === 'history' ? (
                    <>
                      <History className="h-3.5 w-3.5" />
                      Histórico
                    </>
                  ) : (
                    <>
                      <TrendingUp className="h-3.5 w-3.5" />
                      Evolução
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {viewMode === 'workout' && activeDivision ? (
        <>
          {/* Barra Fixa de Duração do Treino + Controle de Som */}
          <div className="glass-surface sticky top-[3.9rem] z-30 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
            <div className="flex items-center gap-2.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isSessionTimerRunning
                    ? 'animate-pulse bg-[#DC2626] shadow-[0_0_8px_rgba(220,38,38,0.9)]'
                    : 'bg-[#A1A1AA]/60'
                }`}
              />
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                  Tempo de Treino
                </span>
                <span className="font-[family-name:var(--font-mono)] text-sm font-bold tabular-nums text-[#FAFAFA]">
                  {formatHms(sessionElapsedSeconds)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  onToggleSessionTimer();
                }}
                className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 text-[11px] font-semibold text-white active:scale-[0.96]"
              >
                {isSessionTimerRunning ? (
                  <>
                    <Pause className="h-3 w-3" />
                    Pausar
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" />
                    {sessionElapsedSeconds > 0 ? 'Retomar' : 'Iniciar'}
                  </>
                )}
              </button>

              {sessionElapsedSeconds > 0 && (
                <button
                  type="button"
                  onClick={onResetSessionTimer}
                  aria-label="Zerar contador de treino"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:text-white active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onToggleTimerSound();
                }}
                aria-label={
                  profile.timerSoundEnabled
                    ? 'Silenciar alerta de descanso'
                    : 'Ativar som de descanso'
                }
                title={
                  profile.timerSoundEnabled
                    ? 'Som de descanso ativado'
                    : 'Som de descanso silenciado'
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181E] text-[#FAFAFA] active:scale-95"
              >
                {profile.timerSoundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5 text-[#DC2626]" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5 text-[#A1A1AA]" />
                )}
              </button>
            </div>
          </div>

          {/* Botão "+ Adicionar / Gerenciar Treino" (3 caminhos) */}
          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onOpenWorkoutManager('menu');
            }}
            className="btn-metallic-secondary flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left"
          >
            <span className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#991B1B]/25 text-[#DC2626]">
                <Plus className="h-4 w-4" />
              </span>
              <span>
                <span className="block text-xs font-bold text-[#FAFAFA]">
                  + Adicionar / Gerenciar Treino
                </span>
                <span className="block text-[10px] text-[#A1A1AA]">
                  Solicitar ao EJ · Montar Próprio · Importar Externo
                </span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-[#A1A1AA]" />
          </button>

          {/* Seletor Horizontal de Divisões (Treino A, B, C, D...) com layoutId */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {divisions.map((div) => {
              const selected = div.id === activeDivision.id;
              return (
                <button
                  key={div.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onSelectDivision(div.id);
                    setExpandedExId(null);
                  }}
                  className="relative shrink-0 rounded-xl px-3.5 py-2 text-left active:scale-[0.97]"
                >
                  {selected ? (
                    <motion.span
                      layoutId="active-division-pill"
                      transition={SPRING_NATIVE}
                      className="absolute inset-0 rounded-xl border border-[#DC2626]/70 bg-[#991B1B]/20 shadow-[0_0_18px_rgba(153,27,27,0.22)]"
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-xl border border-white/[0.08] bg-[#111115]" />
                  )}
                  <div className="relative z-10">
                    <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Treino {div.code}
                    </div>
                    <div className="max-w-[132px] truncate text-xs font-bold text-[#FAFAFA]">
                      {div.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Card Resumo da Ficha Ativa */}
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-[#DC2626]/55 bg-[#991B1B]/25 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-bold uppercase text-white">
                    {activeDivision.origin === 'ej_consultoria'
                      ? 'Prescrição EJ'
                      : activeDivision.origin === 'proprio'
                        ? 'Ficha Própria'
                        : 'Importada'}
                  </span>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                    {activeDivision.exercises.length} exercícios
                  </span>
                </div>
                <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold text-[#FAFAFA]">
                  Treino {activeDivision.code} · {activeDivision.title}
                </h2>
                <p className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  {activeDivision.prescribedBy}
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onStartRestTimer(90, 'Descanso livre');
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 text-[11px] font-medium text-[#FAFAFA] active:scale-95"
                >
                  <Timer className="h-3.5 w-3.5 text-[#DC2626]" />
                  Timer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    onResetDivisionSets(activeDivision.id);
                  }}
                  aria-label="Limpar séries marcadas"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#09090B] text-[#A1A1AA] hover:text-white active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px]">
                <span className="tabular-nums text-[#FAFAFA]">
                  {sessionStats.completedSets}/{sessionStats.totalSets} séries concluídas
                </span>
                <span className="tabular-nums text-[#A1A1AA]">
                  Vol: {sessionStats.volumeKg.toLocaleString('pt-BR')} kg
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#18181E]">
                <motion.div
                  initial={false}
                  animate={{ width: `${sessionStats.progressPct}%` }}
                  transition={SPRING_NATIVE}
                  className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]/90"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Lista Interativa de Exercícios (Título Clicável -> Pop-up Anatômico GIF!) */}
          <div className="space-y-3">
            {activeDivision.exercises.map((exercise, exIndex) => {
              const isOpen = effectiveExpandedId === exercise.id;
              const doneCount = exercise.sets.filter((s) => s.completed).length;
              const allDone =
                exercise.sets.length > 0 && doneCount === exercise.sets.length;

              return (
                <div
                  key={exercise.id}
                  className={`glass-surface overflow-hidden rounded-2xl transition-colors ${
                    allDone ? 'border-[#DC2626]/55' : 'border-white/[0.08]'
                  }`}
                >
                  {/* Cabeçalho do Exercício com gatilho clicável separado para GIF */}
                  <div className="flex items-center justify-between gap-2 p-3.5">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedExId((prev) =>
                            prev === exercise.id ? '' : exercise.id
                          )
                        }
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-[family-name:var(--font-mono)] text-xs font-bold transition-colors ${
                          allDone
                            ? 'border-[#DC2626] bg-[#991B1B]/35 text-white'
                            : 'border-white/[0.08] bg-[#09090B] text-[#FAFAFA]'
                        }`}
                      >
                        {allDone ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          String(exIndex + 1).padStart(2, '0')
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        {/* Título Clicável -> Abre Modal Anatômico com GIF */}
                        <button
                          type="button"
                          onClick={() => handleOpenExerciseGuide(exercise)}
                          className="group/title flex max-w-full items-center gap-1.5 text-left active:scale-[0.98]"
                        >
                          <h3 className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA] underline-offset-2 group-hover/title:underline">
                            {exercise.name}
                          </h3>
                          <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-[#DC2626]/45 bg-[#991B1B]/20 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-semibold text-white">
                            <PlayCircle className="h-2.5 w-2.5 text-[#DC2626]" />
                            Guia
                          </span>
                        </button>

                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#A1A1AA]">
                          <span>{exercise.muscleGroup}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px]">
                            <Clock className="h-3 w-3 text-[#DC2626]" />
                            {exercise.restSeconds}s
                          </span>
                          <span>·</span>
                          <span className="font-[family-name:var(--font-mono)] text-[10px]">
                            {exercise.sets.length}×{exercise.sets[0]?.targetReps ?? '10–12'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedExId((prev) =>
                          prev === exercise.id ? '' : exercise.id
                        )
                      }
                      className="flex shrink-0 items-center gap-1.5 rounded-lg p-1 text-[#A1A1AA] hover:text-white"
                      aria-label={isOpen ? 'Recolher séries' : 'Expandir séries'}
                    >
                      <span
                        className={`rounded-md border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                          allDone
                            ? 'border-[#DC2626]/60 bg-[#991B1B]/25 text-white'
                            : 'border-white/[0.08] bg-[#09090B] text-[#FAFAFA]'
                        }`}
                      >
                        {doneCount}/{exercise.sets.length}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {/* Corpo Expansível: Observação + Séries & Cargas */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={SPRING_NATIVE}
                        className="overflow-hidden border-t border-white/[0.08]"
                      >
                        <div className="space-y-3 p-3.5">
                          <button
                            type="button"
                            onClick={() => handleOpenExerciseGuide(exercise)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-left transition-colors hover:border-[#DC2626]/45"
                          >
                            <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
                              <strong className="text-[#FAFAFA]">
                                Execução ({exercise.tempo}):{' '}
                              </strong>
                              {exercise.biomechanicsCue}
                            </p>
                            <PlayCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                          </button>

                          <div className="grid grid-cols-[36px_1fr_118px_42px] items-center gap-2 px-1 font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                            <span>Série</span>
                            <span>Alvo</span>
                            <span className="text-center">Carga (kg)</span>
                            <span className="text-center">OK</span>
                          </div>

                          <div className="space-y-2">
                            {exercise.sets.map((setItem) => (
                              <motion.div
                                key={setItem.setNumber}
                                layout
                                transition={SPRING_NATIVE}
                                className={`grid grid-cols-[36px_1fr_118px_42px] items-center gap-2 rounded-xl border px-2 py-2 transition-colors ${
                                  setItem.completed
                                    ? 'border-[#DC2626]/55 bg-[#991B1B]/16'
                                    : 'border-white/[0.08] bg-[#09090B]/80'
                                }`}
                              >
                                <span className="text-center font-[family-name:var(--font-mono)] text-xs font-semibold text-[#A1A1AA]">
                                  #{setItem.setNumber}
                                </span>

                                <span className="truncate font-[family-name:var(--font-mono)] text-xs text-[#FAFAFA]">
                                  {setItem.targetReps}
                                  <span className="ml-1 text-[10px] text-[#A1A1AA]">
                                    reps
                                  </span>
                                </span>

                                <div className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#18181E] p-0.5">
                                  <button
                                    type="button"
                                    aria-label="Reduzir carga"
                                    onClick={() => {
                                      triggerHaptic(6);
                                      onUpdateSetLoad(
                                        activeDivision.id,
                                        exercise.id,
                                        setItem.setNumber,
                                        Math.max(
                                          0,
                                          Number((setItem.loadKg - 2.5).toFixed(1))
                                        )
                                      );
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#A1A1AA] hover:text-white active:scale-90"
                                  >
                                    <Minus className="h-3 w-3" />
                                  </button>

                                  <input
                                    type="number"
                                    inputMode="decimal"
                                    step="0.5"
                                    min="0"
                                    aria-label={`Carga série ${setItem.setNumber}`}
                                    value={setItem.loadKg}
                                    onChange={(e) => {
                                      const val = parseFloat(e.target.value);
                                      onUpdateSetLoad(
                                        activeDivision.id,
                                        exercise.id,
                                        setItem.setNumber,
                                        Number.isFinite(val) && val >= 0 ? val : 0
                                      );
                                    }}
                                    className="w-12 bg-transparent text-center font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums text-[#FAFAFA] focus:outline-none"
                                  />

                                  <button
                                    type="button"
                                    aria-label="Aumentar carga"
                                    onClick={() => {
                                      triggerHaptic(6);
                                      onUpdateSetLoad(
                                        activeDivision.id,
                                        exercise.id,
                                        setItem.setNumber,
                                        Number((setItem.loadKg + 2.5).toFixed(1))
                                      );
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#A1A1AA] hover:text-white active:scale-90"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>

                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.85 }}
                                  aria-pressed={setItem.completed}
                                  aria-label={`Confirmar série ${setItem.setNumber}`}
                                  onClick={() =>
                                    onToggleSet(
                                      activeDivision.id,
                                      exercise.id,
                                      setItem.setNumber
                                    )
                                  }
                                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
                                    setItem.completed
                                      ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-[0_0_14px_rgba(220,38,38,0.55)]'
                                      : 'border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:border-white/30'
                                  }`}
                                >
                                  <Check className="h-4 w-4" strokeWidth={2.8} />
                                </motion.button>
                              </motion.div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                onAddSet(activeDivision.id, exercise.id);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#FAFAFA]"
                            >
                              <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                              Adicionar série
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(10);
                                onStartRestTimer(exercise.restSeconds, exercise.name);
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#09090B] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#FAFAFA] active:scale-95"
                            >
                              <Timer className="h-3 w-3 text-[#DC2626]" />
                              Descanso {exercise.restSeconds}s
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Nota + Botão de Destaque "Finalizar Treino" */}
          <SpotlightCard accent="crimson" className="p-4">
            <label
              htmlFor="session-notes"
              className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]"
            >
              Nota para o Histórico &amp; Treinador (opcional)
            </label>
            <input
              id="session-notes"
              type="text"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Ex.: Subi +2kg no supino inclinado, execução firme"
              maxLength={240}
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
            />

            <button
              type="button"
              disabled={sessionStats.completedSets === 0}
              onClick={() => {
                triggerHaptic(14);
                setConfirmFinishOpen(true);
              }}
              className="btn-crimson-accent mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4" />
              {sessionStats.completedSets === 0
                ? 'Marque ao menos 1 série para finalizar'
                : `Finalizar Treino ${activeDivision.code}`}
            </button>
          </SpotlightCard>

          {/* CTA de Consultoria discreto ao final */}
          <ConsultancyCtaCard
            studentName={profile.displayName}
            studentGoal={profile.goal}
            compact
            onRequestPersonalizedWorkout={() => onOpenWorkoutManager('request_ej')}
            onTrackWhatsAppClick={onTrackWhatsAppClick}
          />
        </>
      ) : viewMode === 'history' ? (
        <HistoryView history={history} />
      ) : (
        <EvolutionView
          profile={profile}
          history={history}
          weightEntries={weightEntries}
          bioAssessments={bioAssessments}
          onAddWeightEntry={onAddWeightEntry}
          onAddBioimpedance={onAddBioimpedance}
        />
      )}

      {/* Modal de Confirmação antes de Finalizar Treino */}
      <AnimatePresence>
        {confirmFinishOpen && activeDivision && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
            onClick={() => setConfirmFinishOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface w-full max-w-sm space-y-4 rounded-3xl border-[#DC2626]/45 p-5"
            >
              <div>
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#DC2626]">
                  Confirmar Finalização
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold text-white">
                  Finalizar Treino {activeDivision.code}?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  Vamos registrar{' '}
                  <strong className="text-white">
                    {sessionStats.completedSets} séries
                  </strong>{' '}
                  ({sessionStats.volumeKg.toLocaleString('pt-BR')} kg de volume) em{' '}
                  <strong className="text-white">
                    {formatHms(Math.max(60, sessionElapsedSeconds))}
                  </strong>{' '}
                  no seu histórico e notificar o treinador EJ.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmFinishOpen(false)}
                  className="btn-metallic-secondary rounded-xl py-2.5 text-xs font-semibold"
                >
                  Continuar Treino
                </button>
                <button
                  type="button"
                  disabled={savingSession}
                  onClick={() => void handleConfirmFinish()}
                  className="btn-crimson-accent rounded-xl py-2.5 text-xs font-bold disabled:opacity-50"
                >
                  {savingSession ? 'Salvando...' : 'Confirmar & Salvar'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
