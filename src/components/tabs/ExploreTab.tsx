import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Droplets,
  Dumbbell,
  Flame,
  PlayCircle,
  Plus,
  RefreshCw,
  Save,
  Search,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { SkeletonCard } from '../SkeletonBlock.tsx';
import { EXERCISE_LIBRARY, MUSCLE_GROUPS } from '../../data/exerciseLibrary.ts';
import { triggerHaptic } from '../../lib/integrations.ts';
import {
  ACCORDION_TRANSITION,
  PAGE_TRANSITION,
  SPRING_PILL,
  SPRING_SHEET,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../../lib/motion.ts';
import type {
  ActivityLevel,
  ExerciseLibraryItem,
  MuscleGroup,
  SexOption,
  TrainingCuriosity,
  UserProfile,
} from '../../types/app.ts';

export type ExploreSubTab = 'curiosities' | 'calculators' | 'library';
type CalculatorId = 'protein' | 'creatine' | 'hydration' | 'calories';

interface ExploreTabProps {
  profile: UserProfile;
  subTab: ExploreSubTab;
  curiosities: TrainingCuriosity[];
  exerciseLibrary: ExerciseLibraryItem[];
  loadingCuriosities: boolean;
  generatingCuriosities: boolean;
  onChangeSubTab: (sub: ExploreSubTab) => void;
  onForceGenerateCuriosities: () => Promise<void>;
  onPublishManualCuriosity: (input: {
    titulo: string;
    categoria: string;
    resumo: string;
    conteudoCompleto: string;
    fonteCientifica: string;
  }) => Promise<void>;
  onSaveCalculatorTargets: (targets: {
    sex: SexOption;
    age: number;
    heightCm: number;
    currentWeightKg: number;
    activityLevel: ActivityLevel;
    dailyProteinMinG: number;
    dailyProteinMaxG: number;
    dailyCreatineG: number;
    dailyWaterMl: number;
    dailyCaloriesTarget: number;
    tmbCalories: number;
    tdeeCalories: number;
  }) => Promise<void>;
  onInspectExercise: (ex: ExerciseLibraryItem) => void;
  onOpenAddExercise?: () => void;
}

const CURIOSITY_CATEGORIES = [
  'Todas',
  'Hipertrofia',
  'Nutrição',
  'Biomecânica',
  'Recuperação',
  'Suplementação',
] as const;

const ACTIVITY_FACTORS: Record<ActivityLevel, { label: string; factor: number; desc: string }> = {
  sedentario: { label: 'Sedentário', factor: 1.2, desc: 'Pouco movimento diário' },
  leve: { label: 'Leve (1–2x)', factor: 1.375, desc: 'Treino leve 1 a 2x/sem' },
  moderado: { label: 'Moderado (3–5x)', factor: 1.55, desc: 'Musculação 3 a 5x/sem' },
  intenso: { label: 'Intenso (6x)', factor: 1.725, desc: 'Treino pesado quase diário' },
  atleta: { label: 'Atleta (2x/dia)', factor: 1.9, desc: 'Alto volume + trabalho físico' },
};

function formatDatePt(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'short',
    });
  } catch {
    return 'Recente';
  }
}

