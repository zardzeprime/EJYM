import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { ConsultancyCtaCard } from '../ConsultancyCtaCard.tsx';
import type { ConsultationCategoryId } from '../../config/contact.ts';
import type {
  BodyWeightEntry,
  TabId,
  UserProfile,
  WorkoutDivision,
  WorkoutHistoryEntry,
} from '../../types/app.ts';
import { getTodayIso } from '../../data/defaultData.ts';
import { triggerHaptic } from '../../lib/integrations.ts';
import {
  SPRING_PROGRESS,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../../lib/motion.ts';

interface HomeDashboardTabProps {
  profile: UserProfile;
  divisions: WorkoutDivision[];
  activeDivisionId: string;
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  onOpenDivision: (divisionId: string) => void;
  onNavigateTab: (
    tab: TabId,
    exploreSubTab?: 'curiosities' | 'calculators' | 'library'
  ) => void;
  onOpenProfileSection: (section: 'diagnostic' | 'history' | 'evolution') => void;
  onOpenRequestWorkout: () => void;
  onTrackWhatsAppClick: (category: ConsultationCategoryId, summary: string) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getCurrentWeekDates(): Array<{ iso: string; shortLabel: string; dayNum: string }> {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);

  const labels = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  return labels.map((shortLabel, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dayStr = String(d.getDate()).padStart(2, '0');
    return { iso: `${y}-${m}-${dayStr}`, shortLabel, dayNum: dayStr };
  });
}

/**
 * Início 100% Mobile-Native — Ultra-limpo, respirável e direto:
 * Saudação personalizada + Card Hero do Treino do Dia + Resumo Visual da Semana + CTA Discreto EJ.
 */
export function HomeDashboardTab({
  profile,
  divisions,
  activeDivisionId,
  history,
  weightEntries,
  onOpenDivision,
  onOpenProfileSection,
  onOpenRequestWorkout,
  onTrackWhatsAppClick,
}: HomeDashboardTabProps) {
  const todayIso = getTodayIso();
  const weekDays = useMemo(() => getCurrentWeekDates(), []);

  const activeDivision =
    divisions.find((d) => d.id === activeDivisionId) ?? divisions[0];

  const todaySetStats = useMemo(() => {
    let completed = 0;
    let total = 0;
    for (const ex of activeDivision?.exercises ?? []) {
      for (const s of ex.sets) {
        total += 1;
        if (s.completed) completed += 1;
      }
    }
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, pct };
  }, [activeDivision]);

  const trainedDateSet = useMemo(
    () => new Set(history.map((l) => l.dateIso)),
    [history]
  );

  const weeklySessionsCount = useMemo(
    () => weekDays.filter((d) => trainedDateSet.has(d.iso)).length,
    [weekDays, trainedDateSet]
  );

  const weeklyGoalPct = useMemo(
    () =>
      Math.min(
        100,
        Math.round((weeklySessionsCount / Math.max(1, profile.weeklyGoalDays)) * 100)
      ),
    [weeklySessionsCount, profile.weeklyGoalDays]
  );

  const latestWeight = useMemo(() => {
    if (weightEntries.length === 0) return profile.currentWeightKg;
    const sorted = [...weightEntries].sort((a, b) =>
      b.dateIso.localeCompare(a.dateIso)
    );
    return sorted[0].weightKg;
  }, [weightEntries, profile.currentWeightKg]);

  const firstName = profile.displayName.split(/\s+/)[0] || 'Atleta';

  return (
    <motion.div
      variants={STAGGER_CONTAINER}
      initial="hidden"
      animate="show"
      className="space-y-5"
    >
      {/* Saudação Limpa & 2 Indicadores Funcionais */}
      <motion.section variants={STAGGER_ITEM} className="space-y-3 pt-1">
        <h1 className="truncate text-[22px] font-semibold tracking-[-0.02em] text-[#FAFAFA]">
          {getGreeting()}, {firstName}
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {activeDivision && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.975 }}
              onClick={() => {
                triggerHaptic(10);
                onOpenDivision(activeDivision.id);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/[0.07] bg-[#141417]/95 px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.98]"
            >
              <Clock className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>
                Treino {activeDivision.code} ·{' '}
                <span className="font-numeric text-[#A1A1AA]">
                  ~{activeDivision.estimatedMinutes} min
                </span>
              </span>
            </motion.button>
          )}

          <motion.button
            type="button"
            whileTap={{ scale: 0.975 }}
            onClick={() => {
              triggerHaptic(10);
              onOpenProfileSection('diagnostic');
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#DC2626]/30 bg-[#991B1B]/18 px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.98]"
          >
            <Target className="h-3.5 w-3.5 text-[#DC2626]" />
            <span className="max-w-[180px] truncate">Foco: {profile.goal}</span>
          </motion.button>
        </div>
      </motion.section>

      {/* 1. Card Hero do Treino do Dia */}
      {activeDivision && (
        <motion.section variants={STAGGER_ITEM}>
          <SpotlightCard accent="crimson" className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-numeric text-[11px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
                Treino {activeDivision.code}
              </span>
              <span className="font-numeric text-xs text-[#A1A1AA]">
                {activeDivision.exercises.length} exercícios · ~
                {activeDivision.estimatedMinutes} min
              </span>
            </div>

            <h2 className="mt-2 text-xl font-semibold text-[#FAFAFA]">
              {activeDivision.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA]">
              {activeDivision.focus}
            </p>

            {/* Barra de Progresso Animada do Dia */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#A1A1AA]">Progresso de hoje</span>
                <span className="font-numeric font-semibold text-[#FAFAFA]">
                  {todaySetStats.completed}/{todaySetStats.total} séries
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{
                    width: `${todaySetStats.pct > 0 ? Math.max(6, todaySetStats.pct) : 0}%`,
                  }}
                  transition={SPRING_PROGRESS}
                  className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]/90"
                />
              </div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                triggerHaptic(12);
                onOpenDivision(activeDivision.id);
              }}
              className="btn-crimson-accent mt-5 flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-semibold transition-all duration-200 ease-out active:scale-[0.98]"
            >
              <Play className="h-4 w-4 fill-current" />
              {todaySetStats.completed > 0 ? 'Continuar Treino' : 'Iniciar Treino'}
            </motion.button>
          </SpotlightCard>
        </motion.section>
      )}

      {/* 2. Resumo Visual da Semana */}
      <motion.section variants={STAGGER_ITEM}>
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[18px] font-semibold text-[#FAFAFA]">
                Sua Semana
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#A1A1AA]">
                <span className="font-numeric font-semibold text-[#FAFAFA]">
                  {weeklySessionsCount}/{profile.weeklyGoalDays}
                </span>{' '}
                treinos concluídos
              </p>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                triggerHaptic(8);
                onOpenProfileSection('history');
              }}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-white/[0.07] bg-[#09090B]/85 px-3.5 py-2 text-xs font-medium text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.98]"
            >
              Histórico
              <ArrowRight className="h-3.5 w-3.5 text-[#DC2626]" />
            </motion.button>
          </div>

          <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${weeklyGoalPct}%` }}
              transition={SPRING_PROGRESS}
              className="h-full rounded-full bg-gradient-to-r from-[#991B1B] to-[#DC2626]"
            />
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1">
            {weekDays.map((day, idx) => {
              const done = trainedDateSet.has(day.iso);
              const isToday = day.iso === todayIso;
              return (
                <motion.button
                  key={day.iso}
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.08 + idx * 0.035,
                    duration: 0.24,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    triggerHaptic(8);
                    onOpenProfileSection('history');
                  }}
                  className="flex min-h-[56px] flex-col items-center justify-center gap-1.5"
                >
                  <span
                    className={`text-[11px] font-medium ${
                      isToday ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'
                    }`}
                  >
                    {day.shortLabel}
                  </span>
                  <span
                    className={`font-numeric flex h-9 w-9 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-200 ${
                      done
                        ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-[0_0_14px_rgba(220,38,38,0.42)]'
                        : isToday
                          ? 'border-white/40 bg-[#1C1C21] text-[#FAFAFA]'
                          : 'border-white/[0.07] bg-[#09090B]/70 text-[#A1A1AA]'
                    }`}
                  >
                    {done ? (
                      <Check className="h-4 w-4" strokeWidth={2.6} />
                    ) : (
                      day.dayNum
                    )}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <TrendingUp className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>Peso atual</span>
              <span className="font-numeric font-semibold text-[#FAFAFA]">
                {latestWeight.toFixed(1).replace('.', ',')} kg
              </span>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                triggerHaptic(8);
                onOpenProfileSection('evolution');
              }}
              className="inline-flex min-h-[40px] items-center gap-1 px-2 text-xs font-semibold text-[#DC2626] transition-all duration-200 ease-out active:scale-[0.97] active:text-white"
            >
              Ver Evolução
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </SpotlightCard>
      </motion.section>

      {/* 3. Card Discreto de Consultoria (CTA) no Rodapé */}
      <motion.section variants={STAGGER_ITEM}>
        <ConsultancyCtaCard
          studentName={profile.displayName}
          studentGoal={profile.goal}
          compact
          onRequestPersonalizedWorkout={onOpenRequestWorkout}
          onTrackWhatsAppClick={onTrackWhatsAppClick}
        />
      </motion.section>
    </motion.div>
  );
}
