import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Dumbbell,
  Flame,
  Layers,
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard.tsx';
import { getTodayIso } from '../data/defaultData.ts';
import { SPRING_NATIVE, triggerHaptic } from '../lib/integrations.ts';
import type { WorkoutHistoryEntry } from '../types/app.ts';

interface HistoryViewProps {
  history: WorkoutHistoryEntry[];
}

const WEEKDAY_HEADERS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatDateBr(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function formatTimeBr(isoTimestamp: string): string {
  try {
    return new Date(isoTimestamp).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

/**
 * Calcula a sequência atual (streak) de dias de constância:
 * conta dias treinados consecutivos a partir de hoje/ontem, ou tolerância de 1 dia de descanso ativo.
 */
function calculateStreak(history: WorkoutHistoryEntry[]): number {
  const uniqueDates = Array.from(new Set(history.map((h) => h.dateIso))).sort((a, b) =>
    b.localeCompare(a)
  );
  if (uniqueDates.length === 0) return 0;

  const today = new Date(`${getTodayIso()}T12:00:00`);
  const newest = new Date(`${uniqueDates[0]}T12:00:00`);
  const daysSinceLatest = Math.round(
    (today.getTime() - newest.getTime()) / 86400_000
  );
  if (daysSinceLatest > 2) return 0;

  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(`${uniqueDates[i - 1]}T12:00:00`);
    const curr = new Date(`${uniqueDates[i]}T12:00:00`);
    const gapDays = Math.round((prev.getTime() - curr.getTime()) / 86400_000);
    if (gapDays <= 2) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

/**
 * Tela 1 dedicada: HISTÓRICO (Calendário Mensal Interativo, Streak & Sessões por Dia)
 */
export function HistoryView({ history }: HistoryViewProps) {
  const todayIso = getTodayIso();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth()); // 0-indexed

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, WorkoutHistoryEntry[]>();
    for (const entry of history) {
      const list = map.get(entry.dateIso) ?? [];
      list.push(entry);
      map.set(entry.dateIso, list);
    }
    return map;
  }, [history]);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const monthSessions = useMemo(
    () =>
      history
        .filter((h) => h.dateIso.startsWith(monthPrefix))
        .sort((a, b) => b.dateIso.localeCompare(a.dateIso)),
    [history, monthPrefix]
  );

  // Dia selecionado no calendário (inicia no treino mais recente do mês atual)
  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    () => monthSessions[0]?.dateIso ?? todayIso
  );

  const monthCalendar = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const firstWeekday = firstDay.getDay(); // 0=Dom..6=Sáb
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const label = firstDay.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });

    const cells: Array<{
      empty?: boolean;
      dayNum?: number;
      iso?: string;
      sessionsCount?: number;
      isToday?: boolean;
    }> = [];

    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ empty: true });
    }

    let trainedDaysCount = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${monthPrefix}-${String(d).padStart(2, '0')}`;
      const count = sessionsByDate.get(iso)?.length ?? 0;
      if (count > 0) trainedDaysCount += 1;
      cells.push({
        dayNum: d,
        iso,
        sessionsCount: count,
        isToday: iso === todayIso,
      });
    }

    return { label, cells, trainedDaysCount };
  }, [viewYear, viewMonth, monthPrefix, sessionsByDate, todayIso]);

  const streakCount = useMemo(() => calculateStreak(history), [history]);

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth();

  const shiftMonth = (delta: number) => {
    triggerHaptic(8);
    const next = new Date(viewYear, viewMonth + delta, 1);
    const nextYear = next.getFullYear();
    const nextMonth = next.getMonth();
    setViewYear(nextYear);
    setViewMonth(nextMonth);

    const nextPrefix = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}`;
    const latestInNext = history
      .filter((h) => h.dateIso.startsWith(nextPrefix))
      .sort((a, b) => b.dateIso.localeCompare(a.dateIso))[0];
    setSelectedDateIso(latestInNext?.dateIso ?? `${nextPrefix}-01`);
  };

  const selectedDaySessions = sessionsByDate.get(selectedDateIso) ?? [];

  return (
    <div className="space-y-4">
      {/* KPIs de Disciplina: Dias no Mês & Sequência (Streak) */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="glass-surface rounded-2xl p-3.5">
          <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            <CalendarDays className="h-3.5 w-3.5 text-[#DC2626]" />
            Dias no Mês
          </span>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-white">
            {monthCalendar.trainedDaysCount}
            <span className="ml-1 text-xs font-normal text-[#A1A1AA]">
              {monthCalendar.trainedDaysCount === 1 ? 'dia' : 'dias'}
            </span>
          </p>
        </div>

        <div className="glass-surface rounded-2xl border-[#DC2626]/30 p-3.5">
          <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
            <Flame className="h-3.5 w-3.5 text-[#DC2626]" />
            Sequência (Streak)
          </span>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-white">
            {streakCount}
            <span className="ml-1 text-xs font-normal text-[#A1A1AA]">
              {streakCount === 1 ? 'treino' : 'treinos'}
            </span>
          </p>
        </div>
      </div>

      {/* Calendário Interativo Mensal com Navegação < Mês Ano > */}
      <SpotlightCard className="p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Mês anterior"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] hover:border-white/25 active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <h2 className="font-[family-name:var(--font-display)] text-sm font-bold capitalize text-[#FAFAFA]">
            {monthCalendar.label}
          </h2>

          <button
            type="button"
            disabled={isCurrentMonth}
            onClick={() => shiftMonth(1)}
            aria-label="Próximo mês"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA] hover:border-white/25 active:scale-95 disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Cabeçalho dos dias da semana */}
        <div className="mt-3.5 grid grid-cols-7 gap-1 text-center font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
          {WEEKDAY_HEADERS.map((wd) => (
            <span key={wd}>{wd}</span>
          ))}
        </div>

        {/* Grade de dias clicáveis */}
        <div className="mt-1.5 grid grid-cols-7 gap-1.5">
          {monthCalendar.cells.map((cell, idx) => {
            if (cell.empty || !cell.iso) {
              return <div key={`empty-${idx}`} className="h-10" />;
            }
            const trained = (cell.sessionsCount ?? 0) > 0;
            const isSelected = cell.iso === selectedDateIso;

            return (
              <button
                key={cell.iso}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedDateIso(cell.iso!);
                }}
                className={`relative flex h-10 flex-col items-center justify-center rounded-xl border font-[family-name:var(--font-mono)] text-xs font-semibold transition-all active:scale-95 ${
                  isSelected
                    ? 'border-[#DC2626] bg-[#DC2626] text-white shadow-[0_0_14px_rgba(220,38,38,0.55)]'
                    : trained
                      ? 'border-[#DC2626]/65 bg-[#991B1B]/28 text-white'
                      : cell.isToday
                        ? 'border-white/35 bg-[#18181E] text-white'
                        : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                }`}
              >
                <span>{cell.dayNum}</span>
                {trained && (
                  <span
                    className={`mt-0.5 h-1 w-1 rounded-full ${
                      isSelected ? 'bg-white' : 'bg-[#DC2626]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-center text-[11px] text-[#A1A1AA]">
          Toque em um dia destacado para ver a ficha e as cargas utilizadas
        </p>
      </SpotlightCard>

      {/* Detalhe da Data Selecionada (aparece imediatamente abaixo do calendário) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDateIso}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={SPRING_NATIVE}
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Registro de {formatDateBr(selectedDateIso)}
            </span>
            {selectedDaySessions.length > 0 && (
              <span className="font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#DC2626]">
                {selectedDaySessions.length} sessão(ões)
              </span>
            )}
          </div>

          {selectedDaySessions.length === 0 ? (
            <div className="glass-surface rounded-2xl p-5 text-center">
              <p className="text-xs font-medium text-[#A1A1AA]">
                Nenhum treino registrado em{' '}
                <strong className="text-white">{formatDateBr(selectedDateIso)}</strong>.
              </p>
            </div>
          ) : (
            selectedDaySessions.map((session) => (
              <SpotlightCard key={session.id} accent="crimson" className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-[#DC2626]/55 bg-[#991B1B]/30 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-white">
                        TREINO {session.divisionCode}
                      </span>
                      <span className="inline-flex items-center gap-1 font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                        <Clock className="h-3 w-3 text-[#DC2626]" />
                        {session.durationMinutes} min
                        {formatTimeBr(session.completedAt)
                          ? ` · ${formatTimeBr(session.completedAt)}`
                          : ''}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-base font-bold text-white">
                      {session.divisionTitle}
                    </h3>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="block font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums text-white">
                      {session.totalVolumeKg.toLocaleString('pt-BR')} kg
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                      {session.completedSets}/{session.totalSets} séries
                    </span>
                  </div>
                </div>

                {session.notes && (
                  <p className="rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-[#A1A1AA]">
                    <strong className="text-white">Nota: </strong>
                    {session.notes}
                  </p>
                )}

                {/* Lista de Exercícios e Cargas usadas naquele dia */}
                <div className="space-y-2 border-t border-white/[0.08] pt-3">
                  <p className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    <Dumbbell className="h-3 w-3 text-[#DC2626]" />
                    Exercícios &amp; Cargas do Dia
                  </p>
                  {session.exerciseSnapshots.map((snap) => (
                    <div
                      key={snap.exerciseId}
                      className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-white">
                          {snap.exerciseName}
                        </span>
                        <span className="shrink-0 font-[family-name:var(--font-mono)] text-xs font-bold text-[#DC2626]">
                          Máx {snap.maxLoadKg} kg
                        </span>
                      </div>
                      {snap.setsDetail && snap.setsDetail.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {snap.setsDetail.map((s) => (
                            <span
                              key={s.setNumber}
                              className="rounded-md border border-white/[0.08] bg-[#18181E] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#FAFAFA]"
                            >
                              S{s.setNumber}: {s.loadKg}kg ({s.targetReps})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </SpotlightCard>
            ))
          )}
        </motion.div>
      </AnimatePresence>

      {/* Lista resumida das sessões do mês selecionado */}
      {monthSessions.length > 0 && (
        <section className="space-y-2 pt-1">
          <p className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
            <Layers className="h-3 w-3 text-[#DC2626]" />
            Sessões de {monthCalendar.label} ({monthSessions.length})
          </p>
          {monthSessions.map((entry) => {
            const active = entry.dateIso === selectedDateIso;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedDateIso(entry.dateIso);
                }}
                className={`glass-surface flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-all active:scale-[0.985] ${
                  active ? 'border-[#DC2626]/65 bg-[#991B1B]/12' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#DC2626]">
                      {formatDateBr(entry.dateIso)}
                    </span>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                      · Treino {entry.divisionCode}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-bold text-white">
                    {entry.divisionTitle}
                  </p>
                </div>
                <div className="shrink-0 text-right font-[family-name:var(--font-mono)]">
                  <span className="block text-xs font-bold text-white">
                    {entry.totalVolumeKg.toLocaleString('pt-BR')} kg
                  </span>
                  <span className="text-[10px] text-[#A1A1AA]">
                    {entry.durationMinutes} min
                  </span>
                </div>
              </button>
            );
          })}
        </section>
      )}
    </div>
  );
}
