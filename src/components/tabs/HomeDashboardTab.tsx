import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Award,
  BookOpen,
  Calculator,
  Check,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  Scale,
  Target,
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
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';

interface HomeDashboardTabProps {
  profile: UserProfile;
  divisions: WorkoutDivision[];
  activeDivisionId: string;
  history: WorkoutHistoryEntry[];
  weightEntries: BodyWeightEntry[];
  onOpenDivision: (divisionId: string) => void;
  onNavigateTab: (tab: TabId, exploreSubTab?: 'curiosities' | 'calculators' | 'library') => void;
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

export function HomeDashboardTab({
  profile,
  divisions,
  activeDivisionId,
  history,
  weightEntries,
  onOpenDivision,
  onNavigateTab,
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

  const weeklyVolumeKg = useMemo(() => {
    const weekSet = new Set(weekDays.map((d) => d.iso));
    return history
      .filter((log) => weekSet.has(log.dateIso))
      .reduce((acc, item) => acc + item.totalVolumeKg, 0);
  }, [history, weekDays]);

  const heightMeters = Math.max(1.2, profile.heightCm / 100);
  const bmi = profile.currentWeightKg / (heightMeters * heightMeters);

  const sparkline = useMemo(() => {
    const sorted = [...weightEntries]
      .sort((a, b) => a.dateIso.localeCompare(b.dateIso))
      .slice(-6);
    if (sorted.length < 2) return null;

    const vals = sorted.map((p) => p.weightKg);
    const min = Math.min(...vals) - 0.8;
    const max = Math.max(...vals) + 0.8;
    const range = Math.max(0.5, max - min);
    const width = 260;
    const height = 52;

    const pts = sorted.map((p, idx) => {
      const x = (idx / (sorted.length - 1)) * width;
      const y = height - ((p.weightKg - min) / range) * (height - 12) - 6;
      return { x, y, weight: p.weightKg };
    });

    const linePath = pts
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');

    return { pts, linePath, width, height };
  }, [weightEntries]);

  const firstName = profile.displayName.split(/\s+/)[0] || 'Atleta';

  return (
    <div className="space-y-4 pb-6">
      {/* Cabeçalho Direto na Home — Zero Subtítulos Redundantes */}
      <section className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between gap-3">
          <h1 className="truncate font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-[#FAFAFA]">
            {getGreeting()}, {firstName}
          </h1>

          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#FAFAFA]">
            <Flame className="h-3 w-3 text-[#DC2626]" />
            {weeklySessionsCount}/{profile.weeklyGoalDays} sem
          </span>
        </div>

        {/* Linha limpa com 2 indicadores funcionais: Relógio + Badge interativo do objetivo */}
        <div className="flex flex-wrap items-center gap-2">
          {activeDivision && (
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                onOpenDivision(activeDivision.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#111115] px-3 py-1.5 text-[11px] font-medium text-[#FAFAFA] transition-colors hover:border-white/20 active:scale-[0.97]"
            >
              <Clock className="h-3.5 w-3.5 text-[#DC2626]" />
              <span>
                Treino {activeDivision.code} • ~{activeDivision.estimatedMinutes} min
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              triggerHaptic(10);
              onOpenProfileSection('diagnostic');
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/18 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:border-[#DC2626]/80 active:scale-[0.97]"
          >
            <Target className="h-3.5 w-3.5 text-[#DC2626]" />
            <span className="max-w-[175px] truncate">Foco: {profile.goal}</span>
          </button>
        </div>
      </section>

      {/* Card Destaque: Treino do Dia */}
      {activeDivision && (
        <SpotlightCard
          accent="crimson"
          onClick={() => {
            triggerHaptic(12);
            onOpenDivision(activeDivision.id);
          }}
          className="p-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 items-center rounded-md border border-[#DC2626]/55 bg-[#991B1B]/30 px-2 font-[family-name:var(--font-mono)] text-[10px] font-bold tracking-wider text-white">
                  TREINO {activeDivision.code}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  ~{activeDivision.estimatedMinutes} min
                </span>
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-[#FAFAFA]">
                {activeDivision.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#A1A1AA]">{activeDivision.focus}</p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
              <Dumbbell className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#A1A1AA]">Progresso de hoje</span>
              <span className="font-[family-name:var(--font-mono)] font-semibold tabular-nums text-[#FAFAFA]">
                {todaySetStats.completed}/{todaySetStats.total} séries (
                {todaySetStats.pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#18181E]">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(4, todaySetStats.pct)}%` }}
                transition={SPRING_NATIVE}
                className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]/90"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#A1A1AA]">
              {activeDivision.exercises.length} exercícios · guia prático e biomecânico
            </span>
            <span className="btn-metallic-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold">
              {todaySetStats.completed > 0 ? 'Continuar' : 'Iniciar Treino'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </SpotlightCard>
      )}

      {/* KPIs Compactos */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
              Volume
            </span>
            <Activity className="h-3.5 w-3.5 text-[#DC2626]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-[#FAFAFA]">
            {weeklyVolumeKg >= 1000
              ? `${(weeklyVolumeKg / 1000).toFixed(1)}t`
              : `${weeklyVolumeKg}kg`}
          </p>
          <p className="text-[10px] text-[#A1A1AA]">na semana</p>
        </div>

        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
              Peso
            </span>
            <Scale className="h-3.5 w-3.5 text-[#FAFAFA]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-[#FAFAFA]">
            {profile.currentWeightKg.toFixed(1)}
            <span className="ml-0.5 text-[10px] font-normal text-[#A1A1AA]">kg</span>
          </p>
          <p className="text-[10px] text-[#A1A1AA]">IMC {bmi.toFixed(1)}</p>
        </div>

        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
              Sessões
            </span>
            <Award className="h-3.5 w-3.5 text-[#FAFAFA]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-[#FAFAFA]">
            {history.length}
          </p>
          <p className="text-[10px] text-[#A1A1AA]">finalizadas</p>
        </div>
      </section>

      {/* Calendário Semanal de Constância -> Atalho direto para Histórico */}
      <SpotlightCard
        onClick={() => {
          triggerHaptic(10);
          onOpenProfileSection('history');
        }}
        className="p-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Constância Semanal
            </p>
            <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-semibold text-[#FAFAFA]">
              Dias Treinados
            </h3>
          </div>
          <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#DC2626]">
            Ver Histórico →
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const done = trainedDateSet.has(day.iso);
            const isToday = day.iso === todayIso;
            return (
              <div key={day.iso} className="flex flex-col items-center gap-1.5">
                <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  {day.shortLabel}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border font-[family-name:var(--font-mono)] text-xs font-semibold transition-all ${done
                      ? 'border-[#DC2626]/75 bg-[#991B1B]/30 text-white shadow-[0_0_12px_rgba(220,38,38,0.28)]'
                      : isToday
                        ? 'border-white/40 bg-[#18181E] text-white'
                        : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                    }`}
                >
                  {done ? <Check className="h-4 w-4 text-white" /> : day.dayNum}
                </div>
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      {/* Metas Diárias Salvas das Calculadoras */}
      {(profile.dailyProteinMinG || profile.dailyWaterMl || profile.dailyCreatineG) && (
        <SpotlightCard
          onClick={() => onNavigateTab('explore', 'calculators')}
          className="p-4"
        >
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Suas Metas Fisiológicas Diárias
            </span>
            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#DC2626]">
              Recalcular →
            </span>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] px-2.5 py-2">
              <span className="text-[9px] uppercase text-[#A1A1AA]">Proteína</span>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                {profile.dailyProteinMinG ?? 140}–{profile.dailyProteinMaxG ?? 172}g
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] px-2.5 py-2">
              <span className="text-[9px] uppercase text-[#A1A1AA]">Creatina</span>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                {(profile.dailyCreatineG ?? 5.5).toFixed(1)} g/dia
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#09090B] px-2.5 py-2">
              <span className="flex items-center gap-1 text-[9px] uppercase text-[#A1A1AA]">
                <Droplets className="h-2.5 w-2.5 text-[#DC2626]" />
                Água
              </span>
              <p className="mt-0.5 font-[family-name:var(--font-mono)] text-xs font-bold text-white">
                {((profile.dailyWaterMl ?? 3500) / 1000).toFixed(1)} L
              </p>
            </div>
          </div>
        </SpotlightCard>
      )}

      {/* CTA Reutilizável — EJ Consultoria */}
      <ConsultancyCtaCard
        studentName={profile.displayName}
        studentGoal={profile.goal}
        onRequestPersonalizedWorkout={onOpenRequestWorkout}
        onTrackWhatsAppClick={onTrackWhatsAppClick}
      />

      {/* Atalhos Rápidos 100% Educação Física */}
      <section>
        <p className="mb-2.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
          Explorar no EGYM
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              title: 'Fichas A / B / C',
              sub: 'Séries, cargas e timer',
              icon: Dumbbell,
              action: () => onNavigateTab('training'),
            },
            {
              title: 'Biblioteca de Exercícios',
              sub: 'Execução prática e biomecânica',
              icon: Dumbbell,
              action: () => onNavigateTab('explore', 'library'),
            },
            {
              title: 'Calculadoras Fitness',
              sub: 'Proteína, creatina, TDEE',
              icon: Calculator,
              action: () => onNavigateTab('explore', 'calculators'),
            },
            {
              title: 'Ciência do Treino',
              sub: 'Curiosidades atualizadas',
              icon: BookOpen,
              action: () => onNavigateTab('explore', 'curiosities'),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  item.action();
                }}
                className="glass-surface group flex flex-col items-start rounded-2xl p-3.5 text-left transition-all hover:border-[#DC2626]/50 active:scale-[0.98]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] group-hover:border-[#DC2626]/60">
                  <Icon className="h-4 w-4 text-[#DC2626]" />
                </span>
                <span className="mt-2.5 font-[family-name:var(--font-display)] text-xs font-bold text-[#FAFAFA]">
                  {item.title}
                </span>
                <span className="mt-0.5 text-[11px] text-[#A1A1AA]">
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curva Compacta de Peso Corporal -> Atalho direto para Evolução */}
      {sparkline && (
        <SpotlightCard
          onClick={() => {
            triggerHaptic(10);
            onOpenProfileSection('evolution');
          }}
          className="p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Evolução Corporal
              </p>
              <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-semibold text-[#FAFAFA]">
                Meta: {profile.targetWeightKg.toFixed(1)} kg
              </h3>
            </div>
            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#DC2626]">
              Ver Evolução →
            </span>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5">
            <svg
              viewBox={`0 0 ${sparkline.width} ${sparkline.height}`}
              className="h-12 w-full overflow-visible"
              aria-label="Evolução de peso corporal"
            >
              <defs>
                <linearGradient id="egym-weight-line" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#A1A1AA" />
                  <stop offset="65%" stopColor="#FAFAFA" />
                  <stop offset="100%" stopColor="#DC2626" />
                </linearGradient>
              </defs>
              <path
                d={sparkline.linePath}
                fill="none"
                stroke="url(#egym-weight-line)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {sparkline.pts.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={idx === sparkline.pts.length - 1 ? 3.8 : 2.5}
                  fill={idx === sparkline.pts.length - 1 ? '#DC2626' : '#FAFAFA'}
                  stroke="#09090B"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
            <div className="mt-1 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
              {sparkline.pts.map((pt, idx) => (
                <span key={idx} className="tabular-nums">
                  {pt.weight.toFixed(1)}
                </span>
              ))}
            </div>
          </div>
        </SpotlightCard>
      )}
    </div>
  );
}
