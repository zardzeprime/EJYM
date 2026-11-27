import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  History,
  Info,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Timer,
  TrendingUp,
  X,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import type {
  BodyWeightEntry,
  ExerciseItem,
  WorkoutDivision,
  WorkoutSessionLog,
} from '../../types/app.ts';
import { triggerHaptic } from '../../lib/integrations.ts';

interface TrainingTabProps {
  divisions: WorkoutDivision[];
  activeDivisionId: string;
  workoutLogs: WorkoutSessionLog[];
  weightEntries: BodyWeightEntry[];
  currentWeightKg: number;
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
  onCompleteSession: (division: WorkoutDivision, notes: string) => Promise<void>;
  onCreateDivision: (division: WorkoutDivision) => void;
  onAddWeightEntry: (weightKg: number, note: string) => void;
  onStartRestTimer: (seconds: number, label: string) => void;
}

export function TrainingTab({
  divisions,
  activeDivisionId,
  workoutLogs,
  weightEntries,
  currentWeightKg,
  onSelectDivision,
  onToggleSet,
  onUpdateSetLoad,
  onAddSet,
  onResetDivisionSets,
  onCompleteSession,
  onCreateDivision,
  onAddWeightEntry,
  onStartRestTimer,
}: TrainingTabProps) {
  const [viewMode, setViewMode] = useState<'workout' | 'history'>('workout');
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [sessionNotes, setSessionNotes] = useState('');
  const [savingSession, setSavingSession] = useState(false);

  // Modal de nova ficha
  const [showNewModal, setShowNewModal] = useState(false);
  const [newCode, setNewCode] = useState('D');
  const [newTitle, setNewTitle] = useState('');
  const [newFocus, setNewFocus] = useState('Hipertrofia Personalizada');
  const [newExerciseText, setNewExerciseText] = useState(
    'Desenvolvimento Halteres | Ombros | 4 | 10-12 | 20\nElevação Frontal Cabo | Deltoide Anterior | 3 | 12-15 | 12'
  );

  // Registro rápido de peso na aba evolução
  const [weightInput, setWeightInput] = useState(currentWeightKg.toFixed(1));
  const [weightNote, setWeightNote] = useState('');

  const activeDivision =
    divisions.find((d) => d.id === activeDivisionId) ?? divisions[0];

  // Primeiro exercício ainda incompleto abre automaticamente caso nenhum tenha sido clicado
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

  const handleFinishWorkout = async () => {
    if (!activeDivision || savingSession) return;
    setSavingSession(true);
    triggerHaptic(22);
    try {
      await onCompleteSession(activeDivision, sessionNotes.trim());
      setSessionNotes('');
    } finally {
      setSavingSession(false);
    }
  };

  const handleCreateCustomDivision = () => {
    const cleanTitle = newTitle.trim() || `Treino ${newCode.trim() || 'D'} Personalizado`;
    const parsedExercises: ExerciseItem[] = newExerciseText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const parts = line.split('|').map((p) => p.trim());
        const name = parts[0] || `Exercício ${idx + 1}`;
        const muscleGroup = parts[1] || 'Grupo Principal';
        const setsCount = Math.min(8, Math.max(1, Number(parts[2]) || 3));
        const targetReps = parts[3] || '10–12';
        const loadKg = Math.max(0, Number(parts[4]) || 20);

        return {
          id: `custom-ex-${Date.now()}-${idx}`,
          name,
          muscleGroup,
          restSeconds: 75,
          tempo: '3-0-1-0',
          biomechanicsCue:
            'Execute com postura estabilizada e fase excêntrica controlada (2–3s).',
          sets: Array.from({ length: setsCount }, (_, i) => ({
            setNumber: i + 1,
            targetReps,
            loadKg,
            completed: false,
          })),
        };
      });

    if (parsedExercises.length === 0) return;

    const created: WorkoutDivision = {
      id: `div-custom-${Date.now()}`,
      code: (newCode.trim().slice(0, 2) || 'D').toUpperCase(),
      title: cleanTitle,
      focus: newFocus.trim() || 'Periodização Personalizada',
      estimatedMinutes: Math.max(30, parsedExercises.length * 10),
      prescribedBy: 'Prescrição Customizada · EJ App',
      exercises: parsedExercises,
    };

    onCreateDivision(created);
    setShowNewModal(false);
    setNewTitle('');
    setExpandedExId(created.exercises[0]?.id ?? null);
  };

  return (
    <div className="space-y-4 pb-8">
      {/* Sub-navegação: Ficha Atual vs Evolução & Histórico */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
            Periodização &amp; Performance
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Treinamento
          </h1>
        </div>

        <div className="flex rounded-xl border border-[#26262E] bg-[#121216] p-1">
          <button
            type="button"
            onClick={() => setViewMode('workout')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              viewMode === 'workout'
                ? 'bg-[#991B1B]/30 text-white border border-[#DC2626]/50'
                : 'text-[#9CA3AF]'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5" />
            Ficha
          </button>
          <button
            type="button"
            onClick={() => setViewMode('history')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-colors ${
              viewMode === 'history'
                ? 'bg-[#991B1B]/30 text-white border border-[#DC2626]/50'
                : 'text-[#9CA3AF]'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Evolução
          </button>
        </div>
      </div>

      {viewMode === 'workout' && activeDivision ? (
        <>
          {/* Seletor Horizontal de Divisões (Treino A, B, C, + Novo) */}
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
                  className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-all active:scale-95 ${
                    selected
                      ? 'border-[#DC2626]/75 bg-[#991B1B]/20 text-white shadow-[0_0_16px_rgba(153,27,27,0.22)]'
                      : 'border-[#26262E] bg-[#121216] text-[#9CA3AF]'
                  }`}
                >
                  <div className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider">
                    Treino {div.code}
                  </div>
                  <div className="max-w-[125px] truncate text-xs font-semibold text-white">
                    {div.title.split('•')[0]}
                  </div>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="flex h-[54px] shrink-0 items-center gap-1 rounded-xl border border-dashed border-[#26262E] bg-[#121216]/60 px-3 text-xs font-medium text-[#D1D5DB] active:scale-95"
            >
              <Plus className="h-4 w-4 text-[#DC2626]" />
              Nova
            </button>
          </div>

          {/* Resumo da Sessão Ativa */}
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                  Treino {activeDivision.code} · {activeDivision.title}
                </h2>
                <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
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
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#26262E] bg-[#0A0A0C] px-2.5 text-[11px] font-medium text-[#D1D5DB] active:scale-95"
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
                  aria-label="Desmarcar séries desta ficha"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF] hover:text-white active:scale-95"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="mt-3.5">
              <div className="flex items-center justify-between font-[family-name:var(--font-mono)] text-[11px]">
                <span className="text-[#D1D5DB] tabular-nums">
                  {sessionStats.completedSets}/{sessionStats.totalSets} séries concluídas
                </span>
                <span className="text-[#9CA3AF] tabular-nums">
                  Vol: {sessionStats.volumeKg.toLocaleString('pt-BR')} kg
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#26262E]">
                <motion.div
                  initial={false}
                  animate={{ width: `${sessionStats.progressPct}%` }}
                  transition={{ duration: 0.3 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FFFFFF]/90"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* Lista Interativa de Exercícios */}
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
                    allDone
                      ? 'border-[#DC2626]/55 bg-[#121216]/95'
                      : 'border-[#26262E]'
                  }`}
                >
                  {/* Cabeçalho do Exercício */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedExId((prev) =>
                        prev === exercise.id ? '' : exercise.id
                      )
                    }
                    className="flex w-full items-center justify-between gap-2.5 p-3.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border font-[family-name:var(--font-mono)] text-xs font-bold ${
                          allDone
                            ? 'border-[#DC2626] bg-[#991B1B]/35 text-white'
                            : 'border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB]'
                        }`}
                      >
                        {allDone ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          String(exIndex + 1).padStart(2, '0')
                        )}
                      </span>

                      <div className="min-w-0">
                        <h3 className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
                          {exercise.name}
                        </h3>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#9CA3AF]">
                          <span>{exercise.muscleGroup}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px]">
                            <Clock className="h-3 w-3 text-[#DC2626]" />
                            {exercise.restSeconds}s
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`rounded-md border px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] tabular-nums ${
                          allDone
                            ? 'border-[#DC2626]/60 bg-[#991B1B]/25 text-white'
                            : 'border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB]'
                        }`}
                      >
                        {doneCount}/{exercise.sets.length}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 text-[#9CA3AF]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#9CA3AF]" />
                      )}
                    </div>
                  </button>

                  {/* Corpo Expansível: Dica Biomecânica + Checkboxes de Séries */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden border-t border-[#26262E]/80"
                      >
                        <div className="space-y-3 p-3.5">
                          {/* Dica Biomecânica EJ */}
                          <div className="flex items-start gap-2 rounded-xl border border-[#26262E] bg-[#0A0A0C]/90 p-2.5">
                            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                            <div className="text-[11px] leading-relaxed text-[#D1D5DB]">
                              <span className="font-semibold text-white">
                                Biomecânica ({exercise.tempo}):{' '}
                              </span>
                              {exercise.biomechanicsCue}
                            </div>
                          </div>

                          {/* Cabeçalho da tabela de séries */}
                          <div className="grid grid-cols-[36px_1fr_118px_42px] items-center gap-2 px-1 font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#9CA3AF]">
                            <span>Série</span>
                            <span>Alvo</span>
                            <span className="text-center">Carga (kg)</span>
                            <span className="text-center">OK</span>
                          </div>

                          {/* Linhas de Séries */}
                          <div className="space-y-2">
                            {exercise.sets.map((setItem) => (
                              <motion.div
                                key={setItem.setNumber}
                                layout
                                className={`grid grid-cols-[36px_1fr_118px_42px] items-center gap-2 rounded-xl border px-2 py-2 transition-colors ${
                                  setItem.completed
                                    ? 'border-[#DC2626]/50 bg-[#991B1B]/14'
                                    : 'border-[#26262E] bg-[#0A0A0C]/75'
                                }`}
                              >
                                <span className="text-center font-[family-name:var(--font-mono)] text-xs font-semibold text-[#D1D5DB]">
                                  #{setItem.setNumber}
                                </span>

                                <span className="truncate font-[family-name:var(--font-mono)] text-xs text-white">
                                  {setItem.targetReps}
                                  <span className="ml-1 text-[10px] text-[#9CA3AF]">
                                    reps
                                  </span>
                                </span>

                                {/* Controle rápido de carga */}
                                <div className="flex items-center justify-between rounded-lg border border-[#26262E] bg-[#121216] p-0.5">
                                  <button
                                    type="button"
                                    aria-label="Reduzir carga"
                                    onClick={() => {
                                      triggerHaptic(6);
                                      onUpdateSetLoad(
                                        activeDivision.id,
                                        exercise.id,
                                        setItem.setNumber,
                                        Math.max(0, Number((setItem.loadKg - 2.5).toFixed(1)))
                                      );
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:text-white active:scale-90"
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
                                    className="w-12 bg-transparent text-center font-[family-name:var(--font-mono)] text-xs font-semibold tabular-nums text-white focus:outline-none"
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
                                    className="flex h-7 w-7 items-center justify-center rounded-md text-[#9CA3AF] hover:text-white active:scale-90"
                                  >
                                    <Plus className="h-3 w-3" />
                                  </button>
                                </div>

                                {/* Checkbox tátil interativo */}
                                <motion.button
                                  type="button"
                                  whileTap={{ scale: 0.84 }}
                                  aria-pressed={setItem.completed}
                                  aria-label={`Marcar série ${setItem.setNumber} concluída`}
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
                                      : 'border-[#26262E] bg-[#121216] text-[#9CA3AF] hover:border-white/35'
                                  }`}
                                >
                                  <Check className="h-4 w-4" strokeWidth={2.8} />
                                </motion.button>
                              </motion.div>
                            ))}
                          </div>

                          {/* Rodapé do exercício: + Série e iniciar descanso manual */}
                          <div className="flex items-center justify-between pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(8);
                                onAddSet(activeDivision.id, exercise.id);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D1D5DB] hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                              Adicionar série
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(10);
                                onStartRestTimer(
                                  exercise.restSeconds,
                                  exercise.name
                                );
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#26262E] bg-[#0A0A0C] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1D5DB] active:scale-95"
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

          {/* Observação e Botão de Concluir Sessão */}
          <SpotlightCard className="p-4">
            <label
              htmlFor="session-notes"
              className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]"
            >
              Nota de Evolução da Sessão (opcional)
            </label>
            <input
              id="session-notes"
              type="text"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="Ex.: Subi +2kg no supino inclinado, execução limpa"
              maxLength={240}
              className="mt-2 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2.5 text-sm text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
            />

            <button
              type="button"
              disabled={savingSession || sessionStats.completedSets === 0}
              onClick={handleFinishWorkout}
              className="btn-metallic-primary mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-45"
            >
              <CheckCircle2 className="h-4 w-4" />
              {savingSession
                ? 'Registrando evolução...'
                : sessionStats.completedSets === 0
                  ? 'Marque ao menos 1 série para concluir'
                  : `Concluir Treino ${activeDivision.code} (${sessionStats.completedSets} séries)`}
            </button>
          </SpotlightCard>
        </>
      ) : (
        /* Sub-visão: Histórico de Treinos & Registro de Peso */
        <div className="space-y-4">
          {/* Registro Rápido de Peso */}
          <SpotlightCard className="p-4">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#DC2626]" />
              <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                Registrar Peso Corporal
              </h2>
            </div>

            <div className="mt-3 grid grid-cols-[100px_1fr] gap-2">
              <input
                type="number"
                inputMode="decimal"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                aria-label="Peso atual em kg"
                className="rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2.5 font-[family-name:var(--font-mono)] text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
              <input
                type="text"
                value={weightNote}
                onChange={(e) => setWeightNote(e.target.value)}
                placeholder="Nota rápida (ex.: jejum)"
                className="rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2.5 text-sm text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const parsed = parseFloat(weightInput.replace(',', '.'));
                if (!Number.isFinite(parsed) || parsed < 25 || parsed > 260) return;
                triggerHaptic(12);
                onAddWeightEntry(parsed, weightNote.trim() || 'Registro no app');
                setWeightNote('');
              }}
              className="btn-metallic-secondary mt-2.5 w-full rounded-xl py-2.5 text-xs font-semibold"
            >
              Salvar Medição de Peso
            </button>
          </SpotlightCard>

          {/* Lista de Sessões Concluídas */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                Sessões Concluídas ({workoutLogs.length})
              </p>
              <TrendingUp className="h-3.5 w-3.5 text-[#DC2626]" />
            </div>

            {workoutLogs.map((log) => (
              <div
                key={log.id}
                className="glass-surface rounded-2xl p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-[#DC2626]/45 bg-[#991B1B]/20 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-white">
                        TREINO {log.divisionCode}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]">
                        {log.dateIso}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                      {log.divisionTitle}
                    </h3>
                  </div>

                  <span className="font-[family-name:var(--font-mono)] text-[11px] font-semibold tabular-nums text-[#D1D5DB]">
                    {log.totalVolumeKg.toLocaleString('pt-BR')} kg
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#9CA3AF]">
                  <span>
                    {log.completedSets}/{log.totalSets} séries
                  </span>
                  <span>·</span>
                  <span>{log.durationMinutes} min</span>
                  <span>·</span>
                  <span className={log.synced ? 'text-[#D1D5DB]' : 'text-[#9CA3AF]'}>
                    {log.synced ? 'Supabase OK' : 'Local'}
                  </span>
                </div>

                {log.notes && (
                  <p className="mt-2 rounded-lg border border-[#26262E] bg-[#0A0A0C]/75 px-2.5 py-1.5 text-[11px] text-[#D1D5DB]">
                    {log.notes}
                  </p>
                )}

                {log.exerciseSnapshots.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {log.exerciseSnapshots.slice(0, 3).map((snap) => (
                      <span
                        key={snap.exerciseId}
                        className="rounded-md border border-[#26262E] bg-[#0A0A0C] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]"
                      >
                        {snap.exerciseName.split(' ').slice(0, 2).join(' ')}:{' '}
                        <strong className="text-white">{snap.maxLoadKg}kg</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Histórico de Peso */}
          {weightEntries.length > 0 && (
            <div className="space-y-2">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                Histórico de Peso
              </p>
              <div className="glass-surface divide-y divide-[#26262E] rounded-2xl">
                {[...weightEntries].reverse().slice(0, 6).map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#9CA3AF]">
                        {entry.dateIso}
                      </span>
                      {entry.note && (
                        <p className="text-[11px] text-[#D1D5DB]">{entry.note}</p>
                      )}
                    </div>
                    <span className="font-[family-name:var(--font-mono)] font-bold tabular-nums text-white">
                      {entry.weightKg.toFixed(1)} kg
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Criar Nova Divisão */}
      <AnimatePresence>
        {showNewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm sm:items-center"
            onClick={() => setShowNewModal(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface w-full max-w-md rounded-2xl p-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                  Nova Divisão de Treino
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#26262E] text-[#9CA3AF]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="grid grid-cols-[72px_1fr] gap-2">
                  <input
                    type="text"
                    maxLength={2}
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="D"
                    className="rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-center font-[family-name:var(--font-mono)] text-sm uppercase text-white focus:border-[#DC2626]/70 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ex.: Ombros, Braços & Core"
                    className="rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-sm text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={newFocus}
                  onChange={(e) => setNewFocus(e.target.value)}
                  placeholder="Objetivo do ciclo"
                  className="w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
                />

                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                    Exercícios (Nome | Grupo | Séries | Reps | Carga)
                  </label>
                  <textarea
                    rows={4}
                    value={newExerciseText}
                    onChange={(e) => setNewExerciseText(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] p-2.5 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCreateCustomDivision}
                  className="btn-metallic-primary w-full rounded-xl py-2.5 text-xs font-bold"
                >
                  Salvar Nova Ficha
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
