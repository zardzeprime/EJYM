import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Dumbbell,
  Flame,
  Plus,
  Scale,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard.tsx';
import { getTodayIso } from '../data/defaultData.ts';
import { SPRING_NATIVE, triggerHaptic } from '../lib/integrations.ts';
import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  UserProfile,
  WorkoutHistoryEntry,
} from '../types/app.ts';

interface EvolutionViewProps {
  profile: UserProfile;
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  bioAssessments: BioimpedanceAssessment[];
  onAddWeightEntry: (weightKg: number, note: string, dateIso?: string) => void;
  onAddBioimpedance: (
    assessment: Omit<BioimpedanceAssessment, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
}

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getMonthShortLabel(date: Date): string {
  const s = date.toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatDateBr(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatDelta(
  prev: number,
  curr: number,
  unit: string,
  preferLower = false
): { text: string; pctText: string; positive: boolean; neutral: boolean } {
  const diff = Number((curr - prev).toFixed(1));
  const pct = prev > 0 ? Number(((diff / prev) * 100).toFixed(1)) : 0;
  const sign = diff > 0 ? '+' : '';
  const neutral = Math.abs(diff) < 0.05;
  const positive = preferLower ? diff < 0 : diff > 0;
  return {
    text: `${sign}${diff.toFixed(1).replace('.', ',')} ${unit}`,
    pctText: `${sign}${pct.toFixed(1).replace('.', ',')}%`,
    positive,
    neutral,
  };
}

/**
 * Tela 2 dedicada: EVOLUÇÃO (Comparativo Mês a Mês + Bioimpedância Avançada)
 */
export function EvolutionView({
  profile,
  history,
  weightEntries,
  bioAssessments,
  onAddWeightEntry,
  onAddBioimpedance,
}: EvolutionViewProps) {
  const [level, setLevel] = useState<'basic' | 'bio'>('basic');

  // Formulário "+ Registrar Peso Atual"
  const [weightFormOpen, setWeightFormOpen] = useState(false);
  const [weightInput, setWeightInput] = useState(profile.currentWeightKg.toFixed(1));
  const [weightDate, setWeightDate] = useState(getTodayIso());
  const [weightNote, setWeightNote] = useState('');

  // Formulário "+ Nova Bioimpedância"
  const [bioFormOpen, setBioFormOpen] = useState(false);
  const [bioDate, setBioDate] = useState(getTodayIso());
  const [bioWeight, setBioWeight] = useState(profile.currentWeightKg.toFixed(1));
  const [bioFatPct, setBioFatPct] = useState('16.0');
  const [bioMuscleKg, setBioMuscleKg] = useState('37.0');
  const [bioWaterPct, setBioWaterPct] = useState('59.5');
  const [bioVisceral, setBioVisceral] = useState('5');
  const [bioBmr, setBioBmr] = useState(String(profile.tmbCalories ?? 1820));
  const [bioNotes, setBioNotes] = useState('');
  const [savingBio, setSavingBio] = useState(false);

  // Chaves Mês Atual vs Mês Passado
  const { currMonthKey, prevMonthKey, currMonthLabel, prevMonthLabel } = useMemo(() => {
    const now = new Date();
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    return {
      currMonthKey: getMonthKey(now),
      prevMonthKey: getMonthKey(prev),
      currMonthLabel: getMonthShortLabel(now),
      prevMonthLabel: getMonthShortLabel(prev),
    };
  }, []);

  // Lista única de exercícios registrados no histórico para seletor de evolução de cargas
  const exerciseNames = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of history) {
      for (const snap of entry.exerciseSnapshots) {
        if (snap.maxLoadKg > 0) {
          counts.set(snap.exerciseName, (counts.get(snap.exerciseName) ?? 0) + 1);
        }
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
  }, [history]);

  const [selectedExercise, setSelectedExercise] = useState<string>(
    () => exerciseNames[0] ?? ''
  );

  const activeExerciseName = exerciseNames.includes(selectedExercise)
    ? selectedExercise
    : exerciseNames[0] ?? '';

  // 1. Comparativo de Carga por Exercício (Mês Passado vs Mês Atual)
  const exerciseComparison = useMemo(() => {
    if (!activeExerciseName) return null;
    const prevLoads: number[] = [];
    const currLoads: number[] = [];

    for (const entry of history) {
      for (const snap of entry.exerciseSnapshots) {
        if (snap.exerciseName !== activeExerciseName || snap.maxLoadKg <= 0) continue;
        if (entry.dateIso.startsWith(currMonthKey)) {
          currLoads.push(snap.maxLoadKg);
        } else if (entry.dateIso.startsWith(prevMonthKey)) {
          prevLoads.push(snap.maxLoadKg);
        }
      }
    }

    const prevMax = prevLoads.length > 0 ? Math.max(...prevLoads) : null;
    const currMax = currLoads.length > 0 ? Math.max(...currLoads) : null;
    const prevAvg =
      prevLoads.length > 0
        ? Number((prevLoads.reduce((a, b) => a + b, 0) / prevLoads.length).toFixed(1))
        : null;
    const currAvg =
      currLoads.length > 0
        ? Number((currLoads.reduce((a, b) => a + b, 0) / currLoads.length).toFixed(1))
        : null;

    return { prevMax, currMax, prevAvg, currAvg };
  }, [activeExerciseName, history, currMonthKey, prevMonthKey]);

  // 2. Comparativo de Peso Corporal (Mês Passado vs Mês Atual)
  const weightComparison = useMemo(() => {
    const sorted = [...weightEntries].sort((a, b) => a.dateIso.localeCompare(b.dateIso));
    const prevEntries = sorted.filter((w) => w.dateIso.startsWith(prevMonthKey));
    const currEntries = sorted.filter((w) => w.dateIso.startsWith(currMonthKey));

    const prevWeight =
      prevEntries.length > 0
        ? prevEntries[prevEntries.length - 1].weightKg
        : sorted.length >= 2
          ? sorted[0].weightKg
          : null;
    const currWeight =
      currEntries.length > 0
        ? currEntries[currEntries.length - 1].weightKg
        : sorted.length > 0
          ? sorted[sorted.length - 1].weightKg
          : profile.currentWeightKg;

    return { prevWeight, currWeight, recentEntries: [...sorted].reverse().slice(0, 6) };
  }, [weightEntries, prevMonthKey, currMonthKey, profile.currentWeightKg]);

  // 3. Volume Total Mensal & Quantidade de Treinos (Mês Passado vs Mês Atual)
  const volumeComparison = useMemo(() => {
    const prevList = history.filter((h) => h.dateIso.startsWith(prevMonthKey));
    const currList = history.filter((h) => h.dateIso.startsWith(currMonthKey));
    const prevVolKg = prevList.reduce((acc, h) => acc + h.totalVolumeKg, 0);
    const currVolKg = currList.reduce((acc, h) => acc + h.totalVolumeKg, 0);
    return {
      prevVolKg,
      currVolKg,
      prevCount: prevList.length,
      currCount: currList.length,
    };
  }, [history, prevMonthKey, currMonthKey]);

  // Bioimpedância ordenada da mais recente para a mais antiga
  const sortedBio = useMemo(
    () => [...bioAssessments].sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
    [bioAssessments]
  );

  const [compareNewId, setCompareNewId] = useState<string>(sortedBio[0]?.id ?? '');
  const [compareOldId, setCompareOldId] = useState<string>(sortedBio[1]?.id ?? '');

  const latestBio =
    sortedBio.find((b) => b.id === compareNewId) ?? sortedBio[0] ?? null;
  const previousBio =
    sortedBio.find((b) => b.id === compareOldId && b.id !== latestBio?.id) ??
    sortedBio.find((b) => b.id !== latestBio?.id) ??
    null;

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(weightInput.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed < 25 || parsed > 260) return;
    triggerHaptic(14);
    onAddWeightEntry(parsed, weightNote.trim() || 'Registro mensal EGYM', weightDate);
    setWeightNote('');
    setWeightFormOpen(false);
  };

  const handleSaveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(bioWeight.replace(',', '.'));
    const bf = parseFloat(bioFatPct.replace(',', '.'));
    const muscle = parseFloat(bioMuscleKg.replace(',', '.'));
    const water = parseFloat(bioWaterPct.replace(',', '.'));
    const visceral = parseFloat(bioVisceral.replace(',', '.')) || 0;
    const bmr = parseInt(bioBmr, 10) || 0;

    if (!Number.isFinite(w) || !Number.isFinite(bf) || w < 25 || bf < 2) return;

    const fatMassKg = Number(((w * bf) / 100).toFixed(1));
    const leanMassKg = Number((w - fatMassKg).toFixed(1));

    setSavingBio(true);
    triggerHaptic(14);
    try {
      await onAddBioimpedance({
        clientKey: profile.id,
        alunoNome: profile.displayName,
        dateIso: bioDate,
        weightKg: Number(w.toFixed(1)),
        bodyFatPct: Number(bf.toFixed(1)),
        fatMassKg,
        leanMassKg,
        skeletalMuscleKg: Number.isFinite(muscle)
          ? Number(muscle.toFixed(1))
          : Number((leanMassKg * 0.56).toFixed(1)),
        bodyWaterPct: Number.isFinite(water) ? Number(water.toFixed(1)) : 58.5,
        visceralFat: Number(visceral.toFixed(1)),
        bmrKcal: bmr,
        trainerNotes: bioNotes.trim() || undefined,
        recordedBy: profile.role === 'PROFISSIONAL' ? 'treinador' : 'aluno',
      });
      setBioNotes('');
      setBioFormOpen(false);
    } finally {
      setSavingBio(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Seletor 2 Níveis: Básico (Mês a Mês) vs Avançado (Bioimpedância) */}
      <div className="relative grid grid-cols-2 rounded-2xl border border-white/[0.08] bg-[#111115] p-1">
        {(
          [
            { id: 'basic' as const, label: 'Mês a Mês', icon: TrendingUp },
            { id: 'bio' as const, label: 'Bioimpedância', icon: Activity },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = level === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                setLevel(item.id);
              }}
              className="relative flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold"
            >
              {active && (
                <motion.span
                  layoutId="evolution-level-pill"
                  transition={SPRING_NATIVE}
                  className="absolute inset-0 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/25"
                />
              )}
              <span
                className={`relative z-10 flex items-center gap-1.5 ${
                  active ? 'text-white' : 'text-[#A1A1AA]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* ===================== NÍVEL 1: COMPARATIVO BÁSICO (MÊS PASSADO VS MÊS ATUAL) ===================== */}
      {level === 'basic' && (
        <div className="space-y-4">
          {/* 1. Evolução de Cargas por Exercício */}
          <SpotlightCard accent="crimson" className="space-y-3.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-[#DC2626]" />
                <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  Evolução de Cargas
                </h2>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                {prevMonthLabel} vs {currMonthLabel}
              </span>
            </div>

            {exerciseNames.length > 0 ? (
              <>
                <select
                  value={activeExerciseName}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  aria-label="Selecionar exercício para comparar carga"
                  className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs font-semibold text-white focus:border-[#DC2626]/70 focus:outline-none"
                >
                  {exerciseNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                {exerciseComparison && (
                  <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3.5">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                      <div>
                        <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                          Mês Passado ({prevMonthLabel})
                        </span>
                        <span className="mt-1 block font-[family-name:var(--font-display)] text-xl font-bold tabular-nums text-[#A1A1AA]">
                          {exerciseComparison.prevMax !== null
                            ? `${exerciseComparison.prevMax} kg`
                            : '—'}
                        </span>
                      </div>

                      <ArrowRight className="h-4 w-4 text-[#DC2626]" />

                      <div>
                        <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#FAFAFA]">
                          Mês Atual ({currMonthLabel})
                        </span>
                        <span className="mt-1 block font-[family-name:var(--font-display)] text-xl font-bold tabular-nums text-white">
                          {exerciseComparison.currMax !== null
                            ? `${exerciseComparison.currMax} kg`
                            : '—'}
                        </span>
                      </div>
                    </div>

                    {exerciseComparison.prevMax !== null &&
                      exerciseComparison.currMax !== null &&
                      (() => {
                        const d = formatDelta(
                          exerciseComparison.prevMax,
                          exerciseComparison.currMax,
                          'kg'
                        );
                        return (
                          <div className="mt-3 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-2.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold ${
                                d.positive
                                  ? 'border-emerald-500/45 bg-emerald-950/40 text-emerald-300'
                                  : d.neutral
                                    ? 'border-white/10 bg-[#18181E] text-[#A1A1AA]'
                                    : 'border-[#DC2626]/50 bg-[#991B1B]/25 text-red-200'
                              }`}
                            >
                              {d.positive ? (
                                <TrendingUp className="h-3 w-3" />
                              ) : (
                                <TrendingDown className="h-3 w-3" />
                              )}
                              {d.text} ({d.pctText})
                            </span>
                          </div>
                        );
                      })()}
                  </div>
                )}
              </>
            ) : (
              <p className="text-xs text-[#A1A1AA]">
                Finalize treinos com cargas registradas para comparar sua progressão mês a mês.
              </p>
            )}
          </SpotlightCard>

          {/* 2. Evolução de Peso Corporal (Mês Passado vs Mês Atual + Botão Registrar) */}
          <SpotlightCard className="space-y-3.5 p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#DC2626]" />
                <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  Peso Corporal
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setWeightInput(profile.currentWeightKg.toFixed(1));
                  setWeightDate(getTodayIso());
                  setWeightFormOpen((v) => !v);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 py-1.5 text-[11px] font-bold text-white active:scale-95"
              >
                <Plus className="h-3.5 w-3.5" />
                Registrar Peso Atual
              </button>
            </div>

            <div className="rounded-2xl border border-white/[0.08] bg-[#09090B] p-3.5">
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                <div>
                  <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Mês Passado
                  </span>
                  <span className="mt-1 block font-[family-name:var(--font-display)] text-xl font-bold tabular-nums text-[#A1A1AA]">
                    {weightComparison.prevWeight !== null
                      ? `${weightComparison.prevWeight.toFixed(1).replace('.', ',')} kg`
                      : '—'}
                  </span>
                </div>

                <ArrowRight className="h-4 w-4 text-[#DC2626]" />

                <div>
                  <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#FAFAFA]">
                    Mês Atual
                  </span>
                  <span className="mt-1 block font-[family-name:var(--font-display)] text-xl font-bold tabular-nums text-white">
                    {weightComparison.currWeight.toFixed(1).replace('.', ',')} kg
                  </span>
                </div>
              </div>

              {weightComparison.prevWeight !== null &&
                (() => {
                  const d = formatDelta(
                    weightComparison.prevWeight,
                    weightComparison.currWeight,
                    'kg'
                  );
                  return (
                    <div className="mt-2.5 flex items-center justify-center gap-2 border-t border-white/[0.07] pt-2.5">
                      <span className="rounded-full border border-white/[0.1] bg-[#18181E] px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] font-bold text-white">
                        Variação: {d.text} ({d.pctText})
                      </span>
                    </div>
                  );
                })()}
            </div>

            {/* Formulário Inline "+ Registrar Peso Atual" */}
            <AnimatePresence>
              {weightFormOpen && (
                <motion.form
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={SPRING_NATIVE}
                  onSubmit={handleSaveWeight}
                  className="overflow-hidden"
                >
                  <div className="space-y-2.5 rounded-2xl border border-[#DC2626]/40 bg-[#09090B] p-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                          Peso (kg)
                        </label>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="0.1"
                          required
                          value={weightInput}
                          onChange={(e) => setWeightInput(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#111115] px-3 py-2 font-[family-name:var(--font-mono)] text-sm text-white focus:border-[#DC2626] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                          Data
                        </label>
                        <input
                          type="date"
                          value={weightDate}
                          onChange={(e) => setWeightDate(e.target.value)}
                          className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#111115] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626] focus:outline-none"
                        />
                      </div>
                    </div>

                    <input
                      type="text"
                      value={weightNote}
                      onChange={(e) => setWeightNote(e.target.value)}
                      placeholder="Nota rápida (ex.: em jejum pela manhã)"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#111115] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626] focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setWeightFormOpen(false)}
                        className="btn-metallic-secondary rounded-xl py-2 text-xs font-semibold"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="btn-crimson-accent rounded-xl py-2 text-xs font-bold"
                      >
                        Salvar Peso
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Últimas medições */}
            {weightComparison.recentEntries.length > 0 && (
              <div className="space-y-1.5">
                {weightComparison.recentEntries.slice(0, 4).map((w) => (
                  <div
                    key={w.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#09090B]/70 px-3 py-2 text-xs"
                  >
                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#A1A1AA]">
                      {formatDateBr(w.dateIso)}
                      {w.note ? ` · ${w.note}` : ''}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] font-bold text-white">
                      {w.weightKg.toFixed(1).replace('.', ',')} kg
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>

          {/* 3. Volume Total Mensal (Toneladas & Total de Treinos) */}
          <SpotlightCard className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-[#DC2626]" />
              <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                Volume Total Mensal
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
                <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Toneladas ({prevMonthLabel} → {currMonthLabel})
                </span>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-white">
                  {(volumeComparison.prevVolKg / 1000).toFixed(1)}t →{' '}
                  <span className="text-[#DC2626]">
                    {(volumeComparison.currVolKg / 1000).toFixed(1)}t
                  </span>
                </p>
                {volumeComparison.prevVolKg > 0 && (
                  <span className="mt-1 block font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                    {
                      formatDelta(
                        volumeComparison.prevVolKg / 1000,
                        volumeComparison.currVolKg / 1000,
                        't'
                      ).pctText
                    }{' '}
                    vs mês passado
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
                <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Treinos ({prevMonthLabel} → {currMonthLabel})
                </span>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-white">
                  {volumeComparison.prevCount} →{' '}
                  <span className="text-[#DC2626]">{volumeComparison.currCount}</span>
                </p>
                <span className="mt-1 block font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                  sessões finalizadas
                </span>
              </div>
            </div>
          </SpotlightCard>
        </div>
      )}

      {/* ===================== NÍVEL 2: EVOLUÇÃO AVANÇADA (BIOIMPEDÂNCIA) ===================== */}
      {level === 'bio' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                Avaliação &amp; Bioimpedância
              </h2>
              <p className="text-[11px] text-[#A1A1AA]">
                Compare massa muscular, gordura corporal, água e TMB
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setBioFormOpen(true);
              }}
              className="btn-crimson-accent inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
            >
              <Plus className="h-3.5 w-3.5" />
              Registrar
            </button>
          </div>

          {latestBio ? (
            <>
              {/* Seletor de datas para comparar 2 avaliações */}
              {sortedBio.length >= 2 && previousBio && (
                <div className="glass-surface grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-2xl p-3">
                  <div>
                    <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                      Avaliação Base
                    </label>
                    <select
                      value={previousBio.id}
                      onChange={(e) => setCompareOldId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] text-white"
                    >
                      {sortedBio.map((b) => (
                        <option key={b.id} value={b.id}>
                          {formatDateBr(b.dateIso)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <ArrowRight className="mt-4 h-4 w-4 text-[#DC2626]" />

                  <div>
                    <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-white">
                      Avaliação Atual
                    </label>
                    <select
                      value={latestBio.id}
                      onChange={(e) => setCompareNewId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#DC2626]/50 bg-[#09090B] px-2 py-1.5 font-[family-name:var(--font-mono)] text-[11px] font-bold text-white"
                    >
                      {sortedBio.map((b) => (
                        <option key={b.id} value={b.id}>
                          {formatDateBr(b.dateIso)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Cards Comparativos de Composição Corporal */}
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    label: 'Massa Muscular',
                    prev: previousBio?.skeletalMuscleKg,
                    curr: latestBio.skeletalMuscleKg,
                    unit: 'kg',
                    preferLower: false,
                    highlight: true,
                  },
                  {
                    label: 'Gordura (% BF)',
                    prev: previousBio?.bodyFatPct,
                    curr: latestBio.bodyFatPct,
                    unit: '%',
                    preferLower: true,
                    highlight: true,
                  },
                  {
                    label: 'Massa Magra Total',
                    prev: previousBio?.leanMassKg,
                    curr: latestBio.leanMassKg,
                    unit: 'kg',
                    preferLower: false,
                  },
                  {
                    label: 'Massa Gorda',
                    prev: previousBio?.fatMassKg,
                    curr: latestBio.fatMassKg,
                    unit: 'kg',
                    preferLower: true,
                  },
                  {
                    label: 'Água Corporal',
                    prev: previousBio?.bodyWaterPct,
                    curr: latestBio.bodyWaterPct,
                    unit: '%',
                    preferLower: false,
                  },
                  {
                    label: 'Gordura Visceral',
                    prev: previousBio?.visceralFat,
                    curr: latestBio.visceralFat,
                    unit: 'nv',
                    preferLower: true,
                  },
                ].map((metric) => {
                  const delta =
                    metric.prev !== undefined
                      ? formatDelta(metric.prev, metric.curr, metric.unit, metric.preferLower)
                      : null;
                  return (
                    <div
                      key={metric.label}
                      className={`glass-surface rounded-2xl p-3.5 ${
                        metric.highlight ? 'border-[#DC2626]/35' : ''
                      }`}
                    >
                      <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                        {metric.label}
                      </span>
                      <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums text-white">
                        {metric.curr.toFixed(1).replace('.', ',')}
                        <span className="ml-0.5 text-xs font-normal text-[#A1A1AA]">
                          {metric.unit}
                        </span>
                      </p>
                      {delta && metric.prev !== undefined ? (
                        <div className="mt-1 flex items-center justify-between gap-1 text-[10px]">
                          <span className="font-[family-name:var(--font-mono)] text-[#A1A1AA]">
                            de {metric.prev.toFixed(1).replace('.', ',')}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-[family-name:var(--font-mono)] font-bold ${
                              delta.neutral
                                ? 'bg-[#18181E] text-[#A1A1AA]'
                                : delta.positive
                                  ? 'bg-emerald-950/55 text-emerald-300'
                                  : 'bg-[#991B1B]/30 text-red-200'
                            }`}
                          >
                            {delta.text}
                          </span>
                        </div>
                      ) : (
                        <span className="mt-1 block text-[10px] text-[#A1A1AA]">
                          {formatDateBr(latestBio.dateIso)}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Card TMB Medida + Peso da Avaliação */}
              <SpotlightCard className="p-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                      TMB Medida
                    </span>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums text-white">
                      {latestBio.bmrKcal > 0 ? `${latestBio.bmrKcal} kcal` : '—'}
                    </p>
                    {previousBio && previousBio.bmrKcal > 0 && latestBio.bmrKcal > 0 && (
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                        de {previousBio.bmrKcal} kcal (
                        {latestBio.bmrKcal - previousBio.bmrKcal >= 0 ? '+' : ''}
                        {latestBio.bmrKcal - previousBio.bmrKcal} kcal)
                      </span>
                    )}
                  </div>

                  <div>
                    <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                      Peso no Exame
                    </span>
                    <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold tabular-nums text-white">
                      {latestBio.weightKg.toFixed(1).replace('.', ',')} kg
                    </p>
                    {previousBio && (
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                        de {previousBio.weightKg.toFixed(1).replace('.', ',')} kg
                      </span>
                    )}
                  </div>
                </div>

                {latestBio.trainerNotes && (
                  <div className="mt-3 rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-xs leading-relaxed text-[#FAFAFA]/90">
                    <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#DC2626]">
                      <Sparkles className="h-3 w-3" />
                      Análise da Avaliação
                    </span>
                    <p className="mt-1">{latestBio.trainerNotes}</p>
                  </div>
                )}
              </SpotlightCard>

              {/* Histórico de Exames Registrados */}
              <div className="space-y-2">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Exames Registrados ({sortedBio.length})
                </p>
                {sortedBio.map((item) => (
                  <div
                    key={item.id}
                    className="glass-surface rounded-2xl p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-[family-name:var(--font-mono)] font-bold text-white">
                        {formatDateBr(item.dateIso)}
                      </span>
                      <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                        {item.recordedBy === 'treinador'
                          ? 'Lançada pelo Treinador'
                          : 'Registrada pelo Aluno'}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2 font-[family-name:var(--font-mono)] text-[11px] text-[#A1A1AA]">
                      <span>
                        Peso: <strong className="text-white">{item.weightKg}kg</strong>
                      </span>
                      <span>·</span>
                      <span>
                        BF: <strong className="text-white">{item.bodyFatPct}%</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Músculo:{' '}
                        <strong className="text-white">{item.skeletalMuscleKg}kg</strong>
                      </span>
                      <span>·</span>
                      <span>
                        Água:{' '}
                        <strong className="text-white">{item.bodyWaterPct}%</strong>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <SpotlightCard className="space-y-3 p-5 text-center">
              <Activity className="mx-auto h-7 w-7 text-[#DC2626]" />
              <p className="text-sm font-bold text-white">
                Nenhuma Bioimpedância cadastrada ainda
              </p>
              <p className="text-xs text-[#A1A1AA]">
                Registre os dados do seu exame de bioimpedância ou peça ao treinador EJ
                para lançar sua avaliação física.
              </p>
            </SpotlightCard>
          )}
        </div>
      )}

      {/* Modal: Registrar Nova Avaliação de Bioimpedância */}
      <AnimatePresence>
        {bioFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/82 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setBioFormOpen(false)}
          >
            <motion.form
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveBio}
              className="native-scroll max-h-[90dvh] w-full max-w-md space-y-3 overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-5 sm:rounded-3xl"
              style={{ paddingBottom: 'calc(max(var(--sab), 1.2rem) + 0.5rem)' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                  Nova Avaliação de Bioimpedância
                </h3>
                <button
                  type="button"
                  onClick={() => setBioFormOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181E] text-[#A1A1AA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Data do Exame
                  </label>
                  <input
                    type="date"
                    required
                    value={bioDate}
                    onChange={(e) => setBioDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Peso Corporal (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioWeight}
                    onChange={(e) => setBioWeight(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Gordura (% BF)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioFatPct}
                    onChange={(e) => setBioFatPct(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Massa Muscular (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioMuscleKg}
                    onChange={(e) => setBioMuscleKg(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Água Corporal (%)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    value={bioWaterPct}
                    onChange={(e) => setBioWaterPct(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                    Gordura Visceral
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    value={bioVisceral}
                    onChange={(e) => setBioVisceral(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Taxa Metabólica Basal Medida (kcal)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={bioBmr}
                  onChange={(e) => setBioBmr(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                />
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Observações da Avaliação (opcional)
                </label>
                <textarea
                  rows={2}
                  value={bioNotes}
                  onChange={(e) => setBioNotes(e.target.value)}
                  placeholder="Ex.: Exame feito em jejum, ganho consistente de massa magra..."
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingBio}
                className="btn-crimson-accent w-full rounded-xl py-3 text-xs font-bold disabled:opacity-50"
              >
                {savingBio ? 'Salvando Avaliação...' : 'Salvar Bioimpedância'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
