import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AppHeader } from './components/AppHeader.tsx';
import { AppSplash } from './components/AppSplash.tsx';
import { BottomTabBar } from './components/BottomTabBar.tsx';
import { RestTimerPill } from './components/RestTimerPill.tsx';
import { AuthScreen } from './components/auth/AuthScreen.tsx';
import { CompleteWhatsAppScreen } from './components/auth/CompleteWhatsAppScreen.tsx';
import { ExerciseDetailSheet } from './components/ExerciseDetailSheet.tsx';
import {
  WorkoutManagerModal,
  type WorkoutManagerInitialMode,
} from './components/WorkoutManagerModal.tsx';
import { WorkoutCompleteModal } from './components/WorkoutCompleteModal.tsx';
import { HomeDashboardTab } from './components/tabs/HomeDashboardTab.tsx';
import { TrainingTab } from './components/tabs/TrainingTab.tsx';
import { ExploreTab, type ExploreSubTab } from './components/tabs/ExploreTab.tsx';
import { ProfileTab } from './components/tabs/ProfileTab.tsx';
import type { ConsultationCategoryId } from './config/contact.ts';
import { getTodayIso } from './data/defaultData.ts';
import {
  checkBackendHealth,
  fetchCuriositiesFromServer,
  fetchLeadsFromServer,
  fetchRoteirosFromServer,
  fetchTrainerNotifications,
  fetchWorkoutRequests,
  flushSyncQueue,
  forceGenerateCuriosities,
  publishManualCuriosity,
  syncOrQueue,
  type HealthStatus,
} from './lib/api.ts';
import {
  SPRING_NATIVE,
  playRestCompleteBeep,
  triggerHaptic,
} from './lib/integrations.ts';
import { localStore } from './lib/storage.ts';
import {
  cleanOAuthUrlParams,
  completeOAuthPopupCallback,
  getSupabaseClient,
  isOAuthPopupWindow,
  mapSupabaseSessionToApp,
  parseOAuthUrlError,
} from './lib/supabaseClient.ts';
import type {
  ActivityLevel,
  AuthSession,
  BodyWeightEntry,
  ConsultationLead,
  ExerciseLibraryItem,
  RestTimerState,
  SavedRoteiro,
  SexOption,
  TabId,
  TrainerNotification,
  TrainingCuriosity,
  UserProfile,
  WorkoutDivision,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
} from './types/app.ts';

function isValidWhatsApp(phone?: string): boolean {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 10;
}

