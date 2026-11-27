import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Award,
  Check,
  Code2,
  Cpu,
  Dumbbell,
  Flame,
  MessageCircle,
  Scale,
  Sparkles,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import type {
  AiAssistantMode,
  BodyWeightEntry,
  TabId,
  UserProfile,
  WorkoutDivision,
  WorkoutSessionLog,
} from '../../types/app.ts';
import { getTodayIso } from '../../data/defaultData.ts';
import { triggerHaptic } from '../../lib/integrations.ts';

interface HomeDashboardTabProps {
  profile: UserProfile;
  divisions: WorkoutDivision[];
  activeDivisionId: string;
  workoutLogs: WorkoutSessionLog[];
  weightEntries: BodyWeightEntry[];
  onOpenDivision: (divisionId: string) => void;
  onNavigateTab: (tab: TabId, aiMode?: AiAssistantMode) => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function getCurrentWeekDates(): Array<{ iso: string; shortLabel: string; dayNum: string }> {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon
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
    return {
      iso: `${y}-${m}-${dayStr}`,
      shortLabel,
      dayNum: dayStr,
    };
  });
}

export function HomeDashboardTab({
  profile,
  divisions,
  activeDivisionId,
  workoutLogs,
  weightEntries,
  onOpenDivision,
  onNavigateTab,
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
    () => new Set(workoutLogs.map((l) => l.dateIso)),
    [workoutLogs]
  );

  const weeklySessionsCount = useMemo(
    () => weekDays.filter((d) => trainedDateSet.has(d.iso)).length,
    [weekDays, trainedDateSet]
  );

  const weeklyVolumeKg = useMemo(() => {
    const weekSet = new Set(weekDays.map((d) => d.iso));
    return workoutLogs
      .filter((log) => weekSet.has(log.dateIso))
      .reduce((acc, item) => acc + item.totalVolumeKg, 0);
  }, [workoutLogs, weekDays]);

  const heightMeters = Math.max(1.2, profile.heightCm / 100);
  const bmi = profile.currentWeightKg / (heightMeters * heightMeters);

  // Sparkline points for body weight evolution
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
    const height = 56;

    const pts = sorted.map((p, idx) => {
      const x = (idx / (sorted.length - 1)) * width;
      const y = height - ((p.weightKg - min) / range) * (height - 12) - 6;
      return { x, y, weight: p.weightKg, label: p.dateIso.slice(5) };
    });

    const linePath = pts
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
      .join(' ');

    return { pts, linePath, width, height };
  }, [weightEntries]);

  const firstName = profile.displayName.split(/\s+/)[0] || 'Atleta';

  return (
    <div className="space-y-4 pb-6">
      {/* Saudação personalizada + Status */}
      <section className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
            {getGreeting()} · {profile.role === 'PROFISSIONAL' ? 'Modo Profissional' : 'Painel do Aluno'}
          </p>
          <h1 className="mt-1 truncate font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-white">
            {firstName}
          </h1>
          <p className="mt-0.5 truncate text-xs text-[#9CA3AF]">{profile.goal}</p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#991B1B]/45 bg-[#991B1B]/15 px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium text-[#D1D5DB]">
          <Flame className="h-3 w-3 text-[#DC2626]" />
          {weeklySessionsCount}/{profile.weeklyGoalDays} sem
        </span>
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
                <span className="inline-flex h-6 items-center rounded-md border border-[#DC2626]/50 bg-[#991B1B]/25 px-2 font-[family-name:var(--font-mono)] text-[10px] font-semibold tracking-wider text-white">
                  TREINO {activeDivision.code}
                </span>
                <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                  ~{activeDivision.estimatedMinutes} min
                </span>
              </div>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold text-white">
                {activeDivision.title}
              </h2>
              <p className="mt-0.5 text-xs text-[#9CA3AF]">{activeDivision.focus}</p>
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0A0A0C]/80 text-[#D1D5DB]">
              <Dumbbell className="h-5 w-5 text-white" />
            </span>
          </div>

          {/* Barra de Progresso em Tempo Real */}
          <div className="mt-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#9CA3AF]">Progresso da sessão</span>
              <span className="font-[family-name:var(--font-mono)] font-semibold tabular-nums text-white">
                {todaySetStats.completed}/{todaySetStats.total} séries ({todaySetStats.pct}%)
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#26262E]">
              <motion.div
                initial={false}
                animate={{ width: `${Math.max(4, todaySetStats.pct)}%` }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FFFFFF]/90"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#9CA3AF]">
              {activeDivision.exercises.length} exercícios prescritos
            </span>
            <span className="btn-metallic-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold">
              {todaySetStats.completed > 0 ? 'Continuar Treino' : 'Iniciar Treino'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </SpotlightCard>
      )}

      {/* KPIs Compactos (3 colunas sem overflow em 360px) */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#9CA3AF]">
              Volume
            </span>
            <Activity className="h-3.5 w-3.5 text-[#DC2626]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-white">
            {weeklyVolumeKg >= 1000
              ? `${(weeklyVolumeKg / 1000).toFixed(1)}t`
              : `${weeklyVolumeKg}kg`}
          </p>
          <p className="text-[10px] text-[#9CA3AF]">na semana</p>
        </div>

        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#9CA3AF]">
              Peso
            </span>
            <Scale className="h-3.5 w-3.5 text-[#D1D5DB]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-white">
            {profile.currentWeightKg.toFixed(1)}
            <span className="ml-0.5 text-[10px] font-normal text-[#9CA3AF]">kg</span>
          </p>
          <p className="text-[10px] text-[#9CA3AF]">IMC {bmi.toFixed(1)}</p>
        </div>

        <div className="glass-surface rounded-2xl p-3">
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#9CA3AF]">
              Sessões
            </span>
            <Award className="h-3.5 w-3.5 text-[#D1D5DB]" />
          </div>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold tabular-nums text-white">
            {workoutLogs.length}
          </p>
          <p className="text-[10px] text-[#9CA3AF]">registradas</p>
        </div>
      </section>

      {/* Constância Semanal (Seg-Dom) */}
      <SpotlightCard className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
              Frequência Semanal
            </p>
            <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-semibold text-white">
              Calendário de Constância
            </h3>
          </div>
          <span className="font-[family-name:var(--font-mono)] text-[11px] text-[#D1D5DB]">
            Meta {profile.weeklyGoalDays}x
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const done = trainedDateSet.has(day.iso);
            const isToday = day.iso === todayIso;
            return (
              <div
                key={day.iso}
                className="flex flex-col items-center gap-1.5"
              >
                <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#9CA3AF]">
                  {day.shortLabel}
                </span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border font-[family-name:var(--font-mono)] text-xs font-semibold transition-all ${
                    done
                      ? 'border-[#DC2626]/70 bg-[#991B1B]/30 text-white shadow-[0_0_12px_rgba(153,27,27,0.28)]'
                      : isToday
                        ? 'border-white/40 bg-[#18181E] text-white'
                        : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
                  }`}
                >
                  {done ? <Check className="h-4 w-4 text-white" /> : day.dayNum}
                </div>
              </div>
            );
          })}
        </div>
      </SpotlightCard>

      {/* Card Projeto Web / IA em Andamento */}
      <SpotlightCard
        onClick={() => {
          triggerHaptic(10);
          onNavigateTab('ai', 'engenharia_ia');
        }}
        className="p-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#DC2626]">
              Vertente Tech · Engenharia IA &amp; Web
            </span>
            <h3 className="mt-1 truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
              {profile.activeProjectName}
            </h3>
            <p className="mt-0.5 text-xs text-[#9CA3AF]">
              Etapa: {profile.activeProjectStage}
            </p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#26262E] bg-[#0A0A0C]">
            <Cpu className="h-4 w-4 text-[#D1D5DB]" />
          </span>
        </div>

        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[#9CA3AF]">Evolução do escopo</span>
            <span className="font-[family-name:var(--font-mono)] tabular-nums text-[#D1D5DB]">
              {profile.activeProjectProgress}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#26262E]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#991B1B] to-[#DC2626]"
              style={{ width: `${profile.activeProjectProgress}%` }}
            />
          </div>
        </div>
      </SpotlightCard>

      {/* Atalhos Rápidos das Vertentes EJ Consultoria */}
      <section>
        <p className="mb-2.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
          Atalhos Rápidos · EJ Consultoria
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            {
              title: 'Fichas A / B / C',
              sub: 'Marcar séries & cargas',
              icon: Dumbbell,
              action: () => onNavigateTab('training'),
            },
            {
              title: 'Biomecânica IA',
              sub: 'Dúvidas de execução',
              icon: Sparkles,
              action: () => onNavigateTab('ai', 'treino'),
            },
            {
              title: 'Escopo Web & IA',
              sub: 'Simulador técnico',
              icon: Code2,
              action: () => onNavigateTab('ai', 'escopo'),
            },
            {
              title: 'Suporte Direto',
              sub: 'WhatsApp & Planos',
              icon: MessageCircle,
              action: () => onNavigateTab('consultancy'),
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
                className="glass-surface group flex flex-col items-start rounded-2xl p-3.5 text-left transition-all hover:border-[#DC2626]/55 active:scale-[0.97]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB] group-hover:border-[#DC2626]/60 group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-2.5 font-[family-name:var(--font-display)] text-xs font-bold text-white">
                  {item.title}
                </span>
                <span className="mt-0.5 text-[11px] text-[#9CA3AF]">
                  {item.sub}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Curva Compacta de Peso Corporal */}
      {sparkline && (
        <SpotlightCard className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                Tendência Corporal
              </p>
              <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-semibold text-white">
                Meta: {profile.targetWeightKg.toFixed(1)} kg
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('training')}
              className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#D1D5DB] underline-offset-4 hover:underline"
            >
              Ver evolução
            </button>
          </div>

          <div className="mt-3 overflow-hidden rounded-xl border border-[#26262E] bg-[#0A0A0C]/90 px-3 py-2.5">
            <svg
              viewBox={`0 0 ${sparkline.width} ${sparkline.height}`}
              className="h-14 w-full overflow-visible"
              aria-label="Gráfico de evolução de peso corporal"
            >
              <defs>
                <linearGradient id="ej-weight-line" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#9CA3AF" />
                  <stop offset="65%" stopColor="#FFFFFF" />
                  <stop offset="100%" stopColor="#DC2626" />
                </linearGradient>
              </defs>
              <path
                d={sparkline.linePath}
                fill="none"
                stroke="url(#ej-weight-line)"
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
                  fill={idx === sparkline.pts.length - 1 ? '#DC2626' : '#E5E7EB'}
                  stroke="#0A0A0C"
                  strokeWidth="1.2"
                />
              ))}
            </svg>
            <div className="mt-1 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]">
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
