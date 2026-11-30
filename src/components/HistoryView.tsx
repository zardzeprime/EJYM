import { useEffect, useMemo, useRef, useState } from 'react';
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
import { triggerHaptic } from '../lib/integrations.ts';
import {
  PAGE_TRANSITION,
  STAGGER_CONTAINER,
  STAGGER_ITEM,
} from '../lib/motion.ts';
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
 * Tela 1 dedicada: HISTÓRICO V4 (Calendário Mensal Interativo, Streak & Sessões por Dia)
 */
export function HistoryView({ history }: HistoryViewProps) {
  const todayIso = getTodayIso();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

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

  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    () => monthSessions[0]?.dateIso ?? todayIso
  );
  const prevHistoryCountRef = useRef(history.length);

  // Quando um novo treino é finalizado ou sincronizado no mês exibido, destaca automaticamente o mais recente
  useEffect(() => {
    if (history.length > prevHistoryCountRef.current && monthSessions.length > 0) {
      setSelectedDateIso(monthSessions[0].dateIso);
    }
    prevHistoryCountRef.current = history.length;
  }, [history.length, monthSessions]);

  const monthCalendar = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const firstWeekday = firstDay.getDay();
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
    <motion.div
      variants={STAGGER_CONTAINER}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* KPIs de Disciplina */}
      <motion.div variants={STAGGER_ITEM} className="grid grid-cols-2 gap-3">
        <div className="glass-surface rounded-2xl p-5">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
            <CalendarDays className="h-3.5 w-3.5 text-[#DC2626]" />
            Dias no mês
          </span>
          <p className="font-numeric mt-2 text-2xl font-semibold text-[#FAFAFA]">
            {monthCalendar.trainedDaysCount}
            <span className="ml-1.5 font-sans text-xs font-normal text-[#A1A1AA]">
              {monthCalendar.trainedDaysCount === 1 ? 'dia' : 'dias'}
            </span>
          </p>
        </div>

        <div className="glass-surface rounded-2xl border-[#DC2626]/25 p-5">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
            <Flame className="h-3.5 w-3.5 text-[#DC2626]" />
            Sequência
          </span>
          <p className="font-numeric mt-2 text-2xl font-semibold text-[#FAFAFA]">
            {streakCount}
            <span className="ml-1.5 font-sans text-xs font-normal text-[#A1A1AA]">
              {streakCount === 1 ? 'treino' : 'treinos'}
            </span>
          </p>
        </div>
      </motion.div>

      <div className="space-y-5">
      {/* Calendário Interativo Mensal */}
      <motion.div variants={STAGGER_ITEM}>
        <SpotlightCard className="p-5">
          <div className="flex items-center justify-between gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => shiftMonth(-1)}
              aria-label="Mês anterior"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-[#09090B]/90 text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.95]"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>

            <h2 className="text-base font-semibold capitalize text-[#FAFAFA]">
              {monthCalendar.label}
            </h2>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              disabled={isCurrentMonth}
              onClick={() => shiftMonth(1)}
              aria-label="Próximo mês"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-[#09090B]/90 text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.95] disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#A1A1AA]">
            {WEEKDAY_HEADERS.map((wd) => (
              <span key={wd}>{wd}</span>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {monthCalendar.cells.map((cell, idx) => {
              if (cell.empty || !cell.iso) {
                return <div key={`empty-${idx}`} className="h-11" />;
              }
              const trained = (cell.sessionsCount ?? 0) > 0;
              const isSelected = cell.iso === selectedDateIso;

              return (
                <motion.button
                  key={cell.iso}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    triggerHaptic(8);
                    setSelectedDateIso(cell.iso!);
                  }}
                  className={`font-numeric relative flex h-11 flex-col items-center justify-center rounded-xl border text-xs font-medium transition-all duration-200 ease-out active:scale-[0.94] ${
                    isSelected
                      ? 'border-[#DC2626] bg-[#DC2626] font-semibold text-white shadow-[0_0_14px_rgba(220,38,38,0.48)]'
                      : trained
                        ? 'border-[#DC2626]/45 bg-[#991B1B]/22 text-white'
                        : cell.isToday
                          ? 'border-white/30 bg-[#1C1C21] text-white'
                          : 'border-transparent bg-transparent text-[#A1A1AA]'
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
                </motion.button>
              );
            })}
          </div>
        </SpotlightCard>
      </motion.div>

      {/* Detalhe da Data Selecionada */}
      <div className="space-y-5">
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDateIso}
          initial={PAGE_TRANSITION.initial}
          animate={PAGE_TRANSITION.animate}
          exit={PAGE_TRANSITION.exit}
          transition={PAGE_TRANSITION.transition}
          className="space-y-3.5"
        >
          <div className="flex items-center justify-between">
            <span className="font-numeric text-xs font-medium text-[#A1A1AA]">
              {formatDateBr(selectedDateIso)}
            </span>
            {selectedDaySessions.length > 0 && (
              <span className="font-numeric text-xs font-medium text-[#DC2626]">
                {selectedDaySessions.length}{' '}
                {selectedDaySessions.length === 1 ? 'sessão' : 'sessões'}
              </span>
            )}
          </div>

          {selectedDaySessions.length === 0 ? (
            <div className="glass-surface rounded-2xl p-5 text-center">
              <p className="text-xs text-[#A1A1AA]">
                Nenhum treino registrado em{' '}
                <strong className="font-numeric text-[#FAFAFA]">
                  {formatDateBr(selectedDateIso)}
                </strong>
                .
              </p>
            </div>
          ) : (
            selectedDaySessions.map((session) => (
              <SpotlightCard key={session.id} accent="crimson" className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-numeric font-semibold text-[#DC2626]">
                        Treino {session.divisionCode}
                      </span>
                      <span className="font-numeric inline-flex items-center gap-1 text-[#A1A1AA]">
                        <Clock className="h-3 w-3" />
                        {session.durationMinutes} min
                        {formatTimeBr(session.completedAt)
                          ? ` · ${formatTimeBr(session.completedAt)}`
                          : ''}
                      </span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#FAFAFA]">
                      {session.divisionTitle}
                    </h3>
                  </div>

                  <div className="font-numeric shrink-0 text-right">
                    <span className="block text-sm font-semibold text-[#FAFAFA]">
                      {session.totalVolumeKg.toLocaleString('pt-BR')} kg
                    </span>
                    <span className="text-[11px] text-[#A1A1AA]">
                      {session.completedSets}/{session.totalSets} séries
                    </span>
                  </div>
                </div>

                {session.notes && (
                  <p className="prose-reading rounded-xl bg-[#09090B]/75 px-3.5 py-2.5 text-xs text-[#A1A1AA]">
                    <span className="font-medium text-[#FAFAFA]">Nota: </span>
                    {session.notes}
                  </p>
                )}

                <div className="space-y-2.5 border-t border-white/[0.06] pt-4">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
                    <Dumbbell className="h-3.5 w-3.5 text-[#DC2626]" />
                    Exercícios e cargas utilizadas
                  </p>
                  {session.exerciseSnapshots.map((snap) => (
                    <div
                      key={snap.exerciseId}
                      className="rounded-xl bg-[#09090B]/70 px-3.5 py-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold text-[#FAFAFA]">
                          {snap.exerciseName}
                        </span>
                        <span className="font-numeric shrink-0 text-xs font-semibold text-[#DC2626]">
                          {snap.maxLoadKg} kg
                        </span>
                      </div>
                      {snap.setsDetail && snap.setsDetail.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {snap.setsDetail.map((s) => (
                            <span
                              key={s.setNumber}
                              className="font-numeric rounded-lg border border-white/[0.06] bg-[#18181E]/80 px-2 py-0.5 text-[10px] text-[#FAFAFA]/90"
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

      {/* Sessões do Mês */}
      {monthSessions.length > 0 && (
        <motion.section variants={STAGGER_ITEM} className="space-y-2.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
            <Layers className="h-3.5 w-3.5 text-[#DC2626]" />
            Sessões de {monthCalendar.label} ({monthSessions.length})
          </p>
          {monthSessions.map((entry) => {
            const active = entry.dateIso === selectedDateIso;
            return (
              <motion.button
                key={entry.id}
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  triggerHaptic(8);
                  setSelectedDateIso(entry.dateIso);
                }}
                className={`glass-surface flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors ${
                  active ? 'border-[#DC2626]/50 bg-[#991B1B]/12' : 'hover:border-white/[0.12]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-numeric flex items-center gap-2 text-[11px]">
                    <span className="font-semibold text-[#DC2626]">
                      {formatDateBr(entry.dateIso)}
                    </span>
                    <span className="text-[#A1A1AA]">· Treino {entry.divisionCode}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-medium text-[#FAFAFA]">
                    {entry.divisionTitle}
                  </p>
                </div>
                <div className="font-numeric shrink-0 text-right">
                  <span className="block text-xs font-semibold text-[#FAFAFA]">
                    {entry.totalVolumeKg.toLocaleString('pt-BR')} kg
                  </span>
                  <span className="text-[11px] text-[#A1A1AA]">
                    {entry.durationMinutes} min
                  </span>
                </div>
              </motion.button>
            );
          })}
        </motion.section>
      )}
      </div>
      </div>
    </motion.div>
  );
}
