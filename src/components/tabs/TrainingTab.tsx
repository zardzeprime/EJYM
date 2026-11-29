import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Dumbbell,
  History,
  Minus,
  Pause,
  Play,
  PlayCircle,
  Plus,
  RotateCcw,
  Smartphone,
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
import {
  EGYM_APK_DOWNLOAD_URL,
  EGYM_APK_FILENAME,
  type ConsultationCategoryId,
} from '../../config/contact.ts';
import { triggerHaptic } from '../../lib/integrations.ts';
import {
  ACCORDION_TRANSITION,
  PAGE_TRANSITION,
  SPRING_PILL,
  SPRING_PROGRESS,
  SPRING_SHEET,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../../lib/motion.ts';
import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  EvolutionPhotoEntry,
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
  exerciseLibrary: ExerciseLibraryItem[];
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  bioAssessments: BioimpedanceAssessment[];
  evolutionPhotos: EvolutionPhotoEntry[];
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
  onAddEvolutionPhoto: (
    entry: Omit<EvolutionPhotoEntry, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
  onDeleteEvolutionPhoto: (id: string) => void;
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
  exerciseLibrary,
  history,
  weightEntries,
  bioAssessments,
  evolutionPhotos,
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
  onAddEvolutionPhoto,
  onDeleteEvolutionPhoto,
  onStartRestTimer,
  onTrackWhatsAppClick,
}: TrainingTabProps) {
  const [viewMode, setViewMode] = useState<'workout' | 'history' | 'evolution'>('workout');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [sessionNotes, setSessionNotes] = useState('');
  const [confirmFinishOpen, setConfirmFinishOpen] = useState(false);
  const [savingSession, setSavingSession] = useState(false);
  const [pulsedSetKey, setPulsedSetKey] = useState<string | null>(null);

  useEffect(() => {
    if (!confirmFinishOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmFinishOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmFinishOpen]);

  const divisionCategories = useMemo(() => {
    const cats = divisions
      .map((d) => d.category?.trim())
      .filter((c): c is string => Boolean(c));
    return Array.from(new Set(cats));
  }, [divisions]);

  const visibleDivisions = useMemo(() => {
    if (categoryFilter === 'Todas' || divisionCategories.length <= 1) {
      return divisions;
    }
    const filtered = divisions.filter(
      (d) => (d.category || 'Personalizado') === categoryFilter
    );
    return filtered.length > 0 ? filtered : divisions;
  }, [divisions, categoryFilter, divisionCategories.length]);

  const activeDivision =
    visibleDivisions.find((d) => d.id === activeDivisionId) ??
    divisions.find((d) => d.id === activeDivisionId) ??
    visibleDivisions[0] ??
    divisions[0];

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
    const customMatch = exerciseLibrary.find(
      (item) =>
        (exercise.libraryId && item.id === exercise.libraryId) ||
        item.nomePt.toLowerCase() === exercise.name.toLowerCase()
    );
    const lib = customMatch ?? findLibraryExercise(exercise.libraryId || exercise.name);
    if (lib) {
      onInspectExercise(lib);
      return;
    }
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
    <div className="space-y-6">
      {/* Cabeçalho Limpo + Seletor Segmentado com layoutId */}
      <div className="space-y-3.5 pt-1">
        <h1 className="text-xl font-semibold text-[#FAFAFA]">Treinos</h1>

        <div className="relative grid grid-cols-3 rounded-2xl border border-white/[0.06] bg-[#111115]/90 p-1">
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
                className="relative flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
              >
                {active && (
                  <motion.span
                    layoutId="training-view-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-1.5 transition-colors ${active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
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

      <AnimatePresence mode="wait" initial={false}>
        {viewMode === 'workout' && activeDivision ? (
          <motion.div
            key="training-workout"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
            className="space-y-6"
          >
            {/* Barra Compacta Fixa Mobile (< 768px): Cronômetro da Sessão + Botão "+ Treino" */}
            <div className="glass-surface sticky top-[3.9rem] z-30 flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.68)] md:hidden">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${isSessionTimerRunning
                    ? 'animate-pulse bg-[#DC2626] shadow-[0_0_8px_rgba(220,38,38,0.9)]'
                    : 'bg-[#A1A1AA]/50'
                    }`}
                />
                <span className="font-numeric text-[13px] font-semibold text-[#FAFAFA]">
                  {formatHms(sessionElapsedSeconds)}
                </span>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    triggerHaptic(10);
                    onToggleSessionTimer();
                  }}
                  aria-label={isSessionTimerRunning ? 'Pausar treino' : 'Iniciar treino'}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25 px-2.5 text-[11px] font-medium text-white"
                >
                  {isSessionTimerRunning ? (
                    <>
                      <Pause className="h-3 w-3" />
                      <span className="hidden min-[400px]:inline">Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      <span className="hidden min-[400px]:inline">
                        {sessionElapsedSeconds > 0 ? 'Retomar' : 'Iniciar'}
                      </span>
                    </>
                  )}
                </motion.button>

                {sessionElapsedSeconds > 0 && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={onResetSessionTimer}
                    aria-label="Zerar contador de treino"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181E] text-[#A1A1AA] hover:text-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </motion.button>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    triggerHaptic(8);
                    onToggleTimerSound();
                  }}
                  aria-label={
                    profile.timerSoundEnabled
                      ? 'Silenciar alerta de descanso'
                      : 'Ativar som de descanso'
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/80 text-[#FAFAFA]"
                >
                  {profile.timerSoundEnabled ? (
                    <Volume2 className="h-3.5 w-3.5 text-[#DC2626]" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#A1A1AA]" />
                  )}
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    triggerHaptic(10);
                    onOpenWorkoutManager('menu');
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/[0.08] bg-[#18181E] px-3 text-xs font-medium text-[#FAFAFA] hover:border-[#DC2626]/50"
                >
                  <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                  Treino
                </motion.button>
              </div>
            </div>

            {/* Banner Desktop (>= 768px): Trava Inteligente de Execução + Gestão de Fichas */}
            <div className="glass-surface hidden items-center justify-between gap-4 rounded-2xl border-[#DC2626]/28 px-5 py-4 md:flex">
              <div className="flex min-w-0 items-center gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/40 bg-[#991B1B]/20 text-[#DC2626]">
                  <Smartphone className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Execução em tempo real disponível no App Mobile
                  </p>
                  <p className="mt-0.5 text-xs text-[#A1A1AA]">
                    Abra o EGYM no seu celular para cronometrar suas séries na academia.
                    No computador, visualize fichas, abra os GIFs biomecânicos e edite seus treinos.
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={EGYM_APK_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-crimson-accent inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar {EGYM_APK_FILENAME}
                </a>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    triggerHaptic(10);
                    onOpenWorkoutManager('menu');
                  }}
                  className="btn-metallic-secondary inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-medium"
                >
                  <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                  + Treino
                </motion.button>
              </div>
            </div>

            {/* Filtro de Categorias (aparece automaticamente quando há múltiplas categorias de treino) */}
            {divisionCategories.length > 1 && (
              <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {(['Todas', ...divisionCategories] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      setCategoryFilter(cat);
                    }}
                    className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-medium transition-colors ${
                      categoryFilter === cat
                        ? 'border-[#DC2626]/55 bg-[#991B1B]/22 text-white'
                        : 'border-white/[0.06] bg-[#111115]/85 text-[#A1A1AA]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Seletor Deslizante Ilimitado de Divisões (A, B, Lower 1, Glúteo, Reabilitação...) */}
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {visibleDivisions.map((div) => {
                const selected = div.id === activeDivision.id;
                const displayCode =
                  div.code.length <= 2 ? `Treino ${div.code}` : div.code;
                return (
                  <motion.button
                    key={div.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      triggerHaptic(8);
                      onSelectDivision(div.id);
                      setExpandedExId(null);
                    }}
                    className="relative shrink-0 rounded-xl px-4 py-2.5 text-left"
                  >
                    {selected ? (
                      <motion.span
                        layoutId="workout-plan-pill"
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/22 shadow-[0_0_18px_rgba(153,27,27,0.2)]"
                      />
                    ) : (
                      <span className="absolute inset-0 rounded-xl border border-white/[0.06] bg-[#111115]/90" />
                    )}
                    <div className="relative z-10">
                      <span className="font-numeric block max-w-[138px] truncate text-[10px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                        {displayCode}
                      </span>
                      <span className="mt-0.5 block max-w-[138px] truncate text-xs font-semibold text-[#FAFAFA]">
                        {div.title}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Card Resumo Limpo da Ficha Ativa */}
            <SpotlightCard accent="crimson" className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="font-numeric text-[11px] font-medium text-[#DC2626]">
                    {activeDivision.category ||
                      (activeDivision.origin === 'ej_consultoria'
                        ? 'Prescrição EJ'
                        : activeDivision.origin === 'proprio'
                          ? 'Ficha Própria'
                          : 'Ficha Importada')}{' '}
                    · {activeDivision.exercises.length} exercícios
                  </span>
                  <h2 className="mt-1 text-lg font-semibold text-[#FAFAFA]">
                    {activeDivision.code.length <= 2
                      ? `Treino ${activeDivision.code} · ${activeDivision.title}`
                      : activeDivision.title}
                  </h2>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 md:hidden">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      triggerHaptic(10);
                      onStartRestTimer(90, 'Descanso livre');
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-3 text-xs font-medium text-[#FAFAFA]"
                  >
                    <Timer className="h-3.5 w-3.5 text-[#DC2626]" />
                    Descanso
                  </motion.button>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      triggerHaptic(10);
                      onResetDivisionSets(activeDivision.id);
                    }}
                    aria-label="Limpar séries marcadas"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/90 text-[#A1A1AA] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </motion.button>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#09090B]/80 px-3 py-1.5 text-xs font-medium text-[#A1A1AA] md:inline-flex">
                  <PlayCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                  Clique no exercício para ver GIF e biomecânica
                </span>
              </div>

              <div className="mt-4 md:hidden">
                <div className="font-numeric flex items-center justify-between text-xs">
                  <span className="font-medium text-[#FAFAFA]">
                    {sessionStats.completedSets}/{sessionStats.totalSets} séries
                  </span>
                  <span className="text-[#A1A1AA]">
                    {sessionStats.volumeKg.toLocaleString('pt-BR')} kg
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${sessionStats.progressPct}%` }}
                    transition={SPRING_PROGRESS}
                    className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]/90"
                  />
                </div>
              </div>

              <div className="font-numeric mt-4 hidden items-center gap-4 border-t border-white/[0.06] pt-3.5 text-xs text-[#A1A1AA] md:flex">
                <span>
                  <strong className="text-[#FAFAFA]">{activeDivision.exercises.length}</strong> exercícios
                </span>
                <span className="opacity-40">·</span>
                <span>
                  <strong className="text-[#FAFAFA]">{sessionStats.totalSets}</strong> séries prescritas
                </span>
                <span className="opacity-40">·</span>
                <span>
                  Duração estimada: <strong className="text-[#FAFAFA]">~{activeDivision.estimatedMinutes} min</strong>
                </span>
              </div>
            </SpotlightCard>

            {/* Lista Escalonada de Exercícios (1 col Mobile | 2 cols Desktop + Título Clicável -> GIF + Biomecânica) */}
            <motion.div
              key={activeDivision.id}
              variants={STAGGER_CONTAINER}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 gap-3.5 md:grid-cols-2 md:items-start"
            >
              {activeDivision.exercises.map((exercise, exIndex) => {
                const isOpen = effectiveExpandedId === exercise.id;
                const doneCount = exercise.sets.filter((s) => s.completed).length;
                const allDone =
                  exercise.sets.length > 0 && doneCount === exercise.sets.length;

                return (
                  <motion.div
                    key={exercise.id}
                    variants={STAGGER_ITEM}
                    className={`glass-surface overflow-hidden rounded-2xl transition-colors ${allDone ? 'border-[#DC2626]/40' : 'border-white/[0.06]'
                      }`}
                  >
                    {/* Cabeçalho Respirável do Exercício */}
                    <div className="flex items-center justify-between gap-3 p-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.92 }}
                          onClick={() =>
                            setExpandedExId((prev) =>
                              prev === exercise.id ? '' : exercise.id
                            )
                          }
                          className={`font-numeric flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-semibold transition-colors ${allDone
                            ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-[0_0_12px_rgba(220,38,38,0.38)]'
                            : 'border-white/[0.06] bg-[#09090B]/90 text-[#FAFAFA]'
                            }`}
                        >
                          {allDone ? (
                            <Check className="h-4 w-4" strokeWidth={2.5} />
                          ) : (
                            String(exIndex + 1).padStart(2, '0')
                          )}
                        </motion.button>

                        <div className="min-w-0 flex-1">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.985 }}
                            onClick={() => handleOpenExerciseGuide(exercise)}
                            className="group/title flex max-w-full items-center gap-2 text-left"
                          >
                            <h3 className="truncate text-[15px] font-semibold text-[#FAFAFA] transition-colors group-hover/title:text-white">
                              {exercise.name}
                            </h3>
                            <PlayCircle className="h-4 w-4 shrink-0 text-[#DC2626] transition-transform group-hover/title:scale-110" />
                          </motion.button>

                          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#A1A1AA]">
                            <span>{exercise.muscleGroup}</span>
                            <span className="opacity-40">·</span>
                            <span className="font-numeric inline-flex items-center gap-1 text-[11px]">
                              <Clock className="h-3 w-3 text-[#DC2626]" />
                              {exercise.restSeconds}s
                            </span>
                            <span className="opacity-40">·</span>
                            <span className="font-numeric text-[11px]">
                              {exercise.sets.length}×
                              {exercise.sets[0]?.targetReps ?? '10–12'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() =>
                          setExpandedExId((prev) =>
                            prev === exercise.id ? '' : exercise.id
                          )
                        }
                        className="flex shrink-0 items-center gap-2 rounded-xl px-1.5 py-1 text-[#A1A1AA] hover:text-white"
                        aria-label={isOpen ? 'Recolher séries' : 'Expandir séries'}
                      >
                        <span
                          className={`font-numeric rounded-lg px-2 py-0.5 text-[11px] font-medium md:hidden ${allDone
                            ? 'bg-[#991B1B]/25 text-white'
                            : 'bg-white/[0.04] text-[#FAFAFA]'
                            }`}
                        >
                          {doneCount}/{exercise.sets.length}
                        </span>
                        <span className="font-numeric hidden rounded-lg bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#FAFAFA] md:inline-block">
                          {exercise.sets.length} séries
                        </span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </motion.button>
                    </div>

                    {/* Corpo Expansível: Séries, Cargas (tabular-nums) e Pulso de Conclusão */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={ACCORDION_TRANSITION}
                          className="overflow-hidden border-t border-white/[0.06]"
                        >
                          <div className="space-y-4 p-4">
                            <button
                              type="button"
                              onClick={() => handleOpenExerciseGuide(exercise)}
                              className="flex w-full items-center justify-between gap-3 rounded-xl bg-[#09090B]/70 px-3.5 py-2.5 text-left transition-colors hover:bg-[#09090B]"
                            >
                              <p className="prose-reading text-xs text-[#A1A1AA]">
                                <span className="font-semibold text-[#FAFAFA]">
                                  Ver GIF e execução ({exercise.tempo}):{' '}
                                </span>
                                {exercise.biomechanicsCue}
                              </p>
                              <PlayCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                            </button>

                            <div className="font-numeric grid grid-cols-[24px_1fr_104px_38px] md:grid-cols-[24px_1fr_116px] items-center gap-1.5 px-1 text-[10px] font-medium uppercase tracking-wider text-[#A1A1AA]">
                              <span>#</span>
                              <span>Alvo</span>
                              <span className="text-center">Carga (kg)</span>
                              <span className="text-center md:hidden">OK</span>
                            </div>

                            <div className="space-y-2">
                              {exercise.sets.map((setItem) => {
                                const setKey = `${exercise.id}-${setItem.setNumber}`;
                                const isPulsing = pulsedSetKey === setKey;

                                return (
                                  <div
                                    key={setItem.setNumber}
                                    className={`grid grid-cols-[24px_1fr_104px_38px] md:grid-cols-[24px_1fr_116px] items-center gap-1.5 rounded-xl border px-2 py-2 transition-colors duration-200 ${setItem.completed
                                      ? 'border-[#DC2626]/40 bg-[#991B1B]/14'
                                      : 'border-white/[0.05] bg-[#09090B]/65'
                                      }`}
                                  >
                                    <span className="font-numeric text-center text-xs font-medium text-[#A1A1AA]">
                                      {setItem.setNumber}
                                    </span>

                                    <span className="font-numeric truncate text-xs text-[#FAFAFA]">
                                      {setItem.targetReps}
                                      <span className="ml-1 font-sans text-[11px] text-[#A1A1AA]">
                                        reps
                                      </span>
                                    </span>

                                    <div className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#18181E]/90 p-0.5">
                                      <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.88 }}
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
                                        className="flex h-7 w-6 items-center justify-center rounded-lg text-[#A1A1AA] hover:text-white"
                                      >
                                        <Minus className="h-3 w-3" />
                                      </motion.button>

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
                                        className="font-numeric w-11 bg-transparent text-center text-xs font-semibold text-[#FAFAFA] focus:outline-none"
                                      />

                                      <motion.button
                                        type="button"
                                        whileTap={{ scale: 0.88 }}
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
                                        className="flex h-7 w-6 items-center justify-center rounded-lg text-[#A1A1AA] hover:text-white"
                                      >
                                        <Plus className="h-3 w-3" />
                                      </motion.button>
                                    </div>

                                    <motion.button
                                      type="button"
                                      whileTap={{ scale: 0.84 }}
                                      aria-pressed={setItem.completed}
                                      aria-label={`Confirmar série ${setItem.setNumber}`}
                                      onClick={() => {
                                        if (!setItem.completed) {
                                          setPulsedSetKey(setKey);
                                          window.setTimeout(
                                            () =>
                                              setPulsedSetKey((curr) =>
                                                curr === setKey ? null : curr
                                              ),
                                            520
                                          );
                                        }
                                        onToggleSet(
                                          activeDivision.id,
                                          exercise.id,
                                          setItem.setNumber
                                        );
                                      }}
                                      className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 md:hidden ${setItem.completed
                                        ? `border-[#DC2626] bg-[#DC2626] text-white shadow-[0_0_14px_rgba(220,38,38,0.48)] ${isPulsing ? 'animate-check-pulse' : ''
                                        }`
                                        : 'border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:border-white/25'
                                        }`}
                                    >
                                      <Check className="h-4 w-4" strokeWidth={2.7} />
                                    </motion.button>
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex items-center justify-between pt-1">
                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.96 }}
                                onClick={() => {
                                  triggerHaptic(8);
                                  onAddSet(activeDivision.id, exercise.id);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FAFAFA] hover:text-white"
                              >
                                <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                                Adicionar série
                              </motion.button>

                              <motion.button
                                type="button"
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  triggerHaptic(10);
                                  onStartRestTimer(exercise.restSeconds, exercise.name);
                                }}
                                className="font-numeric inline-flex items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-3 py-1.5 text-[11px] font-medium text-[#FAFAFA] md:hidden"
                              >
                                <Timer className="h-3.5 w-3.5 text-[#DC2626]" />
                                {exercise.restSeconds}s
                              </motion.button>
                              <span className="font-numeric hidden items-center gap-1.5 text-[11px] text-[#A1A1AA] md:inline-flex">
                                <Clock className="h-3.5 w-3.5 text-[#DC2626]" />
                                Descanso sugerido: {exercise.restSeconds}s
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>

            {/* Nota + Botão "Finalizar Treino" (Exclusivo Mobile / App Android) */}
            <SpotlightCard accent="crimson" className="p-5 md:hidden">
              <label
                htmlFor="session-notes"
                className="block text-xs font-medium text-[#A1A1AA]"
              >
                Observação do treino (opcional)
              </label>
              <input
                id="session-notes"
                type="text"
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                placeholder="Ex.: Subi +2 kg no supino inclinado, execução firme"
                maxLength={240}
                className="mt-2.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626]/65 focus:outline-none"
              />

              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                disabled={sessionStats.completedSets === 0}
                onClick={() => {
                  triggerHaptic(14);
                  setConfirmFinishOpen(true);
                }}
                className="btn-crimson-accent mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold disabled:opacity-45"
              >
                <CheckCircle2 className="h-4 w-4" />
                {sessionStats.completedSets === 0
                  ? 'Marque ao menos 1 série para finalizar'
                  : `Finalizar Treino ${activeDivision.code}`}
              </motion.button>
            </SpotlightCard>

            <ConsultancyCtaCard
              studentName={profile.displayName}
              studentGoal={profile.goal}
              compact
              onRequestPersonalizedWorkout={() => onOpenWorkoutManager('request_ej')}
              onTrackWhatsAppClick={onTrackWhatsAppClick}
            />
          </motion.div>
        ) : viewMode === 'history' ? (
          <motion.div
            key="training-history"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
          >
            <HistoryView history={history} />
          </motion.div>
        ) : (
          <motion.div
            key="training-evolution"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
          >
            <EvolutionView
              profile={profile}
              history={history}
              weightEntries={weightEntries}
              bioAssessments={bioAssessments}
              photos={evolutionPhotos}
              onAddWeightEntry={onAddWeightEntry}
              onAddBioimpedance={onAddBioimpedance}
              onAddPhoto={onAddEvolutionPhoto}
              onDeletePhoto={onDeleteEvolutionPhoto}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal de Confirmação antes de Finalizar Treino */}
      <AnimatePresence>
        {confirmFinishOpen && activeDivision && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setConfirmFinishOpen(false)}
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.96 }}
              transition={SPRING_SHEET}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface w-full max-w-sm space-y-5 rounded-3xl border-[#DC2626]/35 p-5"
            >
              <div>
                <p className="text-xs font-medium text-[#DC2626]">
                  Confirmar finalização
                </p>
                <h3 className="mt-1 text-lg font-semibold text-white">
                  Finalizar Treino {activeDivision.code}?
                </h3>
                <p className="prose-reading mt-2 text-xs text-[#A1A1AA]">
                  Vamos registrar{' '}
                  <strong className="font-numeric text-white">
                    {sessionStats.completedSets} séries
                  </strong>{' '}
                  (
                  <strong className="font-numeric text-white">
                    {sessionStats.volumeKg.toLocaleString('pt-BR')} kg
                  </strong>
                  ) em{' '}
                  <strong className="font-numeric text-white">
                    {formatHms(Math.max(60, sessionElapsedSeconds))}
                  </strong>{' '}
                  no seu histórico.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setConfirmFinishOpen(false)}
                  className="btn-metallic-secondary rounded-xl py-2.5 text-xs font-medium"
                >
                  Continuar
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={savingSession}
                  onClick={() => void handleConfirmFinish()}
                  className="btn-crimson-accent rounded-xl py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  {savingSession ? 'Salvando...' : 'Confirmar'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