export function App() {
  const [isOAuthPopup] = useState<boolean>(() => isOAuthPopupWindow());
  const [authSession, setAuthSession] = useState<AuthSession | null>(() =>
    localStore.loadAuthSession()
  );
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTab>('curiosities');

  const [profile, setProfile] = useState<UserProfile>(() => localStore.loadProfile());
  const [divisions, setDivisions] = useState<WorkoutDivision[]>(() =>
    localStore.loadDivisions()
  );
  const [activeDivisionId, setActiveDivisionId] = useState<string>(
    () => localStore.loadDivisions()[0]?.id ?? 'div-a'
  );
  const [history, setHistory] = useState<WorkoutHistoryEntry[]>(() =>
    localStore.loadHistory()
  );
  const [weightEntries, setWeightEntries] = useState<BodyWeightEntry[]>(() =>
    localStore.loadWeightEntries()
  );
  const [curiosities, setCuriosities] = useState<TrainingCuriosity[]>(() =>
    localStore.loadCuriosities()
  );
  const [notifications, setNotifications] = useState<TrainerNotification[]>(() =>
    localStore.loadNotifications()
  );
  const [workoutRequests, setWorkoutRequests] = useState<WorkoutRequestPayload[]>(
    () => localStore.loadWorkoutRequests()
  );
  const [leads, setLeads] = useState<ConsultationLead[]>(() =>
    localStore.loadLeads()
  );
  const [roteiros, setRoteiros] = useState<SavedRoteiro[]>(() =>
    localStore.loadRoteiros()
  );

  // Modais & Sheets globais
  const [inspectedExercise, setInspectedExercise] =
    useState<ExerciseLibraryItem | null>(null);
  const [workoutManagerOpen, setWorkoutManagerOpen] = useState(false);
  const [workoutManagerMode, setWorkoutManagerMode] =
    useState<WorkoutManagerInitialMode>('menu');
  const [completedModalEntry, setCompletedModalEntry] =
    useState<WorkoutHistoryEntry | null>(null);

  // Estados de carregamento e sincronização
  const [health, setHealth] = useState<HealthStatus>({
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    database: 'local-fallback',
    gemini: false,
  });
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(
    () => localStore.loadSyncQueue().length
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadingCuriosities, setLoadingCuriosities] = useState(false);
  const [generatingCuriosities, setGeneratingCuriosities] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Cronômetro geral da sessão de treino (00:00:00)
  const [sessionElapsedSeconds, setSessionElapsedSeconds] = useState(0);
  const [isSessionTimerRunning, setIsSessionTimerRunning] = useState(false);

  // Cronômetro de descanso entre séries (com Web Audio API)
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
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  // Persistência local offline-first
  useEffect(() => localStore.saveAuthSession(authSession), [authSession]);
  useEffect(() => localStore.saveProfile(profile), [profile]);
  useEffect(() => localStore.saveDivisions(divisions), [divisions]);
  useEffect(() => localStore.saveHistory(history), [history]);
  useEffect(() => localStore.saveWeightEntries(weightEntries), [weightEntries]);
  useEffect(() => localStore.saveCuriosities(curiosities), [curiosities]);
  useEffect(() => localStore.saveNotifications(notifications), [notifications]);
  useEffect(() => localStore.saveWorkoutRequests(workoutRequests), [workoutRequests]);
  useEffect(() => localStore.saveLeads(leads), [leads]);
  useEffect(() => localStore.saveRoteiros(roteiros), [roteiros]);

  // Se esta janela for o pop-up de retorno do OAuth Supabase, conclui a troca PKCE e fecha
  useEffect(() => {
    if (!isOAuthPopup) return;
    void completeOAuthPopupCallback();
  }, [isOAuthPopup]);

  // Escuta Supabase Auth (retorno do OAuth Google por pop-up ou redirect + sessão ativa)
  useEffect(() => {
    if (isOAuthPopup) return;

    const urlErr = parseOAuthUrlError();
    if (urlErr) {
      showToast(urlErr);
      cleanOAuthUrlParams();
    }

    const supabase = getSupabaseClient();
    if (!supabase) return;

    const applySupabaseSession = (
      supaSession: NonNullable<Parameters<typeof mapSupabaseSessionToApp>[0]>
    ) => {
      const mapped = mapSupabaseSessionToApp(supaSession);
      cleanOAuthUrlParams();
      setAuthSession(mapped.session);
      setProfile((prev) => {
        const isSameUser = prev.id === mapped.session.userId;
        const next: UserProfile = {
          ...prev,
          id: mapped.session.userId,
          displayName:
            isSameUser && prev.displayName && prev.displayName !== 'Atleta EGYM'
              ? prev.displayName
              : mapped.extra.displayName,
          email: mapped.extra.email || (isSameUser ? prev.email : ''),
          whatsapp: (isSameUser ? prev.whatsapp : '') || mapped.extra.whatsapp,
          photoUrl:
            mapped.extra.photoUrl ?? (isSameUser ? prev.photoUrl : undefined),
          updatedAt: new Date().toISOString(),
        };
        void syncOrQueue('/api/alunos', { ...next });
        return next;
      });
    };

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        applySupabaseSession(data.session);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (session) {
          applySupabaseSession(session);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [isOAuthPopup, showToast]);

  // Sincronização híbrida com Supabase + cache local
  const refreshHealthAndSync = useCallback(
    async (notify = false) => {
      setIsSyncing(true);
      try {
        const [
          status,
          queueResult,
          remoteLeads,
          remoteRoteiros,
          remoteNotifs,
          remoteRequests,
        ] = await Promise.all([
          checkBackendHealth(),
          flushSyncQueue(),
          fetchLeadsFromServer(),
          fetchRoteirosFromServer(),
          fetchTrainerNotifications(),
          fetchWorkoutRequests(),
        ]);

        setHealth(status);
        setPendingSyncCount(queueResult.remaining);

        if (remoteLeads && remoteLeads.length > 0) setLeads(remoteLeads);
        if (remoteRoteiros && remoteRoteiros.length > 0) setRoteiros(remoteRoteiros);
        if (remoteNotifs && remoteNotifs.length > 0) setNotifications(remoteNotifs);
        if (remoteRequests && remoteRequests.length > 0) {
          setWorkoutRequests(remoteRequests);
        }

        if (notify) {
          if (queueResult.flushed > 0) {
            showToast(`${queueResult.flushed} registro(s) sincronizado(s) com o Supabase.`);
          } else if (status.database === 'supabase-connected') {
            showToast('Supabase PostgreSQL sincronizado.');
          } else {
            showToast('Cache local atualizado — sincronização automática ao conectar.');
          }
        }
      } finally {
        setIsSyncing(false);
      }
    },
    [showToast]
  );

  // Carrega Curiosidades e dispara verificação de 3 dias no backend ao abrir aba Explorar
  const loadCuriosities = useCallback(async () => {
    setLoadingCuriosities(true);
    try {
      const res = await fetchCuriositiesFromServer();
      if (res && res.curiosidades.length > 0) {
        setCuriosities(res.curiosidades);
        if (res.autoGenerated) {
          showToast('3 novas curiosidades científicas atualizadas!');
        }
      }
    } finally {
      setLoadingCuriosities(false);
    }
  }, [showToast]);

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

  useEffect(() => {
    if (activeTab === 'explore' && exploreSubTab === 'curiosities') {
      void loadCuriosities();
    }
  }, [activeTab, exploreSubTab, loadCuriosities]);

  // Loop do cronômetro geral de duração do treino
  useEffect(() => {
    if (!isSessionTimerRunning) return;
    const id = window.setInterval(() => {
      setSessionElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isSessionTimerRunning]);

  // Loop do cronômetro de descanso com bipe esportivo Web Audio API + vibração
  useEffect(() => {
    if (!restTimer.isOpen || !restTimer.isRunning) return;
    const interval = window.setInterval(() => {
      setRestTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          triggerHaptic([60, 80, 90]);
          if (profile.timerSoundEnabled) {
            playRestCompleteBeep();
          }
          return { ...prev, remainingSeconds: 0, isRunning: false };
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [restTimer.isOpen, restTimer.isRunning, profile.timerSoundEnabled]);

  const completedSetsToday = useMemo(
    () =>
      divisions.reduce(
        (total, div) =>
          total +
          div.exercises.reduce(
            (exAcc, ex) => exAcc + ex.sets.filter((s) => s.completed).length,
            0
          ),
        0
      ),
    [divisions]
  );

  const unreadNotificationsCount = useMemo(
    () =>
      profile.role === 'PROFISSIONAL'
        ? notifications.filter((n) => !n.lida).length
        : 0,
    [notifications, profile.role]
  );

  const weeklySessionsCount = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diff);
    monday.setHours(0, 0, 0, 0);
    const uniqueDays = new Set(
      history
        .filter((h) => new Date(`${h.dateIso}T12:00:00`).getTime() >= monday.getTime())
        .map((h) => h.dateIso)
    );
    return uniqueDays.size;
  }, [history]);

  const nextDivisionCode = useMemo(() => {
    const alphabet = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    const used = new Set(divisions.map((d) => d.code.toUpperCase()));
    return alphabet.find((letter) => !used.has(letter)) ?? 'D';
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

      // Inicia o cronômetro geral da sessão automaticamente ao marcar a primeira série
      if (!isSessionTimerRunning) {
        setIsSessionTimerRunning(true);
      }

      triggerHaptic(15);
      if (triggeredRest && profile.autoStartRestTimer) {
        const rest = triggeredRest as { seconds: number; name: string };
        startRestTimer(rest.seconds, rest.name);
      }
    },
    [isSessionTimerRunning, profile.autoStartRestTimer, startRestTimer]
  );

  const handleUpdateSetLoad = useCallback(
    (divisionId: string, exerciseId: string, setNumber: number, loadKg: number) => {
      if (!isSessionTimerRunning && sessionElapsedSeconds === 0) {
        setIsSessionTimerRunning(true);
      }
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
    [isSessionTimerRunning, sessionElapsedSeconds]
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
      showToast('Séries desmarcadas para nova execução.');
    },
    [showToast]
  );

  const handleFinishWorkout = useCallback(
    async (division: WorkoutDivision, notes: string) => {
      let completedSets = 0;
      let totalSets = 0;
      let totalVolumeKg = 0;

      const exerciseSnapshots = division.exercises
        .map((ex) => {
          let exDone = 0;
          let maxLoad = 0;
          const setsDetail: Array<{
            setNumber: number;
            targetReps: string;
            loadKg: number;
          }> = [];

          for (const s of ex.sets) {
            totalSets += 1;
            if (s.completed) {
              completedSets += 1;
              exDone += 1;
              maxLoad = Math.max(maxLoad, s.loadKg);
              setsDetail.push({
                setNumber: s.setNumber,
                targetReps: s.targetReps,
                loadKg: s.loadKg,
              });
              const repsNum = parseInt(s.targetReps, 10) || 10;
              totalVolumeKg += s.loadKg * repsNum;
            }
          }

          return {
            exerciseId: ex.id,
            libraryId: ex.libraryId,
            exerciseName: ex.name,
            muscleGroup: String(ex.muscleGroup),
            maxLoadKg: maxLoad,
            completedSets: exDone,
            totalSets: ex.sets.length,
            setsDetail,
          };
        })
        .filter((snap) => snap.completedSets > 0);

      const finalDurationSec = Math.max(
        60,
        sessionElapsedSeconds > 0
          ? sessionElapsedSeconds
          : division.estimatedMinutes * 60
      );
      const durationMinutes = Math.max(1, Math.round(finalDurationSec / 60));
      const dateIso = getTodayIso();

      const payload = {
        clientKey: profile.id,
        alunoNome: profile.displayName,
        alunoWhatsapp: profile.whatsapp,
        divisionCode: division.code,
        divisionTitle: division.title,
        dateIso,
        durationSeconds: finalDurationSec,
        durationMinutes,
        completedSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        notes,
        exerciseSnapshots,
      };

      const syncRes = await syncOrQueue('/api/historico', payload);
      setPendingSyncCount(syncRes.pendingCount);

      const newEntry: WorkoutHistoryEntry = {
        id: `hist-${Date.now()}`,
        divisionId: division.id,
        divisionCode: division.code,
        divisionTitle: division.title,
        dateIso,
        completedAt: new Date().toISOString(),
        durationSeconds: finalDurationSec,
        durationMinutes,
        completedSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
        notes: notes || undefined,
        exerciseSnapshots,
        synced: syncRes.synced,
      };

      setHistory((prev) => [newEntry, ...prev]);

      // Cria notificação local imediata para o Painel do Treinador
      const topSummary = exerciseSnapshots
        .slice(0, 2)
        .map(
          (s) =>
            `${s.exerciseName.split(' ').slice(0, 2).join(' ')}: ${s.maxLoadKg}kg`
        )
        .join(' · ');

      const newNotif: TrainerNotification = {
        id: `notif-${Date.now()}`,
        alunoNome: profile.displayName,
        alunoWhatsapp: profile.whatsapp,
        fichaCodigo: division.code,
        fichaTitulo: division.title,
        duracaoMin: durationMinutes,
        volumeTotalKg: Math.round(totalVolumeKg),
        resumoCargas: topSummary,
        mensagem: `${profile.displayName} finalizou o Treino ${division.code} em ${durationMinutes} min${topSummary ? ` — ${topSummary}` : ''}`,
        lida: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [newNotif, ...prev]);

      // Limpa checkboxes mantendo as cargas atualizadas e para cronômetros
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

      setIsSessionTimerRunning(false);
      setSessionElapsedSeconds(0);
      setRestTimer((prev) => ({ ...prev, isOpen: false, isRunning: false }));
      setCompletedModalEntry(newEntry);
    },
    [profile.displayName, profile.id, profile.whatsapp, sessionElapsedSeconds]
  );

  const handleCreateDivision = useCallback(
    (created: WorkoutDivision) => {
      setDivisions((prev) => [...prev, created]);
      setActiveDivisionId(created.id);
      setActiveTab('training');
      void syncOrQueue('/api/fichas', {
        clientKey: profile.id,
        code: created.code,
        title: created.title,
        focus: created.focus,
        estimatedMinutes: created.estimatedMinutes,
        prescribedBy: created.prescribedBy,
        origin: created.origin,
        exercises: created.exercises,
      }).then((res) => setPendingSyncCount(res.pendingCount));
      showToast(`Treino ${created.code} adicionado com sucesso!`);
    },
    [profile.id, showToast]
  );

  const handleSubmitWorkoutRequest = useCallback(
    async (reqData: {
      objetivo: string;
      nivel: string;
      diasSemana: number;
      localTreino: string;
      lesoes: string;
      observacoes: string;
    }) => {
      const syncRes = await syncOrQueue('/api/solicitacoes', {
        clientKey: profile.id,
        alunoNome: profile.displayName,
        whatsapp: profile.whatsapp,
        ...reqData,
      });
      setPendingSyncCount(syncRes.pendingCount);

      const created: WorkoutRequestPayload = {
        id: `req-${Date.now()}`,
        clientKey: profile.id,
        alunoNome: profile.displayName,
        whatsapp: profile.whatsapp,
        ...reqData,
        status: 'Pendente',
        createdAt: new Date().toISOString(),
        synced: syncRes.synced,
      };
      setWorkoutRequests((prev) => [created, ...prev]);

      setLeads((prev) => [
        {
          id: `lead-req-${Date.now()}`,
          nome: profile.displayName,
          whatsapp: profile.whatsapp,
          categoria: 'consultoria_treino',
          origem: 'egym_solicitacao_treino',
          mensagem: `${reqData.objetivo} · ${reqData.nivel} · ${reqData.diasSemana}x/sem (${reqData.localTreino})`,
          status: 'novo',
          createdAt: new Date().toISOString(),
          synced: syncRes.synced,
        },
        ...prev,
      ]);
      showToast('Solicitação enviada à EJ Consultoria!');
    },
    [profile.displayName, profile.id, profile.whatsapp, showToast]
  );

  const handleSaveProfile = useCallback(
    async (updated: UserProfile) => {
      setProfile(updated);
      const res = await syncOrQueue('/api/alunos', { ...updated });
      setPendingSyncCount(res.pendingCount);
      showToast(
        res.synced
          ? 'Perfil sincronizado no Supabase!'
          : 'Perfil salvo no dispositivo.'
      );
    },
    [showToast]
  );

  const handleSaveCalculatorTargets = useCallback(
    async (targets: {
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
    }) => {
      const updated: UserProfile = {
        ...profile,
        ...targets,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updated);
      const res = await syncOrQueue('/api/alunos', { ...updated });
      setPendingSyncCount(res.pendingCount);
      showToast('Metas de proteína, creatina, água e calorias salvas no perfil!');
    },
    [profile, showToast]
  );

  const handleForceGenerateCuriosities = useCallback(async () => {
    setGeneratingCuriosities(true);
    try {
      const generated = await forceGenerateCuriosities();
      if (generated && generated.length > 0) {
        setCuriosities((prev) => [...generated, ...prev].slice(0, 40));
        showToast('3 novas curiosidades científicas geradas com Gemini!');
      } else {
        showToast('Não foi possível gerar novas curiosidades agora.');
      }
    } finally {
      setGeneratingCuriosities(false);
    }
  }, [showToast]);

  const handlePublishManualCuriosity = useCallback(
    async (input: {
      titulo: string;
      categoria: string;
      resumo: string;
      conteudoCompleto: string;
      fonteCientifica: string;
    }) => {
      const published = await publishManualCuriosity(input);
      const item: TrainingCuriosity = published ?? {
        ...input,
        id: `cur-man-${Date.now()}`,
        criadoEm: new Date().toISOString(),
        geradoPor: 'treinador',
      };
      setCuriosities((prev) => [item, ...prev]);
      showToast('Dica publicada no Feed Científico!');
    },
    [showToast]
  );

  const handleTrackWhatsAppClick = useCallback(
    (category: ConsultationCategoryId, summary: string) => {
      const localLead: ConsultationLead = {
        id: `lead-${Date.now()}`,
        nome: profile.displayName,
        whatsapp: profile.whatsapp,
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
        whatsapp: profile.whatsapp,
        goalSummary: summary,
        source: 'app_egym',
      }).then((res) => setPendingSyncCount(res.pendingCount));
    },
    [profile.displayName, profile.whatsapp]
  );

  const handleSignOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setAuthSession(null);
    setActiveTab('home');
  }, []);

  // ===================== CALLBACK POP-UP OAUTH SUPABASE =====================
  if (isOAuthPopup) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#DC2626]" />
        <p className="mt-4 font-[family-name:var(--font-display)] text-base font-bold tracking-[0.18em]">
          EGYM
        </p>
        <p className="mt-1.5 text-xs text-[#A1A1AA]">
          Concluindo login com o Google via Supabase...
        </p>
      </div>
    );
  }

  // ===================== GATE 1: AUTENTICAÇÃO =====================
  if (!authSession) {
    return (
      <>
        <AppSplash />
        <AuthScreen
          onAuthenticated={(session, extra) => {
            setAuthSession(session);
            setProfile((prev) => {
              const isSameUser = prev.id === session.userId;
              const next: UserProfile = {
                ...prev,
                id: session.userId,
                displayName:
                  extra?.displayName ||
                  session.displayName ||
                  (isSameUser ? prev.displayName : 'Atleta EGYM'),
                email:
                  extra?.email ?? session.email ?? (isSameUser ? prev.email : ''),
                whatsapp:
                  extra?.whatsapp ||
                  session.whatsapp ||
                  (isSameUser ? prev.whatsapp : ''),
                photoUrl:
                  extra?.photoUrl ??
                  session.photoUrl ??
                  (isSameUser ? prev.photoUrl : undefined),
                updatedAt: new Date().toISOString(),
              };
              void syncOrQueue('/api/alunos', { ...next });
              return next;
            });
          }}
        />
      </>
    );
  }

  // ===================== GATE 2: WHATSAPP OBRIGATÓRIO =====================
  if (!isValidWhatsApp(profile.whatsapp)) {
    return (
      <CompleteWhatsAppScreen
        displayName={profile.displayName}
        initialGoal={profile.goal}
        onComplete={async ({ displayName, whatsapp, goal }) => {
          const updated: UserProfile = {
            ...profile,
            displayName,
            whatsapp,
            goal,
            updatedAt: new Date().toISOString(),
          };
          setProfile(updated);
          setAuthSession((prev) => (prev ? { ...prev, whatsapp, displayName } : prev));
          await syncOrQueue('/api/alunos', { ...updated });
          showToast('WhatsApp vinculado! Bem-vindo ao EGYM.');
        }}
      />
    );
  }

  // ===================== APP PRINCIPAL (4 ABAS NATIVAS) =====================
  return (
    <div className="relative min-h-dvh w-full bg-[#09090B] text-[#FAFAFA]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(62% 36% at 50% 0%, rgba(153, 27, 27, 0.13) 0%, rgba(17, 17, 21, 0.32) 46%, #09090B 100%)',
        }}
      />

      <AppSplash />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-md flex-col border-x border-white/[0.05] bg-[#09090B]/40 shadow-[0_0_60px_rgba(0,0,0,0.92)]">
        <AppHeader
          profile={profile}
          health={health}
          pendingSyncCount={pendingSyncCount}
          isSyncing={isSyncing}
          onSyncClick={() => void refreshHealthAndSync(true)}
          onProfileClick={() => setActiveTab('profile')}
        />

        {/* Toast flutuante */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={SPRING_NATIVE}
              className="fixed inset-x-0 z-50 mx-auto w-full max-w-md px-4"
              style={{ top: 'calc(max(var(--sat), 0.5rem) + 4rem)' }}
            >
              <div className="glass-surface flex items-center justify-between gap-2 rounded-xl border-[#DC2626]/60 px-3.5 py-2.5 text-xs font-medium text-white shadow-[0_12px_34px_rgba(0,0,0,0.75)]">
                <span className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                  {toast}
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]"
                >
                  OK
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conteúdo Principal com Física de Mola Calibrada */}
        <main
          className="native-scroll flex-1 px-4 pt-3"
          style={{
            paddingBottom: restTimer.isOpen
              ? 'calc(max(var(--sab), 0.35rem) + 9.2rem)'
              : 'calc(max(var(--sab), 0.35rem) + 5.2rem)',
          }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_NATIVE}
            >
              {activeTab === 'home' && (
                <HomeDashboardTab
                  profile={profile}
                  divisions={divisions}
                  activeDivisionId={activeDivisionId}
                  history={history}
                  weightEntries={weightEntries}
                  onOpenDivision={(divId) => {
                    setActiveDivisionId(divId);
                    setActiveTab('training');
                  }}
                  onNavigateTab={(tab, sub) => {
                    if (sub) setExploreSubTab(sub);
                    setActiveTab(tab);
                  }}
                  onOpenRequestWorkout={() => {
                    setWorkoutManagerMode('request_ej');
                    setWorkoutManagerOpen(true);
                  }}
                  onTrackWhatsAppClick={handleTrackWhatsAppClick}
                />
              )}

              {activeTab === 'training' && (
                <TrainingTab
                  profile={profile}
                  divisions={divisions}
                  activeDivisionId={activeDivisionId}
                  history={history}
                  weightEntries={weightEntries}
                  sessionElapsedSeconds={sessionElapsedSeconds}
                  isSessionTimerRunning={isSessionTimerRunning}
                  onToggleSessionTimer={() =>
                    setIsSessionTimerRunning((prev) => !prev)
                  }
                  onResetSessionTimer={() => {
                    setIsSessionTimerRunning(false);
                    setSessionElapsedSeconds(0);
                  }}
                  onToggleTimerSound={() =>
                    setProfile((prev) => ({
                      ...prev,
                      timerSoundEnabled: !prev.timerSoundEnabled,
                    }))
                  }
                  onSelectDivision={setActiveDivisionId}
                  onToggleSet={handleToggleSet}
                  onUpdateSetLoad={handleUpdateSetLoad}
                  onAddSet={handleAddSet}
                  onResetDivisionSets={handleResetDivisionSets}
                  onFinishWorkout={handleFinishWorkout}
                  onOpenWorkoutManager={(mode = 'menu') => {
                    setWorkoutManagerMode(mode);
                    setWorkoutManagerOpen(true);
                  }}
                  onInspectExercise={setInspectedExercise}
                  onAddWeightEntry={(weightKg, note) => {
                    setWeightEntries((prev) => [
                      ...prev,
                      {
                        id: `w-${Date.now()}`,
                        dateIso: getTodayIso(),
                        weightKg,
                        note,
                      },
                    ]);
                    setProfile((prev) => ({
                      ...prev,
                      currentWeightKg: weightKg,
                      updatedAt: new Date().toISOString(),
                    }));
                    showToast(`Peso atualizado para ${weightKg.toFixed(1)} kg.`);
                  }}
                  onStartRestTimer={startRestTimer}
                  onTrackWhatsAppClick={handleTrackWhatsAppClick}
                />
              )}

              {activeTab === 'explore' && (
                <ExploreTab
                  profile={profile}
                  subTab={exploreSubTab}
                  curiosities={curiosities}
                  loadingCuriosities={loadingCuriosities}
                  generatingCuriosities={generatingCuriosities}
                  onChangeSubTab={setExploreSubTab}
                  onForceGenerateCuriosities={handleForceGenerateCuriosities}
                  onPublishManualCuriosity={handlePublishManualCuriosity}
                  onSaveCalculatorTargets={handleSaveCalculatorTargets}
                  onInspectExercise={setInspectedExercise}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileTab
                  profile={profile}
                  health={health}
                  notifications={notifications}
                  workoutRequests={workoutRequests}
                  leads={leads}
                  roteiros={roteiros}
                  pendingSyncCount={pendingSyncCount}
                  isSyncing={isSyncing}
                  onSaveProfile={handleSaveProfile}
                  onMarkNotificationRead={(id) =>
                    setNotifications((prev) =>
                      prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
                    )
                  }
                  onManualSync={() => refreshHealthAndSync(true)}
                  onOpenRequestWorkout={() => {
                    setWorkoutManagerMode('request_ej');
                    setWorkoutManagerOpen(true);
                  }}
                  onTrackWhatsAppClick={handleTrackWhatsAppClick}
                  onSignOut={() => void handleSignOut()}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Cronômetro Flutuante de Descanso */}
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
              totalSeconds: Math.max(
                prev.totalSeconds,
                prev.remainingSeconds + delta
              ),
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

        {/* Barra Inferior Nativa (4 Abas: Início, Treinos, Explorar, Perfil) */}
        <BottomTabBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          completedSetsToday={completedSetsToday}
          unreadNotificationsCount={unreadNotificationsCount}
        />
      </div>

      {/* Pop-up Técnico do Exercício com GIF Anatômico em Loop */}
      <ExerciseDetailSheet
        exercise={inspectedExercise}
        onClose={() => setInspectedExercise(null)}
      />

      {/* Modal "+ Adicionar / Gerenciar Treino" (3 caminhos completos) */}
      <WorkoutManagerModal
        isOpen={workoutManagerOpen}
        initialMode={workoutManagerMode}
        profile={profile}
        nextCodeSuggestion={nextDivisionCode}
        onClose={() => setWorkoutManagerOpen(false)}
        onInspectExercise={setInspectedExercise}
        onCreateDivision={handleCreateDivision}
        onSubmitWorkoutRequest={handleSubmitWorkoutRequest}
      />

      {/* Pop-up de Conquista ao Finalizar Treino */}
      <WorkoutCompleteModal
        entry={completedModalEntry}
        weeklyCount={weeklySessionsCount}
        weeklyGoal={profile.weeklyGoalDays}
        studentName={profile.displayName}
        onClose={() => setCompletedModalEntry(null)}
      />
    </div>
  );
}

export default App;