export function ExploreTab({
  profile,
  subTab,
  curiosities,
  exerciseLibrary,
  loadingCuriosities,
  generatingCuriosities,
  onChangeSubTab,
  onForceGenerateCuriosities,
  onPublishManualCuriosity,
  onSaveCalculatorTargets,
  onInspectExercise,
  onOpenAddExercise,
}: ExploreTabProps) {
  // ===== DICAS & CIÊNCIA =====
  const [catFilter, setCatFilter] = useState<string>('Todas');
  const [selectedArticle, setSelectedArticle] = useState<TrainingCuriosity | null>(null);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manTitle, setManTitle] = useState('');
  const [manCat, setManCat] = useState('Biomecânica');
  const [manResumo, setManResumo] = useState('');
  const [manContent, setManContent] = useState('');
  const [manSource, setManSource] = useState('Esdras Oliveira · EJ Consultoria');
  const [publishingManual, setPublishingManual] = useState(false);

  // ===== CALCULADORAS (ACORDEÃO UMA POR VEZ) =====
  const [openCalc, setOpenCalc] = useState<CalculatorId | null>('protein');
  const [bioEditorOpen, setBioEditorOpen] = useState(false);
  const [calcWeight, setCalcWeight] = useState<number>(profile.currentWeightKg || 78);
  const [calcHeight, setCalcHeight] = useState<number>(profile.heightCm || 176);
  const [calcAge, setCalcAge] = useState<number>(profile.age || 26);
  const [calcSex, setCalcSex] = useState<SexOption>(profile.sex || 'masculino');
  const [calcActivity, setCalcActivity] = useState<ActivityLevel>(
    profile.activityLevel || 'moderado'
  );
  const [proteinGoal, setProteinGoal] = useState<'saude' | 'hipertrofia' | 'cutting'>(() => {
    const g = (profile.goal || '').toLowerCase();
    if (g.includes('emagrec')) return 'cutting';
    if (g.includes('condicion') || g.includes('saúde')) return 'saude';
    return 'hipertrofia';
  });
  const [hydrationDay, setHydrationDay] = useState<'normal' | 'intenso'>('intenso');
  const [savingTargets, setSavingTargets] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const articleDragControls = useDragControls();

  // Mantém calculadoras sincronizadas quando o perfil hidrata do Supabase ou atualiza peso
  useEffect(() => {
    if (profile.currentWeightKg) setCalcWeight(profile.currentWeightKg);
    if (profile.heightCm) setCalcHeight(profile.heightCm);
    if (profile.age) setCalcAge(profile.age);
    if (profile.sex) setCalcSex(profile.sex);
    if (profile.activityLevel) setCalcActivity(profile.activityLevel);
  }, [
    profile.currentWeightKg,
    profile.heightCm,
    profile.age,
    profile.sex,
    profile.activityLevel,
  ]);

  useEffect(() => {
    if (!selectedArticle && !showManualModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedArticle(null);
        setShowManualModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedArticle, showManualModal]);

  // ===== BIBLIOTECA DE EXERCÍCIOS =====
  const [libSearch, setLibSearch] = useState('');
  const [libMuscle, setLibMuscle] = useState<MuscleGroup | 'Todos'>('Todos');

  const filteredCuriosities = useMemo(() => {
    if (catFilter === 'Todas') return curiosities;
    return curiosities.filter(
      (c) => c.categoria.toLowerCase() === catFilter.toLowerCase()
    );
  }, [curiosities, catFilter]);

  const activeLibrary = exerciseLibrary.length > 0 ? exerciseLibrary : EXERCISE_LIBRARY;

  const availableMuscleGroups = useMemo(() => {
    const customGroups = activeLibrary.map((ex) => ex.grupoMuscular).filter(Boolean);
    return Array.from(new Set<string>([...MUSCLE_GROUPS, ...customGroups]));
  }, [activeLibrary]);

  const filteredLibrary = useMemo(() => {
    const q = libSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return activeLibrary.filter((ex) => {
      if (libMuscle !== 'Todos' && ex.grupoMuscular !== libMuscle) return false;
      if (!q) return true;
      const hay = `${ex.nomePt} ${ex.grupoMuscular} ${ex.musculoPrimario} ${ex.equipamento}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [activeLibrary, libSearch, libMuscle]);

  // Cálculos científicos auditados com precisão (Mifflin-St Jeor, Whey 30g pó = ~24g proteína, Creatina 0,07g/kg)
  const metrics = useMemo(() => {
    const w = Math.max(35, Math.min(220, calcWeight));
    const h = Math.max(130, Math.min(225, calcHeight));
    const age = Math.max(14, Math.min(90, calcAge));

    const proteinMultipliers: [number, number] =
      proteinGoal === 'saude'
        ? [1.2, 1.2]
        : proteinGoal === 'hipertrofia'
          ? [1.8, 2.2]
          : [2.0, 2.4];
    const proteinMin = Math.round(w * proteinMultipliers[0]);
    const proteinMax = Math.round(w * proteinMultipliers[1]);
    const proteinAvg = Math.round((proteinMin + proteinMax) / 2);
    const wheyScoops = Number((proteinAvg / 24).toFixed(1));
    const wheyPowderGrams = Math.round(wheyScoops * 30);
    const chickenGrams = Math.round((proteinAvg / 31) * 100);
    const eggsCount = Math.round(proteinAvg / 6);

    const creatineG = Number((w * 0.07).toFixed(1));

    const waterNormalMl = Math.round(w * 35);
    const waterIntenseMl = Math.round(w * 45);
    const activeWaterMl =
      hydrationDay === 'normal' ? waterNormalMl : waterIntenseMl;
    const bottles500 = Number((activeWaterMl / 500).toFixed(1));

    const hMeters = h / 100;
    const bmi = Number((w / (hMeters * hMeters)).toFixed(1));
    const idealWeightMin = Number((18.5 * hMeters * hMeters).toFixed(1));
    const idealWeightMax = Number((24.9 * hMeters * hMeters).toFixed(1));

    const bmiLabel =
      bmi < 18.5
        ? 'Abaixo do peso'
        : bmi <= 24.9
          ? 'Referência (18,5–24,9)'
          : bmi < 30
            ? 'Avaliar massa magra'
            : 'Avaliar composição corporal';

    const tmb = Math.round(
      10 * w + 6.25 * h - 5 * age + (calcSex === 'masculino' ? 5 : -161)
    );
    const tdee = Math.round(tmb * ACTIVITY_FACTORS[calcActivity].factor);
    const deficitMinKcal = Math.max(1200, tdee - 500);
    const deficitMaxKcal = Math.max(1200, tdee - 400);
    const surplusMinKcal = tdee + 300;
    const surplusMaxKcal = tdee + 400;

    return {
      proteinMin,
      proteinMax,
      wheyScoops,
      wheyPowderGrams,
      chickenGrams,
      eggsCount,
      creatineG,
      waterNormalMl,
      waterIntenseMl,
      activeWaterMl,
      bottles500,
      bmi,
      bmiLabel,
      idealWeightMin,
      idealWeightMax,
      tmb,
      tdee,
      deficitMinKcal,
      deficitMaxKcal,
      surplusMinKcal,
      surplusMaxKcal,
    };
  }, [calcWeight, calcHeight, calcAge, calcSex, calcActivity, proteinGoal, hydrationDay]);

  const handleSaveMetricsToProfile = async () => {
    setSavingTargets(true);
    triggerHaptic(14);
    try {
      await onSaveCalculatorTargets({
        sex: calcSex,
        age: calcAge,
        heightCm: calcHeight,
        currentWeightKg: calcWeight,
        activityLevel: calcActivity,
        dailyProteinMinG: metrics.proteinMin,
        dailyProteinMaxG: metrics.proteinMax,
        dailyCreatineG: metrics.creatineG,
        dailyWaterMl: metrics.activeWaterMl,
        dailyCaloriesTarget:
          proteinGoal === 'cutting'
            ? Math.round((metrics.deficitMinKcal + metrics.deficitMaxKcal) / 2)
            : proteinGoal === 'hipertrofia'
              ? Math.round((metrics.surplusMinKcal + metrics.surplusMaxKcal) / 2)
              : metrics.tdee,
        tmbCalories: metrics.tmb,
        tdeeCalories: metrics.tdee,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2600);
    } finally {
      setSavingTargets(false);
    }
  };

  const handlePublishManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manTitle.trim() || !manContent.trim()) return;
    setPublishingManual(true);
    triggerHaptic(12);
    try {
      await onPublishManualCuriosity({
        titulo: manTitle.trim(),
        categoria: manCat,
        resumo: manResumo.trim() || manContent.trim().slice(0, 155),
        conteudoCompleto: manContent.trim(),
        fonteCientifica: manSource.trim() || 'Esdras Oliveira · EJ Consultoria',
      });
      setManTitle('');
      setManResumo('');
      setManContent('');
      setShowManualModal(false);
    } finally {
      setPublishingManual(false);
    }
  };

  const toggleCalc = (id: CalculatorId) => {
    triggerHaptic(8);
    setOpenCalc((prev) => (prev === id ? null : id));
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho Limpo + Seletor Segmentado */}
      <div className="space-y-3.5 pt-1">
        <h1 className="text-xl font-semibold text-[#FAFAFA]">Explorar</h1>

        <div className="relative flex rounded-2xl border border-white/[0.07] bg-[#141417]/95 p-1">
          {[
            { id: 'curiosities' as const, label: 'Dicas & Ciência', grow: 'flex-[1.15]' },
            { id: 'calculators' as const, label: 'Calculadoras', grow: 'flex-1' },
            { id: 'library' as const, label: 'Biblioteca', grow: 'flex-1' },
          ].map((item) => {
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onChangeSubTab(item.id);
                }}
                className={`relative ${item.grow} min-h-[44px] whitespace-nowrap rounded-xl px-1.5 py-2.5 text-[11px] min-[390px]:text-xs font-medium transition-all duration-200 ease-out active:scale-[0.98]`}
              >
                {active && (
                  <motion.span
                    layoutId="explore-subtab-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25"
                  />
                )}
                <span
                  className={`relative z-10 transition-colors ${active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
                    }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {/* ===================== 1. DICAS & CIÊNCIA (CARDS EDITORIAIS LIMPOS) ===================== */}
        {subTab === 'curiosities' && (
          <motion.div
            key="explore-curiosities"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
            className="space-y-5"
          >
            {/* Controles exclusivos do Treinador */}
            {profile.role === 'PROFISSIONAL' && (
              <div className="grid grid-cols-2 gap-2.5">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  disabled={generatingCuriosities}
                  onClick={() => {
                    triggerHaptic(12);
                    void onForceGenerateCuriosities();
                  }}
                  className="btn-crimson-accent flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-semibold disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${generatingCuriosities ? 'animate-spin' : ''}`}
                  />
                  {generatingCuriosities ? 'Gerando...' : 'Gerar 3 (Gemini)'}
                </motion.button>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setShowManualModal(true)}
                  className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-medium"
                >
                  <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                  Dica Manual
                </motion.button>
              </div>
            )}

            {/* Filtros de Categoria com layoutId */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              {CURIOSITY_CATEGORIES.map((cat) => {
                const active = catFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      setCatFilter(cat);
                    }}
                    className="relative shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium"
                  >
                    {active ? (
                      <motion.span
                        layoutId="curiosity-cat-pill"
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-xl border border-[#DC2626]/50 bg-[#991B1B]/22"
                      />
                    ) : (
                      <span className="absolute inset-0 rounded-xl border border-white/[0.06] bg-[#111115]/80" />
                    )}
                    <span
                      className={`relative z-10 ${active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
                        }`}
                    >
                      {cat}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Cards Editoriais Limpos (Coluna única fluida) */}
            {loadingCuriosities || generatingCuriosities ? (
              <div className="space-y-4">
                <SkeletonCard lines={2} />
                <SkeletonCard lines={2} />
                <SkeletonCard lines={2} />
              </div>
            ) : (
              <motion.div
                key={catFilter}
                variants={STAGGER_CONTAINER}
                initial="hidden"
                animate="show"
                className="space-y-4"
              >
                {filteredCuriosities.map((item) => (
                  <motion.button
                    key={item.id}
                    variants={STAGGER_ITEM}
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      triggerHaptic(8);
                      setSelectedArticle(item);
                    }}
                    className="glass-surface block w-full rounded-2xl p-5 text-left transition-all duration-200 ease-out active:scale-[0.98] active:border-white/[0.16]"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-medium text-[#DC2626]">
                        {item.categoria}
                      </span>
                      <span className="font-numeric text-[#A1A1AA]">
                        {formatDatePt(item.criadoEm)}
                      </span>
                    </div>

                    <h3 className="mt-2 text-[16px] font-semibold leading-snug text-[#FAFAFA]">
                      {item.titulo}
                    </h3>

                    <p className="prose-reading mt-2 line-clamp-2 text-xs text-[#A1A1AA]">
                      {item.resumo}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.05] pt-3 text-[11px]">
                      <span className="truncate pr-3 text-[#A1A1AA]/80">
                        {item.fonteCientifica}
                      </span>
                      <span className="shrink-0 font-medium text-[#FAFAFA]">
                        Ler →
                      </span>
                    </div>
                  </motion.button>
                ))}
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ===================== 2. CALCULADORAS (ACORDEÕES UM POR VEZ) ===================== */}
        {subTab === 'calculators' && (
          <motion.div
            key="explore-calculators"
            variants={STAGGER_CONTAINER}
            initial="hidden"
            animate="show"
            exit={PAGE_TRANSITION.exit}
            className="space-y-4"
          >
            {/* Resumo Biometria Compacto (abre sliders apenas quando o usuário toca em Ajustar) */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setBioEditorOpen((v) => !v);
                  }}
                  className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] font-medium text-[#A1A1AA]">
                      Seus dados base
                    </span>
                    <span className="font-numeric mt-0.5 block truncate text-sm font-semibold text-[#FAFAFA]">
                      {calcWeight.toFixed(1).replace('.', ',')} kg · {calcHeight} cm ·{' '}
                      {calcAge} anos · {calcSex === 'masculino' ? 'Masc' : 'Fem'}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/[0.06] bg-[#09090B]/90 px-3 py-1.5 text-xs font-medium text-[#FAFAFA]">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#DC2626]" />
                    {bioEditorOpen ? 'Fechar' : 'Ajustar'}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {bioEditorOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="space-y-4 p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-[#A1A1AA]">
                            Sexo biológico (TMB)
                          </span>
                          <div className="flex rounded-xl border border-white/[0.06] bg-[#09090B] p-0.5">
                            {(['masculino', 'feminino'] as const).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={() => setCalcSex(s)}
                                className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors ${calcSex === s
                                  ? 'bg-[#991B1B]/35 text-white'
                                  : 'text-[#A1A1AA]'
                                  }`}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3.5">
                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#A1A1AA]">Peso Corporal</span>
                              <span className="font-numeric font-semibold text-white">
                                {calcWeight.toFixed(1).replace('.', ',')} kg
                              </span>
                            </div>
                            <input
                              type="range"
                              min={40}
                              max={150}
                              step={0.5}
                              value={calcWeight}
                              onChange={(e) => setCalcWeight(parseFloat(e.target.value))}
                              className="ej-slider mt-2 w-full"
                            />
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#A1A1AA]">Altura</span>
                              <span className="font-numeric font-semibold text-white">
                                {calcHeight} cm
                              </span>
                            </div>
                            <input
                              type="range"
                              min={140}
                              max={215}
                              step={1}
                              value={calcHeight}
                              onChange={(e) => setCalcHeight(parseInt(e.target.value, 10))}
                              className="ej-slider mt-2 w-full"
                            />
                          </div>

                          <div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-[#A1A1AA]">Idade</span>
                              <span className="font-numeric font-semibold text-white">
                                {calcAge} anos
                              </span>
                            </div>
                            <input
                              type="range"
                              min={15}
                              max={80}
                              step={1}
                              value={calcAge}
                              onChange={(e) => setCalcAge(parseInt(e.target.value, 10))}
                              className="ej-slider mt-2 w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </motion.div>

            {/* 4 Acordeões de Calculadoras em Coluna Única Fluida */}
            <div className="space-y-4">
            {/* ACORDEÃO 1: PROTEÍNA DIÁRIA & WHEY */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard
                accent={openCalc === 'protein' ? 'crimson' : 'silver'}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCalc('protein')}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/90">
                      <Dumbbell className="h-4 w-4 text-[#DC2626]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                        Proteína &amp; Whey
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">Meta diária e equivalências</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-numeric text-sm font-semibold text-[#FAFAFA]">
                      {metrics.proteinMin === metrics.proteinMax
                        ? `${metrics.proteinMin}g`
                        : `${metrics.proteinMin}–${metrics.proteinMax}g`}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${openCalc === 'protein' ? 'rotate-180 text-white' : ''
                        }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openCalc === 'protein' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="space-y-4 p-5">
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'saude' as const, label: 'Saúde', ratio: '1,2g/kg' },
                            { id: 'hipertrofia' as const, label: 'Hipertrofia', ratio: '1,8–2,2g/kg' },
                            { id: 'cutting' as const, label: 'Cutting', ratio: '2,0–2,4g/kg' },
                          ].map((opt) => (
                            <motion.button
                              key={opt.id}
                              type="button"
                              whileTap={{ scale: 0.96 }}
                              onClick={() => setProteinGoal(opt.id)}
                              className={`rounded-xl border px-2 py-2.5 text-center transition-colors ${proteinGoal === opt.id
                                ? 'border-[#DC2626]/55 bg-[#991B1B]/22 text-white'
                                : 'border-white/[0.06] bg-[#09090B]/70 text-[#A1A1AA]'
                                }`}
                            >
                              <span className="block text-xs font-semibold">{opt.label}</span>
                              <span className="font-numeric mt-0.5 block text-[10px] opacity-80">
                                {opt.ratio}
                              </span>
                            </motion.button>
                          ))}
                        </div>

                        <div className="grid grid-cols-3 divide-x divide-white/[0.06] rounded-xl bg-[#09090B]/75 py-3 text-center">
                          <div className="px-2">
                            <span className="font-numeric block text-xs font-semibold text-[#FAFAFA]">
                              ~{metrics.wheyScoops} scoops
                            </span>
                            <span className="font-numeric mt-0.5 block text-[10px] text-[#A1A1AA]">
                              ~{metrics.wheyPowderGrams}g pó
                            </span>
                          </div>
                          <div className="px-2">
                            <span className="font-numeric block text-xs font-semibold text-[#FAFAFA]">
                              ~{metrics.chickenGrams}g
                            </span>
                            <span className="mt-0.5 block text-[10px] text-[#A1A1AA]">
                              frango
                            </span>
                          </div>
                          <div className="px-2">
                            <span className="font-numeric block text-xs font-semibold text-[#FAFAFA]">
                              ~{metrics.eggsCount} un
                            </span>
                            <span className="mt-0.5 block text-[10px] text-[#A1A1AA]">
                              ovos
                            </span>
                          </div>
                        </div>

                        <p className="prose-reading text-xs text-[#A1A1AA]">
                          <strong className="text-[#FAFAFA]">Referência Whey:</strong> 1 scoop
                          de <span className="font-numeric text-[#FAFAFA]">30g</span> de pó
                          entrega cerca de{' '}
                          <span className="font-numeric text-[#FAFAFA]">24g</span> de proteína
                          pura. Distribua entre 3 e 5 refeições ao dia.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </motion.div>

            {/* ACORDEÃO 2: DOSE DE CREATINA */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard
                accent={openCalc === 'creatine' ? 'crimson' : 'silver'}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCalc('creatine')}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/90">
                      <Zap className="h-4 w-4 text-[#DC2626]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                        Dose de Creatina
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">Manutenção contínua (0,07 g/kg)</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-numeric text-sm font-semibold text-[#FAFAFA]">
                      {metrics.creatineG.toFixed(1).replace('.', ',')} g/dia
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${openCalc === 'creatine' ? 'rotate-180 text-white' : ''
                        }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openCalc === 'creatine' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="space-y-3 p-5">
                        <div className="flex items-center justify-between rounded-xl bg-[#09090B]/75 px-4 py-3">
                          <span className="text-xs text-[#A1A1AA]">Cálculo exato</span>
                          <span className="font-numeric text-xs font-semibold text-[#FAFAFA]">
                            0,07 × {calcWeight.toFixed(1).replace('.', ',')} kg ={' '}
                            {metrics.creatineG.toFixed(1).replace('.', ',')}g
                          </span>
                        </div>
                        <p className="prose-reading text-xs text-[#A1A1AA]">
                          Consuma todos os dias, inclusive em dias de descanso, para manter
                          saturação intramuscular constante e melhor desempenho em séries de
                          alta intensidade.
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </motion.div>

            {/* ACORDEÃO 3: HIDRATAÇÃO DIÁRIA */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard
                accent={openCalc === 'hydration' ? 'crimson' : 'silver'}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCalc('hydration')}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/90">
                      <Droplets className="h-4 w-4 text-[#DC2626]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                        Hidratação Diária
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">
                        {hydrationDay === 'intenso' ? 'Treino intenso (45 ml/kg)' : 'Dia comum (35 ml/kg)'}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-numeric text-sm font-semibold text-[#FAFAFA]">
                      {(metrics.activeWaterMl / 1000).toFixed(2).replace('.', ',')} L
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${openCalc === 'hydration' ? 'rotate-180 text-white' : ''
                        }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openCalc === 'hydration' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="space-y-3.5 p-5">
                        <div className="grid grid-cols-2 gap-2.5">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setHydrationDay('normal')}
                            className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${hydrationDay === 'normal'
                              ? 'border-[#DC2626]/55 bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.06] bg-[#09090B]/70 text-[#A1A1AA]'
                              }`}
                          >
                            <span className="block text-xs font-semibold">
                              Dia Comum
                            </span>
                            <span className="font-numeric mt-0.5 block text-[11px] opacity-85">
                              35 ml/kg · {(metrics.waterNormalMl / 1000).toFixed(2)} L
                            </span>
                          </motion.button>
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setHydrationDay('intenso')}
                            className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors ${hydrationDay === 'intenso'
                              ? 'border-[#DC2626]/55 bg-[#991B1B]/22 text-white'
                              : 'border-white/[0.06] bg-[#09090B]/70 text-[#A1A1AA]'
                              }`}
                          >
                            <span className="block text-xs font-semibold">
                              Treino Intenso
                            </span>
                            <span className="font-numeric mt-0.5 block text-[11px] opacity-85">
                              45 ml/kg · {(metrics.waterIntenseMl / 1000).toFixed(2)} L
                            </span>
                          </motion.button>
                        </div>

                        <div className="flex items-center justify-between rounded-xl bg-[#09090B]/75 px-4 py-3 text-xs">
                          <span className="text-[#A1A1AA]">Garrafas de 500 ml</span>
                          <span className="font-numeric font-semibold text-[#FAFAFA]">
                            {metrics.bottles500} garrafas/dia
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </motion.div>

            {/* ACORDEÃO 4: TMB, GASTO CALÓRICO & IMC */}
            <motion.div variants={STAGGER_ITEM}>
              <SpotlightCard
                accent={openCalc === 'calories' ? 'crimson' : 'silver'}
                className="overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCalc('calories')}
                  className="flex w-full items-center justify-between gap-3 p-5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]/90">
                      <Flame className="h-4 w-4 text-[#DC2626]" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-semibold text-[#FAFAFA]">
                        Calorias (TMB / TDEE) &amp; IMC
                      </h3>
                      <p className="text-xs text-[#A1A1AA]">Fórmula Mifflin-St Jeor</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-numeric text-sm font-semibold text-[#FAFAFA]">
                      {metrics.tdee} kcal
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-[#A1A1AA] transition-transform duration-200 ${openCalc === 'calories' ? 'rotate-180 text-white' : ''
                        }`}
                    />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {openCalc === 'calories' && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={ACCORDION_TRANSITION}
                      className="overflow-hidden border-t border-white/[0.06]"
                    >
                      <div className="space-y-4 p-5">
                        <div>
                          <label className="block text-xs font-medium text-[#A1A1AA]">
                            Nível de Atividade
                          </label>
                          <select
                            value={calcActivity}
                            onChange={(e) => setCalcActivity(e.target.value as ActivityLevel)}
                            className="mt-1.5 w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#DC2626] focus:outline-none"
                          >
                            {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((key) => (
                              <option key={key} value={key}>
                                {ACTIVITY_FACTORS[key].label} ({ACTIVITY_FACTORS[key].factor}×) —{' '}
                                {ACTIVITY_FACTORS[key].desc}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <div className="rounded-xl bg-[#09090B]/75 p-3.5">
                            <span className="text-[11px] text-[#A1A1AA]">TMB (Basal)</span>
                            <p className="font-numeric mt-1 text-base font-semibold text-[#FAFAFA]">
                              {metrics.tmb} kcal
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#09090B]/75 p-3.5">
                            <span className="text-[11px] text-[#A1A1AA]">Gasto Total (TDEE)</span>
                            <p className="font-numeric mt-1 text-base font-semibold text-[#DC2626]">
                              {metrics.tdee} kcal
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="rounded-xl bg-[#09090B]/70 p-2.5">
                            <span className="block text-[10px] text-[#A1A1AA]">Déficit</span>
                            <span className="font-numeric mt-1 block text-xs font-semibold text-white">
                              {metrics.deficitMinKcal}–{metrics.deficitMaxKcal}
                            </span>
                          </div>
                          <div className="rounded-xl border border-[#DC2626]/35 bg-[#991B1B]/15 p-2.5">
                            <span className="block text-[10px] text-[#FAFAFA]">Manter</span>
                            <span className="font-numeric mt-1 block text-xs font-semibold text-white">
                              {metrics.tdee}
                            </span>
                          </div>
                          <div className="rounded-xl bg-[#09090B]/70 p-2.5">
                            <span className="block text-[10px] text-[#A1A1AA]">Superávit</span>
                            <span className="font-numeric mt-1 block text-xs font-semibold text-white">
                              {metrics.surplusMinKcal}–{metrics.surplusMaxKcal}
                            </span>
                          </div>
                        </div>

                        <div className="space-y-2 rounded-xl bg-[#09090B]/75 p-3.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#A1A1AA]">IMC Atual</span>
                            <span className="font-numeric text-right font-semibold text-white">
                              {metrics.bmi.toFixed(1).replace('.', ',')} · {metrics.bmiLabel}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#A1A1AA]">Referência (18,5–24,9)</span>
                            <span className="font-numeric font-medium text-[#FAFAFA]">
                              {metrics.idealWeightMin}–{metrics.idealWeightMax} kg
                            </span>
                          </div>
                          <div className="flex items-start gap-2 border-t border-white/[0.06] pt-2.5 text-[11px] text-[#A1A1AA]">
                            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                            <span className="prose-reading">
                              Massa muscular elevada pode elevar o IMC acima de 24,9 mesmo
                              com baixo percentual de gordura.
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </SpotlightCard>
            </motion.div>
            </div>

            {/* Botão Único para Salvar Metas */}
            <motion.div variants={STAGGER_ITEM} className="pt-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                disabled={savingTargets}
                onClick={() => void handleSaveMetricsToProfile()}
                className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-xs font-semibold disabled:opacity-50"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-4 w-4" />
                    Metas salvas no perfil
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    {savingTargets ? 'Salvando...' : 'Salvar Metas no Meu Perfil'}
                  </>
                )}
              </motion.button>
            </motion.div>
          </motion.div>
        )}

        {/* ===================== 3. BIBLIOTECA DE EXERCÍCIOS (135 GIFS REAIS) ===================== */}
        {subTab === 'library' && (
          <motion.div
            key="explore-library"
            initial={PAGE_TRANSITION.initial}
            animate={PAGE_TRANSITION.animate}
            exit={PAGE_TRANSITION.exit}
            transition={PAGE_TRANSITION.transition}
            className="space-y-4"
          >
            {profile.role === 'PROFISSIONAL' && onOpenAddExercise && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                onClick={() => {
                  triggerHaptic(10);
                  onOpenAddExercise();
                }}
                className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" />
                + Novo Exercício na Biblioteca
              </motion.button>
            )}

            <div className="flex items-center gap-2.5 rounded-2xl border border-white/[0.06] bg-[#111115]/90 px-4 py-3">
              <Search className="h-4 w-4 text-[#A1A1AA]" />
              <input
                type="text"
                value={libSearch}
                onChange={(e) => setLibSearch(e.target.value)}
                placeholder="Buscar exercício, máquina ou músculo..."
                className="w-full bg-transparent text-xs text-white placeholder:text-[#A1A1AA]/55 focus:outline-none"
              />
            </div>

            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              {(['Todos', ...availableMuscleGroups] as const).map((group) => {
                const active = libMuscle === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => {
                      triggerHaptic(6);
                      setLibMuscle(group);
                    }}
                    className="relative shrink-0 rounded-xl px-3.5 py-2 text-xs font-medium"
                  >
                    {active ? (
                      <motion.span
                        layoutId="library-muscle-pill"
                        transition={SPRING_PILL}
                        className="absolute inset-0 rounded-xl border border-[#DC2626]/50 bg-[#991B1B]/22"
                      />
                    ) : (
                      <span className="absolute inset-0 rounded-xl border border-white/[0.06] bg-[#111115]/80" />
                    )}
                    <span
                      className={`relative z-10 ${active ? 'font-semibold text-white' : 'text-[#A1A1AA]'
                        }`}
                    >
                      {group}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="font-numeric text-xs text-[#A1A1AA]">
              {filteredLibrary.length} exercício(s) · toque para abrir GIF e biomecânica
            </p>

            <div className="space-y-3">
              {filteredLibrary.map((ex) => (
                <motion.button
                  key={ex.id}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    triggerHaptic(10);
                    onInspectExercise(ex);
                  }}
                  className="glass-surface flex min-h-[76px] w-full items-center gap-3.5 rounded-2xl p-3.5 text-left transition-all duration-200 ease-out active:scale-[0.98] active:border-white/[0.16]"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white p-1">
                    <img
                      src={ex.gifUrl}
                      alt={ex.nomePt}
                      loading="lazy"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-medium text-[#DC2626]">
                      {ex.grupoMuscular} · {ex.equipamento}
                    </span>
                    <h3 className="mt-0.5 truncate text-sm font-semibold text-[#FAFAFA]">
                      {ex.nomePt}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                      {ex.musculoPrimario}
                    </p>
                  </div>
                  <PlayCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet Gestual: Leitura Editorial Completa */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              drag="y"
              dragListener={false}
              dragControls={articleDragControls}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 110 || info.velocity.y > 500) {
                  setSelectedArticle(null);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="native-scroll max-h-[88dvh] w-full max-w-[460px] overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-[#141417] p-5"
              style={{ paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 1.5rem) + 0.75rem)' }}
            >
              <div
                onPointerDown={(e) => articleDragControls.start(e)}
                className="-mt-2 mb-2 flex cursor-grab touch-none justify-center py-2 active:cursor-grabbing"
                aria-hidden="true"
              >
                <div className="h-1 w-10 rounded-full bg-white/20" />
              </div>

              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-medium text-[#DC2626]">
                  {selectedArticle.categoria}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Fechar artigo"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1C1C21] text-[#A1A1AA] active:scale-95 active:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2 className="mt-2 text-lg font-semibold leading-snug text-[#FAFAFA]">
                {selectedArticle.titulo}
              </h2>

              <div className="prose-reading mt-4 space-y-3.5 text-sm text-[#FAFAFA]/90">
                {selectedArticle.conteudoCompleto.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="mt-6 rounded-xl bg-[#09090B]/80 p-4">
                <span className="block text-[11px] font-medium text-[#A1A1AA]">
                  Base científica · EJ Consultoria
                </span>
                <p className="mt-1 text-xs font-medium text-[#FAFAFA]">
                  {selectedArticle.fonteCientifica}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet Admin: Publicar Dica Manual */}
      <AnimatePresence>
        {showManualModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowManualModal(false)}
          >
            <motion.form
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_SHEET}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublishManual}
              className="native-scroll max-h-[90dvh] w-full max-w-[460px] space-y-3.5 overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-[#141417] p-5"
              style={{ paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 1.5rem) + 0.75rem)' }}
            >
              <div className="mx-auto h-1 w-10 rounded-full bg-white/20" aria-hidden="true" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">
                  Publicar Dica Manual
                </h3>
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  aria-label="Fechar formulário de dica"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1C1C21] text-[#A1A1AA] active:scale-95 active:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                type="text"
                required
                value={manTitle}
                onChange={(e) => setManTitle(e.target.value)}
                placeholder="Título da curiosidade ou dica técnica"
                className="w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <select
                value={manCat}
                onChange={(e) => setManCat(e.target.value)}
                className="w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-xs text-white"
              >
                {CURIOSITY_CATEGORIES.filter((c) => c !== 'Todas').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={manResumo}
                onChange={(e) => setManResumo(e.target.value)}
                placeholder="Resumo curto para o card"
                className="w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <textarea
                rows={4}
                required
                value={manContent}
                onChange={(e) => setManContent(e.target.value)}
                placeholder="Conteúdo completo prático e embasado..."
                className="w-full rounded-xl border border-white/[0.06] bg-[#09090B] p-3.5 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <input
                type="text"
                value={manSource}
                onChange={(e) => setManSource(e.target.value)}
                placeholder="Fonte científica / Autoria"
                className="w-full rounded-xl border border-white/[0.06] bg-[#09090B] px-3.5 py-2.5 text-xs text-white"
              />

              <motion.button
                type="submit"
                whileTap={{ scale: 0.975 }}
                disabled={publishingManual}
                className="btn-crimson-accent w-full rounded-xl py-3.5 text-xs font-semibold disabled:opacity-50"
              >
                {publishingManual ? 'Publicando...' : 'Publicar no Feed Científico'}
              </motion.button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
