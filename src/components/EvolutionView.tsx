import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Camera,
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
import { EvolutionPhotoGallery } from './EvolutionPhotoGallery.tsx';
import { getTodayIso } from '../data/defaultData.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import {
  ACCORDION_TRANSITION,
  PAGE_TRANSITION,
  SPRING_PILL,
  SPRING_PROGRESS,
  SPRING_SHEET,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../lib/motion.ts';
import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  EvolutionPhotoEntry,
  UserProfile,
  WorkoutHistoryEntry,
} from '../types/app.ts';

interface EvolutionViewProps {
  profile: UserProfile;
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  bioAssessments: BioimpedanceAssessment[];
  photos: EvolutionPhotoEntry[];
  initialLevel?: 'basic' | 'bio' | 'photos';
  onAddWeightEntry: (weightKg: number, note: string, dateIso?: string) => void;
  onAddBioimpedance: (
    assessment: Omit<BioimpedanceAssessment, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
  onAddPhoto: (
    entry: Omit<EvolutionPhotoEntry, 'id' | 'createdAt' | 'synced'>
  ) => Promise<void>;
  onDeletePhoto: (id: string) => void;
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
 * Tela 2 dedicada: EVOLUÇÃO V4 (Comparativo Mês a Mês + Bioimpedância com barras animadas)
 */
export function EvolutionView({
  profile,
  history,
  weightEntries,
  bioAssessments,
  photos,
  initialLevel = 'basic',
  onAddWeightEntry,
  onAddBioimpedance,
  onAddPhoto,
  onDeletePhoto,
}: EvolutionViewProps) {
  const [level, setLevel] = useState<'basic' | 'bio' | 'photos'>(initialLevel);

  const [weightFormOpen, setWeightFormOpen] = useState(false);
  const [weightInput, setWeightInput] = useState(profile.currentWeightKg.toFixed(1));
  const [weightDate, setWeightDate] = useState(getTodayIso());
  const [weightNote, setWeightNote] = useState('');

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
  const bioSheetDragControls = useDragControls();

  useEffect(() => {
    setWeightInput(profile.currentWeightKg.toFixed(1));
    setBioWeight(profile.currentWeightKg.toFixed(1));
    if (profile.tmbCalories) {
      setBioBmr(String(profile.tmbCalories));
    }
  }, [profile.currentWeightKg, profile.tmbCalories]);

  useEffect(() => {
    if (!bioFormOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBioFormOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bioFormOpen]);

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
    return { prevMax, currMax };
  }, [activeExerciseName, history, currMonthKey, prevMonthKey]);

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

    return { prevWeight, currWeight, recentEntries: [...sorted].reverse().slice(0, 4) };
  }, [weightEntries, prevMonthKey, currMonthKey, profile.currentWeightKg]);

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

  const sortedBio = useMemo(
    () => [...bioAssessments].sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
    [bioAssessments]
  );

  const [compareNewId, setCompareNewId] = useState<string>(sortedBio[0]?.id ?? '');
  const [compareOldId, setCompareOldId] = useState<string>(sortedBio[1]?.id ?? '');

  useEffect(() => {
    if (sortedBio.length === 0) return;
    if (!sortedBio.some((b) => b.id === compareNewId)) {
      setCompareNewId(sortedBio[0].id);
    }
    if (sortedBio.length >= 2 && !sortedBio.some((b) => b.id === compareOldId)) {
      setCompareOldId(sortedBio[1].id);
    }
  }, [sortedBio, compareNewId, compareOldId]);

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
    onAddWeightEntry(parsed, weightNote.trim() || 'Registro mensal EJYM', weightDate);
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
      setCompareNewId('');
      setBioFormOpen(false);
    } finally {
      setSavingBio(false);
    }
  };

  const maxLoadBar = Math.max(
    exerciseComparison?.prevMax ?? 0,
    exerciseComparison?.currMax ?? 0,
    1
  );
  const maxVolumeBar = Math.max(
    volumeComparison.prevVolKg,
    volumeComparison.currVolKg,
    1
  );

  return (
    <div className="space-y-6">
      {/* Seletor 3 Níveis com layoutId (Mês a Mês | Bioimpedância | Fotos) */}
      <div className="relative grid grid-cols-3 rounded-2xl border border-white/[0.06] bg-[#111115]/90 p-1">
        {(
          [
            { id: 'basic' as const, label: 'Mês a Mês', icon: TrendingUp },
            { id: 'bio' as const, label: 'Bioimpedância', icon: Activity },
            { id: 'photos' as const, label: 'Fotos', icon: Camera },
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
              className="relative flex items-center justify-center gap-1.5 rounded-xl px-1.5 py-2.5 text-[11px] min-[390px]:text-xs font-medium"
            >
              {active && (
                <motion.span
                  layoutId="evolution-level-pill"
                  transition={SPRING_PILL}
                  className="absolute inset-0 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25"
                />
              )}
              <span
                className={`relative z-10 flex items-center gap-1.5 transition-colors ${
                  active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
                {item.id === 'photos' && photos.length > 0 && (
                  <span className="font-numeric hidden min-[400px]:inline rounded-md bg-white/[0.08] px-1.5 py-0.5 text-[10px]">
                    {photos.length}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {/* NÍVEL 1 — MÊS A MÊS */}
        {level === 'basic' && (
          <motion.div
            key="evo-basic"
            variants={STAGGER_CONTAINER}
            initial="hidden"
            animate="show"
            exit={PAGE_TRANSITION.exit}
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            {/* 1. Evolução de Cargas por Exercício */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard accent="crimson" className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Dumbbell className="h-4 w-4 text-[#DC2626]" />
                    <h2 className="text-base font-semibold text-[#FAFAFA]">
                      Evolução de Cargas
                    </h2>
                  </div>
                  <span className="font-numeric text-[11px] text-[#A1A1AA]">
                    {prevMonthLabel} vs {currMonthLabel}
                  </span>
                </div>

                {exerciseNames.length > 0 ? (
                  <>
                    <select
                      value={activeExerciseName}
                      onChange={(e) => setSelectedExercise(e.target.value)}
                      aria-label="Selecionar exercício para comparar carga"
                      className="w-full rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-3.5 py-2.5 text-xs font-medium text-[#FAFAFA] focus:border-[#DC2626]/65 focus:outline-none"
                    >
                      {exerciseNames.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>

                    {exerciseComparison && (
                      <div className="space-y-4 rounded-xl bg-[#09090B]/70 p-4">
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                          <div>
                            <span className="block text-[11px] font-medium text-[#A1A1AA]">
                              {prevMonthLabel}
                            </span>
                            <span className="font-numeric mt-1 block text-xl font-semibold text-[#A1A1AA]">
                              {exerciseComparison.prevMax !== null
                                ? `${exerciseComparison.prevMax} kg`
                                : '—'}
                            </span>
                          </div>

                          <ArrowRight className="h-4 w-4 text-[#DC2626]" />

                          <div>
                            <span className="block text-[11px] font-medium text-[#FAFAFA]">
                              {currMonthLabel}
                            </span>
                            <span className="font-numeric mt-1 block text-xl font-semibold text-[#FAFAFA]">
                              {exerciseComparison.currMax !== null
                                ? `${exerciseComparison.currMax} kg`
                                : '—'}
                            </span>
                          </div>
                        </div>

                        {/* Barras comparativas animadas */}
                        <div className="space-y-2">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <motion.div
                              key={`prev-${activeExerciseName}`}
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.round(
                                  ((exerciseComparison.prevMax ?? 0) / maxLoadBar) * 100
                                )}%`,
                              }}
                              transition={SPRING_PROGRESS}
                              className="h-full rounded-full bg-white/30"
                            />
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                            <motion.div
                              key={`curr-${activeExerciseName}`}
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.round(
                                  ((exerciseComparison.currMax ?? 0) / maxLoadBar) * 100
                                )}%`,
                              }}
                              transition={SPRING_PROGRESS}
                              className="h-full rounded-full bg-gradient-to-r from-[#991B1B] to-[#DC2626]"
                            />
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
                              <div className="flex justify-center pt-1">
                                <span
                                  className={`font-numeric inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                                    d.positive
                                      ? 'bg-emerald-950/50 text-emerald-300'
                                      : d.neutral
                                        ? 'bg-white/[0.06] text-[#A1A1AA]'
                                        : 'bg-[#991B1B]/30 text-red-200'
                                  }`}
                                >
                                  {d.positive ? (
                                    <TrendingUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <TrendingDown className="h-3.5 w-3.5" />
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
            </motion.div>

            {/* 2. Evolução de Peso Corporal */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard className="space-y-4 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-[#DC2626]" />
                    <h2 className="text-base font-semibold text-[#FAFAFA]">
                      Peso Corporal
                    </h2>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => {
                      triggerHaptic(10);
                      setWeightInput(profile.currentWeightKg.toFixed(1));
                      setWeightDate(getTodayIso());
                      setWeightFormOpen((v) => !v);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/22 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Registrar Peso
                  </motion.button>
                </div>

                <div className="rounded-xl bg-[#09090B]/70 p-4">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
                    <div>
                      <span className="block text-[11px] font-medium text-[#A1A1AA]">
                        Mês Passado
                      </span>
                      <span className="font-numeric mt-1 block text-xl font-semibold text-[#A1A1AA]">
                        {weightComparison.prevWeight !== null
                          ? `${weightComparison.prevWeight.toFixed(1).replace('.', ',')} kg`
                          : '—'}
                      </span>
                    </div>

                    <ArrowRight className="h-4 w-4 text-[#DC2626]" />

                    <div>
                      <span className="block text-[11px] font-medium text-[#FAFAFA]">
                        Mês Atual
                      </span>
                      <span className="font-numeric mt-1 block text-xl font-semibold text-[#FAFAFA]">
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
                        <p className="font-numeric mt-3 border-t border-white/[0.06] pt-3 text-center text-xs text-[#A1A1AA]">
                          Variação:{' '}
                          <span className="font-semibold text-[#FAFAFA]">
                            {d.text} ({d.pctText})
                          </span>
                        </p>
                      );
                    })()}
                </div>

                <AnimatePresence initial={false}>
                  {weightFormOpen && (
                    <motion.form
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      onSubmit={handleSaveWeight}
                      className="overflow-hidden"
                    >
                      <div className="space-y-3 rounded-xl border border-[#DC2626]/30 bg-[#09090B]/85 p-4">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-medium text-[#A1A1AA]">
                              Peso (kg)
                            </label>
                            <input
                              type="number"
                              inputMode="decimal"
                              step="0.1"
                              required
                              value={weightInput}
                              onChange={(e) => setWeightInput(e.target.value)}
                              className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#111115] px-3 py-2 text-sm text-white focus:border-[#DC2626] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-[#A1A1AA]">
                              Data
                            </label>
                            <input
                              type="date"
                              value={weightDate}
                              onChange={(e) => setWeightDate(e.target.value)}
                              className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#111115] px-3 py-2 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          value={weightNote}
                          onChange={(e) => setWeightNote(e.target.value)}
                          placeholder="Nota rápida (ex.: em jejum pela manhã)"
                          className="w-full rounded-xl border border-white/[0.06] bg-[#111115] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626] focus:outline-none"
                        />

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setWeightFormOpen(false)}
                            className="btn-metallic-secondary rounded-xl py-2.5 text-xs font-medium"
                          >
                            Cancelar
                          </button>
                          <button
                            type="submit"
                            className="btn-crimson-accent rounded-xl py-2.5 text-xs font-semibold"
                          >
                            Salvar Peso
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>

                {weightComparison.recentEntries.length > 0 && (
                  <div className="divide-y divide-white/[0.05] rounded-xl bg-[#09090B]/55 px-3.5">
                    {weightComparison.recentEntries.map((w) => (
                      <div
                        key={w.id}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <span className="truncate pr-3 text-[#A1A1AA]">
                          <span className="font-numeric">{formatDateBr(w.dateIso)}</span>
                          {w.note ? ` · ${w.note}` : ''}
                        </span>
                        <span className="font-numeric shrink-0 font-semibold text-[#FAFAFA]">
                          {w.weightKg.toFixed(1).replace('.', ',')} kg
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            </motion.div>

            {/* 3. Volume Total Mensal */}
            <motion.div variants={STAGGER_ITEM} className="md:col-span-2">
              <SpotlightCard className="space-y-4 p-5">
                <div className="flex items-center gap-2">
                  <Flame className="h-4 w-4 text-[#DC2626]" />
                  <h2 className="text-base font-semibold text-[#FAFAFA]">
                    Volume Total Mensal
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#09090B]/70 p-3.5">
                    <span className="block text-[11px] font-medium text-[#A1A1AA]">
                      Toneladas
                    </span>
                    <p className="font-numeric mt-1.5 text-base font-semibold text-[#FAFAFA]">
                      {(volumeComparison.prevVolKg / 1000).toFixed(1)}t →{' '}
                      <span className="text-[#DC2626]">
                        {(volumeComparison.currVolKg / 1000).toFixed(1)}t
                      </span>
                    </p>
                    <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.round(
                            (volumeComparison.currVolKg / maxVolumeBar) * 100
                          )}%`,
                        }}
                        transition={SPRING_PROGRESS}
                        className="h-full rounded-full bg-[#DC2626]"
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#09090B]/70 p-3.5">
                    <span className="block text-[11px] font-medium text-[#A1A1AA]">
                      Sessões no mês
                    </span>
                    <p className="font-numeric mt-1.5 text-base font-semibold text-[#FAFAFA]">
                      {volumeComparison.prevCount} →{' '}
                      <span className="text-[#DC2626]">
                        {volumeComparison.currCount}
                      </span>
                    </p>
                    <span className="mt-2 block text-[11px] text-[#A1A1AA]">
                      {prevMonthLabel} → {currMonthLabel}
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          </motion.div>
        )}

        {/* NÍVEL 2 — BIOIMPEDÂNCIA */}
        {level === 'bio' && (
          <motion.div
            key="evo-bio"
            variants={STAGGER_CONTAINER}
            initial="hidden"
            animate="show"
            exit={PAGE_TRANSITION.exit}
            className="space-y-6"
          >
            <motion.div
              variants={STAGGER_ITEM}
              className="flex items-center justify-between gap-3"
            >
              <div>
                <h2 className="text-base font-semibold text-[#FAFAFA]">
                  Avaliação &amp; Bioimpedância
                </h2>
                <p className="mt-0.5 text-xs text-[#A1A1AA]">
                  Composição corporal entre datas de exame
                </p>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  triggerHaptic(10);
                  setBioFormOpen(true);
                }}
                className="btn-crimson-accent inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Registrar
              </motion.button>
            </motion.div>

            {latestBio ? (
              <>
                {sortedBio.length >= 2 && previousBio && (
                  <motion.div
                    variants={STAGGER_ITEM}
                    className="glass-surface grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-2xl p-4"
                  >
                    <div>
                      <label className="block text-[11px] font-medium text-[#A1A1AA]">
                        Base
                      </label>
                      <select
                        value={previousBio.id}
                        onChange={(e) => setCompareOldId(e.target.value)}
                        className="font-numeric mt-1 w-full rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-2.5 py-2 text-xs text-white"
                      >
                        {sortedBio.map((b) => (
                          <option key={b.id} value={b.id}>
                            {formatDateBr(b.dateIso)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <ArrowRight className="mt-5 h-4 w-4 text-[#DC2626]" />

                    <div>
                      <label className="block text-[11px] font-medium text-[#FAFAFA]">
                        Atual
                      </label>
                      <select
                        value={latestBio.id}
                        onChange={(e) => setCompareNewId(e.target.value)}
                        className="font-numeric mt-1 w-full rounded-xl border border-[#DC2626]/45 bg-[#09090B]/90 px-2.5 py-2 text-xs font-semibold text-white"
                      >
                        {sortedBio.map((b) => (
                          <option key={b.id} value={b.id}>
                            {formatDateBr(b.dateIso)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </motion.div>
                )}

                <motion.div
                  variants={STAGGER_ITEM}
                  className="grid grid-cols-2 gap-3 md:grid-cols-3"
                >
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
                      label: 'Massa Magra',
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
                        className={`glass-surface rounded-2xl p-4 ${
                          metric.highlight ? 'border-[#DC2626]/28' : ''
                        }`}
                      >
                        <span className="text-[11px] font-medium text-[#A1A1AA]">
                          {metric.label}
                        </span>
                        <p className="font-numeric mt-1.5 text-lg font-semibold text-[#FAFAFA]">
                          {metric.curr.toFixed(1).replace('.', ',')}
                          <span className="ml-0.5 text-xs font-normal text-[#A1A1AA]">
                            {metric.unit}
                          </span>
                        </p>
                        {delta && metric.prev !== undefined ? (
                          <div className="font-numeric mt-2 flex items-center justify-between gap-1 text-[10px]">
                            <span className="text-[#A1A1AA]">
                              de {metric.prev.toFixed(1).replace('.', ',')}
                            </span>
                            <span
                              className={`rounded-md px-1.5 py-0.5 font-semibold ${
                                delta.neutral
                                  ? 'bg-white/[0.06] text-[#A1A1AA]'
                                  : delta.positive
                                    ? 'bg-emerald-950/55 text-emerald-300'
                                    : 'bg-[#991B1B]/30 text-red-200'
                              }`}
                            >
                              {delta.text}
                            </span>
                          </div>
                        ) : (
                          <span className="font-numeric mt-1.5 block text-[10px] text-[#A1A1AA]">
                            {formatDateBr(latestBio.dateIso)}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </motion.div>

                <motion.div variants={STAGGER_ITEM}>
                  <SpotlightCard className="p-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs font-medium text-[#A1A1AA]">
                          TMB Medida
                        </span>
                        <p className="font-numeric mt-1 text-lg font-semibold text-[#FAFAFA]">
                          {latestBio.bmrKcal > 0 ? `${latestBio.bmrKcal} kcal` : '—'}
                        </p>
                        {previousBio && previousBio.bmrKcal > 0 && latestBio.bmrKcal > 0 && (
                          <span className="font-numeric text-[11px] text-[#A1A1AA]">
                            {latestBio.bmrKcal - previousBio.bmrKcal >= 0 ? '+' : ''}
                            {latestBio.bmrKcal - previousBio.bmrKcal} kcal vs base
                          </span>
                        )}
                      </div>

                      <div>
                        <span className="text-xs font-medium text-[#A1A1AA]">
                          Peso no Exame
                        </span>
                        <p className="font-numeric mt-1 text-lg font-semibold text-[#FAFAFA]">
                          {latestBio.weightKg.toFixed(1).replace('.', ',')} kg
                        </p>
                        {previousBio && (
                          <span className="font-numeric text-[11px] text-[#A1A1AA]">
                            de {previousBio.weightKg.toFixed(1).replace('.', ',')} kg
                          </span>
                        )}
                      </div>
                    </div>

                    {latestBio.trainerNotes && (
                      <div className="mt-4 rounded-xl bg-[#09090B]/75 p-3.5 text-xs text-[#FAFAFA]/90">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#DC2626]">
                          <Sparkles className="h-3 w-3" />
                          Análise da avaliação
                        </span>
                        <p className="prose-reading mt-1.5">{latestBio.trainerNotes}</p>
                      </div>
                    )}
                  </SpotlightCard>
                </motion.div>

                <motion.div variants={STAGGER_ITEM} className="space-y-2.5">
                  <p className="text-xs font-medium text-[#A1A1AA]">
                    Exames registrados ({sortedBio.length})
                  </p>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {sortedBio.map((item) => (
                    <div
                      key={item.id}
                      className="glass-surface rounded-2xl p-4 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-numeric font-semibold text-[#FAFAFA]">
                          {formatDateBr(item.dateIso)}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA]">
                          {item.recordedBy === 'treinador' ? 'Treinador EJ' : 'Aluno'}
                        </span>
                      </div>
                      <div className="font-numeric mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#A1A1AA]">
                        <span>
                          Peso <strong className="text-[#FAFAFA]">{item.weightKg}kg</strong>
                        </span>
                        <span>
                          BF <strong className="text-[#FAFAFA]">{item.bodyFatPct}%</strong>
                        </span>
                        <span>
                          Músculo{' '}
                          <strong className="text-[#FAFAFA]">
                            {item.skeletalMuscleKg}kg
                          </strong>
                        </span>
                        <span>
                          Água{' '}
                          <strong className="text-[#FAFAFA]">{item.bodyWaterPct}%</strong>
                        </span>
                      </div>
                    </div>
                  ))}
                  </div>
                </motion.div>
              </>
            ) : (
              <motion.div variants={STAGGER_ITEM}>
                <SpotlightCard className="space-y-2.5 p-6 text-center">
                  <Activity className="mx-auto h-7 w-7 text-[#DC2626]" />
                  <p className="text-sm font-semibold text-[#FAFAFA]">
                    Nenhuma Bioimpedância registrada
                  </p>
                  <p className="prose-reading text-xs text-[#A1A1AA]">
                    Registre seu exame de bioimpedância ou peça ao treinador EJ para
                    lançar sua avaliação física.
                  </p>
                </SpotlightCard>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* NÍVEL 3 — EVOLUÇÃO VISUAL POR FOTOS (ANTES & DEPOIS) */}
        {level === 'photos' && (
          <motion.div
            key="evo-photos"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
          >
            <EvolutionPhotoGallery
              profile={profile}
              photos={photos}
              onAddPhoto={onAddPhoto}
              onDeletePhoto={onDeletePhoto}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet Gestual: Registrar Nova Avaliação de Bioimpedância */}
      <AnimatePresence>
        {bioFormOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setBioFormOpen(false)}
          >
            <motion.form
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              drag="y"
              dragListener={false}
              dragControls={bioSheetDragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 500) {
                  setBioFormOpen(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveBio}
              className="native-scroll max-h-[90dvh] w-full max-w-[480px] space-y-4 overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-5 sm:rounded-3xl"
              style={{ paddingBottom: 'calc(max(var(--sab), 1.4rem) + 0.5rem)' }}
            >
              <div
                onPointerDown={(e) => bioSheetDragControls.start(e)}
                className="-mt-2 flex cursor-grab touch-none justify-center py-2 active:cursor-grabbing"
                aria-hidden="true"
              >
                <div className="h-1 w-10 rounded-full bg-white/20" />
              </div>

              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-[#FAFAFA]">
                  Nova Bioimpedância
                </h3>
                <button
                  type="button"
                  onClick={() => setBioFormOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181E] text-[#A1A1AA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Data do Exame
                  </label>
                  <input
                    type="date"
                    required
                    value={bioDate}
                    onChange={(e) => setBioDate(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Peso Corporal (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioWeight}
                    onChange={(e) => setBioWeight(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Gordura (% BF)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioFatPct}
                    onChange={(e) => setBioFatPct(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Massa Muscular (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    required
                    value={bioMuscleKg}
                    onChange={(e) => setBioMuscleKg(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Água Corporal (%)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.1"
                    value={bioWaterPct}
                    onChange={(e) => setBioWaterPct(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#A1A1AA]">
                    Gordura Visceral
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.5"
                    value={bioVisceral}
                    onChange={(e) => setBioVisceral(e.target.value)}
                    className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#A1A1AA]">
                  TMB Medida (kcal)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={bioBmr}
                  onChange={(e) => setBioBmr(e.target.value)}
                  className="font-numeric mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3 py-2 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#A1A1AA]">
                  Observações (opcional)
                </label>
                <textarea
                  rows={2}
                  value={bioNotes}
                  onChange={(e) => setBioNotes(e.target.value)}
                  placeholder="Ex.: Exame feito em jejum, ganho consistente de massa magra..."
                  className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] p-3 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                />
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.975 }}
                disabled={savingBio}
                className="btn-crimson-accent w-full rounded-xl py-3.5 text-xs font-semibold disabled:opacity-50"
              >
                {savingBio ? 'Salvando...' : 'Salvar Bioimpedância'}
              </motion.button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
