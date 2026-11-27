import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  Calculator,
  Check,
  Droplets,
  Dumbbell,
  Flame,
  PlayCircle,
  Plus,
  RefreshCw,
  Save,
  Search,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { SkeletonCard } from '../SkeletonBlock.tsx';
import { EXERCISE_LIBRARY, MUSCLE_GROUPS } from '../../data/exerciseLibrary.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type {
  ActivityLevel,
  ExerciseLibraryItem,
  MuscleGroup,
  SexOption,
  TrainingCuriosity,
  UserProfile,
} from '../../types/app.ts';

export type ExploreSubTab = 'curiosities' | 'calculators' | 'library';

interface ExploreTabProps {
  profile: UserProfile;
  subTab: ExploreSubTab;
  curiosities: TrainingCuriosity[];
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
  loadingCuriosities,
  generatingCuriosities,
  onChangeSubTab,
  onForceGenerateCuriosities,
  onPublishManualCuriosity,
  onSaveCalculatorTargets,
  onInspectExercise,
}: ExploreTabProps) {
  // ===== CURIOSIDADES =====
  const [catFilter, setCatFilter] = useState<string>('Todas');
  const [selectedArticle, setSelectedArticle] = useState<TrainingCuriosity | null>(null);
  const [showManualModal, setShowManualModal] = useState(false);
  const [manTitle, setManTitle] = useState('');
  const [manCat, setManCat] = useState('Biomecânica');
  const [manResumo, setManResumo] = useState('');
  const [manContent, setManContent] = useState('');
  const [manSource, setManSource] = useState('Esdras Oliveira · EJ Consultoria');
  const [publishingManual, setPublishingManual] = useState(false);

  // ===== CALCULADORAS FITNESS =====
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

  // ===== BIBLIOTECA DE EXERCÍCIOS =====
  const [libSearch, setLibSearch] = useState('');
  const [libMuscle, setLibMuscle] = useState<MuscleGroup | 'Todos'>('Todos');

  const filteredCuriosities = useMemo(() => {
    if (catFilter === 'Todas') return curiosities;
    return curiosities.filter(
      (c) => c.categoria.toLowerCase() === catFilter.toLowerCase()
    );
  }, [curiosities, catFilter]);

  const filteredLibrary = useMemo(() => {
    const q = libSearch
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
    return EXERCISE_LIBRARY.filter((ex) => {
      if (libMuscle !== 'Todos' && ex.grupoMuscular !== libMuscle) return false;
      if (!q) return true;
      const hay = `${ex.nomePt} ${ex.grupoMuscular} ${ex.musculoPrimario} ${ex.equipamento}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [libSearch, libMuscle]);

  // Cálculos científicos auditados com 100% de precisão (V3.1)
  const metrics = useMemo(() => {
    const w = Math.max(35, Math.min(220, calcWeight));
    const h = Math.max(130, Math.min(225, calcHeight));
    const age = Math.max(14, Math.min(90, calcAge));

    // 1. Proteína Diária (1,2g/kg saúde | 1,8–2,2g/kg hipertrofia | 2,0–2,4g/kg cutting)
    // 1 scoop padrão de 30g de pó de Whey entrega ~24g de proteína pura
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

    // 2. Creatina (manutenção exata: 0,07g × peso corporal com 1 casa decimal)
    const creatineG = Number((w * 0.07).toFixed(1));

    // 3. Hidratação (35ml × kg dias comuns; 45ml × kg treino intenso)
    const waterNormalMl = Math.round(w * 35);
    const waterIntenseMl = Math.round(w * 45);
    const activeWaterMl =
      hydrationDay === 'normal' ? waterNormalMl : waterIntenseMl;
    const bottles500 = Number((activeWaterMl / 500).toFixed(1));

    // 4. IMC (kg / m²), Faixa Saudável (18,5 a 24,9) & Mifflin-St Jeor (TMB / TDEE)
    const hMeters = h / 100;
    const bmi = Number((w / (hMeters * hMeters)).toFixed(1));
    const idealWeightMin = Number((18.5 * hMeters * hMeters).toFixed(1));
    const idealWeightMax = Number((24.9 * hMeters * hMeters).toFixed(1));

    const bmiLabel =
      bmi < 18.5
        ? 'Abaixo do peso'
        : bmi <= 24.9
          ? 'Faixa de referência (18,5–24,9)'
          : bmi < 30
            ? 'Acima da referência / avaliar massa magra'
            : 'Elevado · avaliar composição corporal';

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
      proteinAvg,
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

  return (
    <div className="space-y-4 pb-8">
      {/* Header Limpo da Aba Explorar — Zero Subtítulos Redundantes */}
      <div className="pt-1">
        <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#FAFAFA]">
          Explorar
        </h1>
      </div>

      {/* Sub-abas com layoutId */}
      <div className="relative grid grid-cols-3 rounded-2xl border border-white/[0.08] bg-[#111115] p-1">
        {[
          { id: 'curiosities' as const, label: 'Ciência', icon: BookOpen },
          { id: 'calculators' as const, label: 'Calculadoras', icon: Calculator },
          { id: 'library' as const, label: 'Exercícios', icon: Dumbbell },
        ].map((item) => {
          const Icon = item.icon;
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onChangeSubTab(item.id);
              }}
              className="relative flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold"
            >
              {active && (
                <motion.span
                  layoutId="explore-subtab-pill"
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

      {/* ===================== 1. FEED DE CURIOSIDADES (AUTO 3 DIAS GEMINI) ===================== */}
      {subTab === 'curiosities' && (
        <div className="space-y-3.5">
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[9px] font-semibold uppercase tracking-wider text-[#DC2626]">
                  <Sparkles className="h-3 w-3" />
                  Atualização Automática a cada 3 dias
                </span>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                  Curiosidades &amp; Ciência do Treino
                </h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                  Fisiologia do exercício, biomecânica e nutrição traduzidas para a sua
                  prática diária.
                </p>
              </div>
            </div>

            {profile.role === 'PROFISSIONAL' && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-3">
                <button
                  type="button"
                  disabled={generatingCuriosities}
                  onClick={() => {
                    triggerHaptic(12);
                    void onForceGenerateCuriosities();
                  }}
                  className="btn-crimson-accent flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${generatingCuriosities ? 'animate-spin' : ''}`}
                  />
                  {generatingCuriosities ? 'Gerando...' : 'Gerar 3 (Gemini)'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowManualModal(true)}
                  className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold"
                >
                  <Plus className="h-3.5 w-3.5 text-[#DC2626]" />
                  Dica Manual
                </button>
              </div>
            )}
          </SpotlightCard>

          {/* Filtros de Categoria */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {CURIOSITY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition-colors ${
                  catFilter === cat
                    ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                    : 'border-white/[0.08] bg-[#111115] text-[#A1A1AA]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Lista com Skeleton real durante carregamento */}
          {loadingCuriosities || generatingCuriosities ? (
            <div className="space-y-3">
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
              <SkeletonCard lines={2} />
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredCuriosities.map((item) => (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    triggerHaptic(8);
                    setSelectedArticle(item);
                  }}
                  className="glass-surface block w-full rounded-2xl p-4 text-left transition-colors hover:border-[#DC2626]/45"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md border border-[#DC2626]/45 bg-[#991B1B]/20 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-semibold uppercase tracking-wider text-white">
                      {item.categoria}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                      {formatDatePt(item.criadoEm)}
                    </span>
                  </div>
                  <h3 className="mt-2 font-[family-name:var(--font-display)] text-sm font-bold leading-snug text-[#FAFAFA]">
                    {item.titulo}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    {item.resumo}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[10px]">
                    <span className="truncate pr-2 font-[family-name:var(--font-mono)] text-[#A1A1AA]/80">
                      {item.fonteCientifica}
                    </span>
                    <span className="shrink-0 font-semibold text-[#DC2626]">
                      Ler completo →
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ===================== 2. SUITE DE 4 CALCULADORAS FITNESS ===================== */}
      {subTab === 'calculators' && (
        <div className="space-y-4">
          {/* Painel Base de Biometria (sincronizado entre todas as 4 calculadoras) */}
          <SpotlightCard className="space-y-3.5 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                Seus Dados Base
              </h2>
              <div className="flex rounded-lg border border-white/[0.08] bg-[#09090B] p-0.5">
                {(['masculino', 'feminino'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setCalcSex(s)}
                    className={`rounded-md px-2.5 py-1 text-[10px] font-semibold capitalize ${
                      calcSex === s
                        ? 'bg-[#991B1B]/35 text-white'
                        : 'text-[#A1A1AA]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders responsivos: Peso, Altura, Idade */}
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Peso Corporal</span>
                  <span className="font-[family-name:var(--font-mono)] font-bold tabular-nums text-white">
                    {calcWeight.toFixed(1)} kg
                  </span>
                </div>
                <input
                  type="range"
                  min={40}
                  max={150}
                  step={0.5}
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(parseFloat(e.target.value))}
                  className="ej-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Altura</span>
                  <span className="font-[family-name:var(--font-mono)] font-bold tabular-nums text-white">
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
                  className="ej-slider mt-1.5 w-full"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">Idade</span>
                  <span className="font-[family-name:var(--font-mono)] font-bold tabular-nums text-white">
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
                  className="ej-slider mt-1.5 w-full"
                />
              </div>
            </div>
          </SpotlightCard>

          {/* CALCULADORA 1: PROTEÍNA DIÁRIA & WHEY PROTEIN */}
          <SpotlightCard accent="crimson" className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dumbbell className="h-4 w-4 text-[#DC2626]" />
                <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  1. Proteína Diária &amp; Whey
                </h3>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#DC2626]">
                {metrics.proteinMin === metrics.proteinMax
                  ? `${metrics.proteinMin}g/dia`
                  : `${metrics.proteinMin}g – ${metrics.proteinMax}g/dia`}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'saude' as const, label: 'Saúde', ratio: '1,2g/kg' },
                { id: 'hipertrofia' as const, label: 'Hipertrofia', ratio: '1,8–2,2g/kg' },
                { id: 'cutting' as const, label: 'Cutting', ratio: '2,0–2,4g/kg' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProteinGoal(opt.id)}
                  className={`rounded-xl border px-2 py-2 text-center transition-colors ${
                    proteinGoal === opt.id
                      ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                      : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                  }`}
                >
                  <span className="block text-[11px] font-bold">{opt.label}</span>
                  <span className="font-[family-name:var(--font-mono)] text-[9px] opacity-80">
                    {opt.ratio}
                  </span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5 text-center">
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                  ~{metrics.wheyScoops} scoops
                </span>
                <span className="text-[9px] text-[#A1A1AA]">
                  ~{metrics.wheyPowderGrams}g pó Whey
                </span>
              </div>
              <div className="border-x border-white/[0.08]">
                <span className="block font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                  ~{metrics.chickenGrams}g
                </span>
                <span className="text-[9px] text-[#A1A1AA]">peito frango</span>
              </div>
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                  ~{metrics.eggsCount} un
                </span>
                <span className="text-[9px] text-[#A1A1AA]">ovos inteiros</span>
              </div>
            </div>
            <p className="rounded-xl border border-white/[0.07] bg-[#09090B]/70 px-3 py-2 text-[11px] leading-relaxed text-[#A1A1AA]">
              <strong className="text-white">Atenção ao Whey:</strong> 1 scoop padrão de{' '}
              <strong className="text-white">30g de pó</strong> entrega aproximadamente{' '}
              <strong className="text-white">24g de proteína pura</strong>. Combine
              alimentação sólida e suplementação ao longo de 3 a 5 refeições.
            </p>
          </SpotlightCard>

          {/* CALCULADORA 2: DOSE DE CREATINA */}
          <SpotlightCard className="space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-[#DC2626]" />
                <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  2. Dose de Creatina
                </h3>
              </div>
              <span className="rounded-lg border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-sm font-bold text-white">
                {metrics.creatineG.toFixed(1)} g/dia
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
              Manutenção diária exata:{' '}
              <strong className="text-white">
                0,07g × {calcWeight.toFixed(1)} kg = {metrics.creatineG.toFixed(1)}g
              </strong>
              . Consuma todos os dias (inclusive sem treino) de forma contínua para
              manter os estoques musculares saturados.
            </p>
          </SpotlightCard>

          {/* CALCULADORA 3: HIDRATAÇÃO DIÁRIA */}
          <SpotlightCard className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Droplets className="h-4 w-4 text-[#DC2626]" />
                <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  3. Hidratação Diária
                </h3>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-sm font-bold text-white">
                {(metrics.activeWaterMl / 1000).toFixed(2)} L
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setHydrationDay('normal')}
                className={`rounded-xl border px-3 py-2 text-left text-xs ${
                  hydrationDay === 'normal'
                    ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                    : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                }`}
              >
                <span className="block font-bold">Dia Comum (35ml/kg)</span>
                <span className="font-[family-name:var(--font-mono)] text-[10px]">
                  {(metrics.waterNormalMl / 1000).toFixed(2)} L ({metrics.waterNormalMl} ml)
                </span>
              </button>
              <button
                type="button"
                onClick={() => setHydrationDay('intenso')}
                className={`rounded-xl border px-3 py-2 text-left text-xs ${
                  hydrationDay === 'intenso'
                    ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                    : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                }`}
              >
                <span className="block font-bold">Treino Intenso (45ml/kg)</span>
                <span className="font-[family-name:var(--font-mono)] text-[10px]">
                  {(metrics.waterIntenseMl / 1000).toFixed(2)} L ({metrics.waterIntenseMl} ml)
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs">
              <span className="text-[#A1A1AA]">Equivalente em garrafas de 500ml</span>
              <span className="font-[family-name:var(--font-mono)] font-bold text-white">
                {metrics.bottles500} garrafas
              </span>
            </div>
          </SpotlightCard>

          {/* CALCULADORA 4: TMB, GASTO CALÓRICO (MIFFLIN-ST JEOR) & IMC */}
          <SpotlightCard className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#DC2626]" />
                <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                  4. TMB, Gasto Calórico &amp; IMC
                </h3>
              </div>
            </div>

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Fator de Atividade (Mifflin-St Jeor · 1,2 a 1,9)
              </label>
              <select
                value={calcActivity}
                onChange={(e) => setCalcActivity(e.target.value as ActivityLevel)}
                className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
              >
                {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {ACTIVITY_FACTORS[key].label} ({ACTIVITY_FACTORS[key].factor}×) —{' '}
                    {ACTIVITY_FACTORS[key].desc}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
                <span className="text-[10px] text-[#A1A1AA]">TMB (Basal)</span>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] text-base font-bold text-white">
                  {metrics.tmb} kcal
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
                <span className="text-[10px] text-[#A1A1AA]">Gasto Total (TDEE)</span>
                <p className="mt-0.5 font-[family-name:var(--font-mono)] text-base font-bold text-[#DC2626]">
                  {metrics.tdee} kcal
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5">
                <span className="block text-[9px] uppercase text-[#A1A1AA]">
                  Déficit Seguro
                </span>
                <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-[11px] font-bold text-white">
                  {metrics.deficitMinKcal}–{metrics.deficitMaxKcal}
                </span>
                <span className="text-[9px] text-[#A1A1AA]">-400 a -500 kcal</span>
              </div>
              <div className="rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/15 p-2.5">
                <span className="block text-[9px] uppercase text-[#FAFAFA]">
                  Manutenção
                </span>
                <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-[11px] font-bold text-white">
                  {metrics.tdee}
                </span>
                <span className="text-[9px] text-[#A1A1AA]">kcal/dia</span>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5">
                <span className="block text-[9px] uppercase text-[#A1A1AA]">
                  Superávit Limpo
                </span>
                <span className="mt-0.5 block font-[family-name:var(--font-mono)] text-[11px] font-bold text-white">
                  {metrics.surplusMinKcal}–{metrics.surplusMaxKcal}
                </span>
                <span className="text-[9px] text-[#A1A1AA]">+300 a +400 kcal</span>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">IMC Atual (kg/m²):</span>
                <span className="text-right font-[family-name:var(--font-mono)] font-bold text-white">
                  {metrics.bmi.toFixed(1)} · {metrics.bmiLabel}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">Peso Referência (18,5–24,9):</span>
                <span className="font-[family-name:var(--font-mono)] font-semibold text-[#FAFAFA]">
                  {metrics.idealWeightMin} kg – {metrics.idealWeightMax} kg
                </span>
              </div>
              <div className="flex items-start gap-2 border-t border-white/[0.07] pt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                <span>
                  <strong className="text-white">Nota técnica:</strong> massa muscular
                  elevada altera a leitura isolada do IMC — praticantes de musculação podem
                  apresentar IMC acima de 24,9 mesmo com baixo percentual de gordura.
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={savingTargets}
              onClick={() => void handleSaveMetricsToProfile()}
              className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold disabled:opacity-50"
            >
              {savedNotice ? (
                <>
                  <Check className="h-4 w-4" />
                  Metas Salvas no Seu Perfil!
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {savingTargets ? 'Salvando...' : 'Salvar Todas as Metas no Meu Perfil'}
                </>
              )}
            </button>
          </SpotlightCard>
        </div>
      )}

      {/* ===================== 3. BIBLIOTECA DE EXERCÍCIOS ===================== */}
      {subTab === 'library' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111115] px-3 py-2.5">
            <Search className="h-4 w-4 text-[#A1A1AA]" />
            <input
              type="text"
              value={libSearch}
              onChange={(e) => setLibSearch(e.target.value)}
              placeholder="Buscar exercício, máquina ou músculo (ex.: Peck Deck, Hack)..."
              className="w-full bg-transparent text-xs text-white placeholder:text-[#A1A1AA]/60 focus:outline-none"
            />
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {(['Todos', ...MUSCLE_GROUPS] as const).map((group) => (
              <button
                key={group}
                type="button"
                onClick={() => setLibMuscle(group)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-semibold ${
                  libMuscle === group
                    ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                    : 'border-white/[0.08] bg-[#111115] text-[#A1A1AA]'
                }`}
              >
                {group}
              </button>
            ))}
          </div>

          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            Biblioteca de Exercícios · {filteredLibrary.length} exercício(s) · Toque para guia prático e biomecânica
          </p>

          <div className="grid grid-cols-1 gap-2.5">
            {filteredLibrary.map((ex) => (
              <motion.button
                key={ex.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  triggerHaptic(10);
                  onInspectExercise(ex);
                }}
                className="glass-surface flex items-center gap-3 rounded-2xl p-2.5 text-left transition-colors hover:border-[#DC2626]/50"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white p-1">
                  <img
                    src={ex.gifUrl}
                    alt={ex.nomePt}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#DC2626]">
                    {ex.grupoMuscular} · {ex.equipamento}
                  </span>
                  <h3 className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                    {ex.nomePt}
                  </h3>
                  <p className="mt-0.5 truncate text-[11px] text-[#A1A1AA]">
                    Alvo: {ex.musculoPrimario}
                  </p>
                </div>
                <PlayCircle className="h-5 w-5 shrink-0 text-[#DC2626]" />
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Leitura Completa da Curiosidade */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              className="native-scroll max-h-[86dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-5 sm:rounded-3xl"
              style={{ paddingBottom: 'calc(max(var(--sab), 1.2rem) + 0.5rem)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-md border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase text-white">
                  {selectedArticle.categoria}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181E] text-[#A1A1AA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2 className="mt-3 font-[family-name:var(--font-display)] text-lg font-bold leading-snug text-[#FAFAFA]">
                {selectedArticle.titulo}
              </h2>

              <div className="mt-3.5 space-y-3 text-sm leading-relaxed text-[#FAFAFA]/90">
                {selectedArticle.conteudoCompleto.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#09090B] p-3">
                <span className="block font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                  Base Científica · EJ Consultoria
                </span>
                <p className="mt-1 text-xs font-medium text-[#FAFAFA]">
                  {selectedArticle.fonteCientifica}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Admin: Publicar Dica Manual */}
      <AnimatePresence>
        {showManualModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setShowManualModal(false)}
          >
            <motion.form
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handlePublishManual}
              className="glass-surface w-full max-w-md space-y-3 rounded-3xl p-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                  Publicar Dica Manual (Treinador)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowManualModal(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] text-[#A1A1AA]"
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
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <select
                value={manCat}
                onChange={(e) => setManCat(e.target.value)}
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs text-white"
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
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <textarea
                rows={4}
                required
                value={manContent}
                onChange={(e) => setManContent(e.target.value)}
                placeholder="Conteúdo completo prático e embasado..."
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
              />

              <input
                type="text"
                value={manSource}
                onChange={(e) => setManSource(e.target.value)}
                placeholder="Fonte científica / Autoria"
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white"
              />

              <button
                type="submit"
                disabled={publishingManual}
                className="btn-crimson-accent w-full rounded-xl py-3 text-xs font-bold disabled:opacity-50"
              >
                {publishingManual ? 'Publicando...' : 'Publicar no Feed Científico'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
