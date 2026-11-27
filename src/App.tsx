import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppHeader } from './components/AppHeader.tsx';
import { AppSplash } from './components/AppSplash.tsx';
import { BottomTabBar } from './components/BottomTabBar.tsx';
import { RestTimerPill } from './components/RestTimerPill.tsx';
import { HomeDashboardTab } from './components/tabs/HomeDashboardTab.tsx';
import { TrainingTab } from './components/tabs/TrainingTab.tsx';
import { AiHubTab } from './components/tabs/AiHubTab.tsx';
import { ConsultancyTab } from './components/tabs/ConsultancyTab.tsx';
import type { ConsultationCategoryId } from './config/contact.ts';
import { getTodayIso } from './data/defaultData.ts';
import {
  checkBackendHealth,
  fetchLeadsFromServer,
  fetchRoteirosFromServer,
  flushSyncQueue,
  sendAiChatMessage,
  syncOrQueue,
  type HealthStatus,
} from './lib/api.ts';
import { playTimerChime, triggerHaptic } from './lib/integrations.ts';
import { localStore } from './lib/storage.ts';
import type {
  AiAssistantMode,
  AiChatMessage,
  BodyWeightEntry,
  ConsultationLead,
  RestTimerState,
  SavedRoteiro,
  TabId,
  UserProfile,
  WorkoutDivision,
  WorkoutSessionLog,
} from './types/app.ts';

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [profile, setProfile] = useState<UserProfile>(() => localStore.loadProfile());
  const [divisions, setDivisions] = useState<WorkoutDivision[]>(() =>
    localStore.loadDivisions()
  );
  const [activeDivisionId, setActiveDivisionId] = useState<string>(
    () => localStore.loadDivisions()[0]?.id ?? 'div-a'
  );
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutSessionLog[]>(() =>
    localStore.loadWorkoutLogs()
  );
  const [weightEntries, setWeightEntries] = useState<BodyWeightEntry[]>(() =>
    localStore.loadWeightEntries()
  );
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>(() =>
    localStore.loadAiMessages()
  );
  const [leads, setLeads] = useState<ConsultationLead[]>(() =>
    localStore.loadLeads()
  );
  const [roteiros, setRoteiros] = useState<SavedRoteiro[]>(() =>
    localStore.loadRoteiros()
  );
  const [aiMode, setAiMode] = useState<AiAssistantMode>('treino');
  const [isSendingAi, setIsSendingAi] = useState(false);

  const [health, setHealth] = useState<HealthStatus>({
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    database: 'local-fallback',
    gemini: false,
  });
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(
    () => localStore.loadSyncQueue().length
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [restTimer, setRestTimer] = useState<RestTimerState>({
    isOpen: false,
    isRunning: false,
    remainingSeconds: 60,
    totalSeconds: 60,
    label: 'Descanso',
  });

  const toastTimerRef = useRef<number>(0);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  // Persistência local offline-first
  useEffect(() => localStore.saveProfile(profile), [profile]);
  useEffect(() => localStore.saveDivisions(divisions), [divisions]);
  useEffect(() => localStore.saveWorkoutLogs(workoutLogs), [workoutLogs]);
  useEffect(() => localStore.saveWeightEntries(weightEntries), [weightEntries]);
  useEffect(() => localStore.saveAiMessages(aiMessages), [aiMessages]);
  useEffect(() => localStore.saveLeads(leads), [leads]);
  useEffect(() => localStore.saveRoteiros(roteiros), [roteiros]);

  // Verifica status Supabase/Gemini, busca leads & roteiros e reenvia fila offline
  const refreshHealthAndSync = useCallback(
    async (notify = false) => {
      setIsSyncing(true);
      try {
        const [status, result, remoteLeads, remoteRoteiros] = await Promise.all([
          checkBackendHealth(),
          flushSyncQueue(),
          fetchLeadsFromServer(),
          fetchRoteirosFromServer(),
        ]);

        setHealth(status);
        setPendingSyncCount(result.remaining);

        if (remoteLeads && remoteLeads.length > 0) {
          setLeads(remoteLeads);
        }
        if (remoteRoteiros && remoteRoteiros.length > 0) {
          setRoteiros(remoteRoteiros);
        }

        if (notify) {
          if (result.flushed > 0) {
            showToast(`${result.flushed} registro(s) sincronizado(s) com o Supabase.`);
          } else if (status.database === 'supabase-connected') {
            showToast('Conectado ao Supabase PostgreSQL. Tudo atualizado.');
          } else {
            showToast('Modo local ativo. Dados salvos no dispositivo.');
          }
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    void refreshHealthAndSync(false);
    const onOnline = () => void refreshHealthAndSync(true);
    const onOffline = () =>
      setHealth({ online: false, database: 'offline', gemini: false });

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refreshHealthAndSync]);

  // Cronômetro de descanso integrado
  useEffect(() => {
    if (!restTimer.isOpen || !restTimer.isRunning) return;
    const interval = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          triggerHaptic(45);
          if (profile.timerSoundEnabled) {
            playTimerChime();
          }
          return { ...prev, remainingSeconds: 0, isRunning: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [restTimer.isOpen, restTimer.isRunning, profile.timerSoundEnabled]);

  const activeDivision = useMemo(
    () => divisions.find((d) => d.id === activeDivisionId) ?? divisions[0],
    [divisions, activeDivisionId]
  );

  const completedSetsToday = useMemo(() => {
    return divisions.reduce(
      (total, div) =>
        total +
        div.exercises.reduce(
          (exAcc, ex) => exAcc + ex.sets.filter((s) => s.completed).length,
          0
        ),
      0
    );
  }, [divisions]);

  const startRestTimer = useCallback((seconds: number, label: string) => {
    setRestTimer({
      isOpen: true,
      isRunning: true,
      remainingSeconds: seconds,
      totalSeconds: seconds,
      label,
    });
  }, []);

  const handleToggleSet = useCallback(
    (divisionId: string, exerciseId: string, setNumber: number) => {
      let triggeredRest: { seconds: number; name: string } | null = null;

      setDivisions((prev) =>
        prev.map((div) => {
          if (div.id !== divisionId) return div;
          return {
            ...div,
            exercises: div.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) => {
                  if (s.setNumber !== setNumber) return s;
                  const nextDone = !s.completed;
                  if (nextDone) {
                    triggeredRest = { seconds: ex.restSeconds, name: ex.name };
                  }
                  return { ...s, completed: nextDone };
                }),
              };
            }),
          };
        })
      );

      triggerHaptic(15);
      if (triggeredRest && profile.autoStartRestTimer) {
        const rest = triggeredRest as { seconds: number; name: string };
        startRestTimer(rest.seconds, rest.name);
      }
    },
    [profile.autoStartRestTimer, startRestTimer]
  );

  const handleUpdateSetLoad = useCallback(
    (divisionId: string, exerciseId: string, setNumber: number, loadKg: number) => {
      setDivisions((prev) =>
        prev.map((div) => {
          if (div.id !== divisionId) return div;
          return {
            ...div,
            exercises: div.exercises.map((ex) => {
              if (ex.id !== exerciseId) return ex;
              return {
                ...ex,
                sets: ex.sets.map((s) =>
                  s.setNumber === setNumber ? { ...s, loadKg } : s
                ),
              };
            }),
          };
        })
      );
    },
    []
  );

  const handleAddSet = useCallback((divisionId: string, exerciseId: string) => {
    setDivisions((prev) =>
      prev.map((div) => {
        if (div.id !== divisionId) return div;
        return {
          ...div,
          exercises: div.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const last = ex.sets[ex.sets.length - 1];
            return {
              ...ex,
              sets: [
                ...ex.sets,
                {
                  setNumber: ex.sets.length + 1,
                  targetReps: last?.targetReps ?? '10–12',
                  loadKg: last?.loadKg ?? 20,
                  completed: false,
                },
              ],
            };
          }),
        };
      })
    );
  }, []);

  const handleResetDivisionSets = useCallback(
    (divisionId: string) => {
      setDivisions((prev) =>
        prev.map((div) =>
          div.id !== divisionId
            ? div
            : {
                ...div,
                exercises: div.exercises.map((ex) => ({
                  ...ex,
                  sets: ex.sets.map((s) => ({ ...s, completed: false })),
                })),
              }
        )
      );
      showToast('Séries reiniciadas para nova sessão.');
    },
    [showToast]
  );

  const handleCompleteSession = useCallback(
    async (division: WorkoutDivision, notes: string) => {
      let completedSets = 0;
      let totalSets = 0;
      let totalVolumeKg = 0;

      const exerciseSnapshots = division.exercises
        .map((ex) => {
          let exDone = 0;
          let maxLoad = 0;
          for (const s of ex.sets) {
            totalSets += 1;
            if (s.completed) {
              completedSets += 1;
              exDone += 1;
              maxLoad = Math.max(maxLoad, s.loadKg);
              const repsNum = parseInt(s.targetReps, 10) || 10;
              totalVolumeKg += s.loadKg * repsNum;
            }
          }
          return {
            exerciseId: ex.id,
            exerciseName: ex.name,
            maxLoadKg: maxLoad,
            completedSets: exDone,
          };
        })
        .filter((snap) => snap.completedSets > 0);

      const dateIso = getTodayIso();
      const payload = {
        clientKey: profile.id,
        divisionCode: division.code,
        divisionTitle: division.title,
        dateIso,
        durationMinutes: division.estimatedMinutes,
        completedSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        notes,
        exerciseSnapshots,
      };

      const syncResult = await syncOrQueue('/api/workouts/logs', payload);
      setPendingSyncCount(syncResult.pendingCount);

      const newLog: WorkoutSessionLog = {
        id: `log-${Date.now()}`,
        divisionId: division.id,
        divisionCode: division.code,
        divisionTitle: division.title,
        dateIso,
        completedAt: new Date().toISOString(),
        durationMinutes: division.estimatedMinutes,
        completedSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        notes: notes || undefined,
        exerciseSnapshots,
        synced: syncResult.synced,
      };

      setWorkoutLogs((prev) => [newLog, ...prev]);

      setDivisions((prev) =>
        prev.map((div) =>
          div.id !== division.id
            ? div
            : {
                ...div,
                exercises: div.exercises.map((ex) => ({
                  ...ex,
                  sets: ex.sets.map((s) => ({ ...s, completed: false })),
                })),
              }
        )
      );

      setRestTimer((prev) => ({ ...prev, isOpen: false, isRunning: false }));
      showToast(
        syncResult.synced
          ? `Treino ${division.code} concluído e salvo no Supabase!`
          : `Treino ${division.code} salvo localmente (offline-first).`
      );
    },
    [profile.id, showToast]
  );

  const handleCreateDivision = useCallback(
    (created: WorkoutDivision) => {
      setDivisions((prev) => [...prev, created]);
      setActiveDivisionId(created.id);
      void syncOrQueue('/api/fichas', {
        clientKey: profile.id,
        code: created.code,
        title: created.title,
        focus: created.focus,
        estimatedMinutes: created.estimatedMinutes,
        prescribedBy: created.prescribedBy,
        exercises: created.exercises,
      }).then((res) => setPendingSyncCount(res.pendingCount));
      showToast(`Treino ${created.code} adicionado às suas fichas EGYM.`);
    },
    [profile.id, showToast]
  );

  const handleAddWeightEntry = useCallback(
    (weightKg: number, note: string) => {
      const entry: BodyWeightEntry = {
        id: `weight-${Date.now()}`,
        dateIso: getTodayIso(),
        weightKg,
        note,
      };
      setWeightEntries((prev) => [...prev, entry]);
      setProfile((prev) => ({
        ...prev,
        currentWeightKg: weightKg,
        updatedAt: new Date().toISOString(),
      }));
      showToast(`Peso atualizado para ${weightKg.toFixed(1)} kg.`);
    },
    [showToast]
  );

  const handleSendAiMessage = useCallback(
    async (prompt: string, mode: AiAssistantMode) => {
      const userMsg: AiChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        mode,
        content: prompt,
        timestamp: new Date().toISOString(),
      };
      setAiMessages((prev) => [...prev, userMsg]);
      setIsSendingAi(true);

      const workoutContext = activeDivision
        ? `Treino ${activeDivision.code} (${activeDivision.title}): ${activeDivision.exercises
            .map((e) => e.name)
            .join(', ')}`
        : '';

      try {
        const result = await sendAiChatMessage({
          clientKey: profile.id,
          clientName: profile.displayName,
          mode,
          prompt,
          workoutContext,
        });

        const assistantMsg: AiChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          mode,
          content: result.reply,
          provider: result.provider,
          timestamp: new Date().toISOString(),
        };
        setAiMessages((prev) => [...prev, assistantMsg]);
      } finally {
        setIsSendingAi(false);
      }
    },
    [activeDivision, profile.displayName, profile.id]
  );

  const handleSaveRoteiro = useCallback(
    async (titulo: string, categoria: string, conteudo: string) => {
      const res = await syncOrQueue('/api/roteiros', {
        clientKey: profile.id,
        titulo,
        categoria,
        conteudo,
        origem: 'egym_hub_ia',
      });
      setPendingSyncCount(res.pendingCount);

      const created: SavedRoteiro = {
        id: `rot-${Date.now()}`,
        titulo,
        categoria,
        conteudo,
        origem: 'egym_hub_ia',
        createdAt: new Date().toISOString(),
        synced: res.synced,
      };
      setRoteiros((prev) => [created, ...prev]);
      showToast(
        res.synced
          ? 'Roteiro salvo no Supabase (roteiros_salvos)!'
          : 'Roteiro salvo localmente na aba Consultoria.'
      );
    },
    [profile.id, showToast]
  );

  const handleSaveProfile = useCallback(
    async (updated: UserProfile) => {
      setProfile(updated);
      const res = await syncOrQueue('/api/alunos', {
        id: updated.id,
        displayName: updated.displayName,
        role: updated.role,
        goal: updated.goal,
        heightCm: updated.heightCm,
        currentWeightKg: updated.currentWeightKg,
        targetWeightKg: updated.targetWeightKg,
        weeklyGoalDays: updated.weeklyGoalDays,
        activePlanName: updated.activePlanName,
      });
      setPendingSyncCount(res.pendingCount);
      showToast(
        res.synced
          ? 'Perfil sincronizado no Supabase (alunos)!'
          : 'Perfil salvo no dispositivo.'
      );
    },
    [showToast]
  );

  const handleTrackConsultationLead = useCallback(
    (category: ConsultationCategoryId, summary: string) => {
      const localLead: ConsultationLead = {
        id: `lead-${Date.now()}`,
        nome: profile.displayName,
        categoria: category,
        origem: 'app_egym',
        mensagem: summary,
        status: 'enviado',
        createdAt: new Date().toISOString(),
        synced: false,
      };
      setLeads((prev) => [localLead, ...prev]);

      void syncOrQueue('/api/leads', {
        serviceCategory: category,
        clientName: profile.displayName,
        goalSummary: summary,
        source: 'app_egym',
      }).then((res) => setPendingSyncCount(res.pendingCount));
    },
    [profile.displayName]
  );

  return (
    <div className="relative min-h-dvh w-full bg-[#0A0A0C] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(60% 35% at 50% 0%, rgba(153, 27, 27, 0.12) 0%, rgba(18, 18, 22, 0.35) 45%, #0A0A0C 100%)',
        }}
      />

      <AppSplash />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col border-x border-white/[0.04] bg-[#0A0A0C]/40 shadow-[0_0_60px_rgba(0,0,0,0.9)]">
        <AppHeader
          profile={profile}
          health={health}
          pendingSyncCount={pendingSyncCount}
          isSyncing={isSyncing}
          onSyncClick={() => void refreshHealthAndSync(true)}
          onProfileClick={() => setActiveTab('consultancy')}
        />

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="fixed inset-x-0 z-50 mx-auto w-full max-w-md px-4"
              style={{ top: 'calc(max(var(--sat), 0.55rem) + 4rem)' }}
            >
              <div className="glass-surface flex items-center justify-between gap-2 rounded-xl border-[#DC2626]/60 px-3.5 py-2.5 text-xs font-medium text-white shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                  {toast}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]"
                >
                  OK
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main
          className="flex-1 px-4 pt-3"
          style={{
            paddingBottom: restTimer.isOpen
              ? 'calc(max(var(--sab), 0.35rem) + 9.2rem)'
              : 'calc(max(var(--sab), 0.35rem) + 5.2rem)',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'home' && (
                <HomeDashboardTab
                  profile={profile}
                  divisions={divisions}
                  activeDivisionId={activeDivisionId}
                  workoutLogs={workoutLogs}
                  weightEntries={weightEntries}
                  onOpenDivision={(divId) => {
                    setActiveDivisionId(divId);
                    setActiveTab('training');
                  }}
                  onNavigateTab={(tab, mode) => {
                    if (mode) setAiMode(mode);
                    setActiveTab(tab);
                  }}
                />
              )}

              {activeTab === 'training' && (
                <TrainingTab
                  divisions={divisions}
                  activeDivisionId={activeDivisionId}
                  workoutLogs={workoutLogs}
                  weightEntries={weightEntries}
                  currentWeightKg={profile.currentWeightKg}
                  onSelectDivision={setActiveDivisionId}
                  onToggleSet={handleToggleSet}
                  onUpdateSetLoad={handleUpdateSetLoad}
                  onAddSet={handleAddSet}
                  onResetDivisionSets={handleResetDivisionSets}
                  onCompleteSession={handleCompleteSession}
                  onCreateDivision={handleCreateDivision}
                  onAddWeightEntry={handleAddWeightEntry}
                  onStartRestTimer={startRestTimer}
                />
              )}

              {activeTab === 'ai' && (
                <AiHubTab
                  profile={profile}
                  activeDivision={activeDivision}
                  messages={aiMessages}
                  activeMode={aiMode}
                  isSending={isSendingAi}
                  geminiOnline={health.gemini}
                  onModeChange={setAiMode}
                  onSendMessage={handleSendAiMessage}
                  onSaveRoteiro={handleSaveRoteiro}
                  onClearChat={() => setAiMessages((prev) => prev.slice(0, 1))}
                  onTrackWhatsAppLead={handleTrackConsultationLead}
                />
              )}

              {activeTab === 'consultancy' && (
                <ConsultancyTab
                  profile={profile}
                  health={health}
                  leads={leads}
                  roteiros={roteiros}
                  pendingSyncCount={pendingSyncCount}
                  isSyncing={isSyncing}
                  onSaveProfile={handleSaveProfile}
                  onSaveRoteiro={handleSaveRoteiro}
                  onManualSync={() => refreshHealthAndSync(true)}
                  onContactWhatsApp={handleTrackConsultationLead}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <RestTimerPill
          timer={restTimer}
          onToggleRun={() =>
            setRestTimer((prev) => ({
              ...prev,
              remainingSeconds:
                prev.remainingSeconds === 0
                  ? prev.totalSeconds
                  : prev.remainingSeconds,
              isRunning: !prev.isRunning,
            }))
          }
          onAdjust={(delta) =>
            setRestTimer((prev) => ({
              ...prev,
              remainingSeconds: Math.max(0, prev.remainingSeconds + delta),
              totalSeconds: Math.max(prev.totalSeconds, prev.remainingSeconds + delta),
            }))
          }
          onSetPreset={(seconds) =>
            setRestTimer((prev) => ({
              ...prev,
              remainingSeconds: seconds,
              totalSeconds: seconds,
              isRunning: true,
            }))
          }
          onReset={() =>
            setRestTimer((prev) => ({
              ...prev,
              remainingSeconds: prev.totalSeconds,
              isRunning: false,
            }))
          }
          onClose={() =>
            setRestTimer((prev) => ({ ...prev, isOpen: false, isRunning: false }))
          }
        />

        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          completedSetsToday={completedSetsToday}
        />
      </div>
    </div>
  );
}
export default App;
