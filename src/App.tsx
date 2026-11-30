import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { App as CapacitorApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { AppHeader } from './components/AppHeader.tsx';
import { AppSplash } from './components/AppSplash.tsx';
import { BottomTabBar } from './components/BottomTabBar.tsx';
import { DesktopSidebar } from './components/DesktopSidebar.tsx';
import { EvolutionView } from './components/EvolutionView.tsx';
import { RestTimerPill } from './components/RestTimerPill.tsx';
import {
  AddExerciseModal,
  type NewExerciseFormInput,
} from './components/AddExerciseModal.tsx';
import { AuthScreen } from './components/auth/AuthScreen.tsx';
import { CompleteWhatsAppScreen } from './components/auth/CompleteWhatsAppScreen.tsx';
import { DiagnosticOnboardingScreen } from './components/auth/DiagnosticOnboardingScreen.tsx';
import {
  AuthLoadingShell,
  ProtectedRoute,
  PublicOnlyRoute,
} from './components/auth/ProtectedRoute.tsx';
import { ResetPasswordScreen } from './components/auth/ResetPasswordScreen.tsx';
import { ExerciseDetailSheet } from './components/ExerciseDetailSheet.tsx';
import {
  WorkoutManagerModal,
  type WorkoutManagerInitialMode,
} from './components/WorkoutManagerModal.tsx';
import { WorkoutCompleteModal } from './components/WorkoutCompleteModal.tsx';
import { HomeDashboardTab } from './components/tabs/HomeDashboardTab.tsx';
import { TrainingTab } from './components/tabs/TrainingTab.tsx';
import { ExploreTab, type ExploreSubTab } from './components/tabs/ExploreTab.tsx';
import { ProfileTab, type ProfileSubView } from './components/tabs/ProfileTab.tsx';
import type { ConsultationCategoryId } from './config/contact.ts';
import { useAuth } from './contexts/AuthContext.tsx';
import {
  DEFAULT_BIOIMPEDANCE_ASSESSMENTS,
  DEFAULT_LEADS,
  DEFAULT_ROTEIROS,
  DEFAULT_TRAINER_NOTIFICATIONS,
  DEFAULT_USER_PROFILE,
  DEFAULT_WEIGHT_ENTRIES,
  DEFAULT_WORKOUT_DIVISIONS,
  DEFAULT_WORKOUT_HISTORY,
  DEFAULT_WORKOUT_REQUESTS,
  getTodayIso,
} from './data/defaultData.ts';
import {
  checkBackendHealth,
  createLibraryExerciseOnServer,
  deleteEvolutionPhotoOnServer,
  fetchBioimpedanceFromServer,
  fetchCuriositiesFromServer,
  fetchDivisionsFromServer,
  fetchEvolutionPhotosFromServer,
  fetchExerciseLibraryFromServer,
  fetchHistoryFromServer,
  fetchLeadsFromServer,
  fetchMyProfileFromServer,
  fetchRoteirosFromServer,
  fetchStudentsListForTrainer,
  fetchTrainerNotifications,
  fetchWeightEntriesFromServer,
  fetchWorkoutRequests,
  flushSyncQueue,
  forceGenerateCuriosities,
  markTrainerNotificationReadOnServer,
  publishManualCuriosity,
  syncOrQueue,
  type HealthStatus,
} from './lib/api.ts';
import { EXERCISE_LIBRARY } from './data/exerciseLibrary.ts';
import { isNativeMobilePlatform } from './lib/supabaseClient.ts';
import {
  SPRING_NATIVE,
  playRestCompleteBeep,
  triggerHaptic,
} from './lib/integrations.ts';
import { PAGE_TRANSITION } from './lib/motion.ts';
import { pathToTab, tabToPath, useRouter } from './lib/router.tsx';
import { localStore } from './lib/storage.ts';
import type {
  ActivityLevel,
  AuthSession,
  BioimpedanceAssessment,
  BodyWeightEntry,
  ConsultationLead,
  DiagnosticOnboarding,
  EvolutionPhotoEntry,
  ExerciseLibraryItem,
  RestTimerState,
  SavedRoteiro,
  SexOption,
  StudentSummary,
  TabId,
  TrainerNotification,
  TrainingCuriosity,
  UserProfile,
  UserRole,
  WorkoutDivision,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
} from './types/app.ts';

function isValidWhatsApp(phone?: string): boolean {
  const digits = (phone || '').replace(/\D/g, '');
  return digits.length >= 10;
}

export function App() {
  const {
    status: authStatus,
    isOAuthPopup,
    isPasswordRecovery,
    session: authSession,
    authError,
    clearAuthError,
    updateSessionRole,
    updateSessionContact,
    signOut,
  } = useAuth();
  const { pathname, redirectTarget, navigate } = useRouter();

  const activeTab: TabId = useMemo(() => pathToTab(pathname), [pathname]);
  const [exploreSubTab, setExploreSubTab] = useState<ExploreSubTab>('curiosities');
  const [profileSubView, setProfileSubView] = useState<ProfileSubView>('menu');
  const [redoingDiagnostic, setRedoingDiagnostic] = useState(false);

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
  const [bioAssessments, setBioAssessments] = useState<BioimpedanceAssessment[]>(() =>
    localStore.loadBioimpedance()
  );
  const [evolutionPhotos, setEvolutionPhotos] = useState<EvolutionPhotoEntry[]>(() =>
    localStore.loadEvolutionPhotos()
  );
  const [trainerStudents, setTrainerStudents] = useState<StudentSummary[]>([]);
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
  const [customExercises, setCustomExercises] = useState<ExerciseLibraryItem[]>(() =>
    localStore.loadCustomExercises()
  );

  // Biblioteca completa combinada (135 nativos + novos exercícios cadastrados sob demanda)
  const fullExerciseLibrary = useMemo(() => {
    const map = new Map<string, ExerciseLibraryItem>();
    for (const ex of EXERCISE_LIBRARY) map.set(ex.id, ex);
    for (const ex of customExercises) map.set(ex.id, ex);
    return Array.from(map.values());
  }, [customExercises]);

  const allExerciseCategories = useMemo(
    () => Array.from(new Set(fullExerciseLibrary.map((e) => e.grupoMuscular))),
    [fullExerciseLibrary]
  );

  // Modais & Sheets globais
  const [inspectedExercise, setInspectedExercise] =
    useState<ExerciseLibraryItem | null>(null);
  const [workoutManagerOpen, setWorkoutManagerOpen] = useState(false);
  const [workoutManagerMode, setWorkoutManagerMode] =
    useState<WorkoutManagerInitialMode>('menu');
  const [addExerciseOpen, setAddExerciseOpen] = useState(false);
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
  const lastHydratedUserIdRef = useRef<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigateToTab = useCallback(
    (tab: TabId) => {
      if (tab === 'profile') {
        setProfileSubView('menu');
      }
      navigate(tabToPath(tab));
    },
    [navigate]
  );

  // Exibe erros globais de autenticação via toast quando fora da tela de login
  useEffect(() => {
    if (authError && pathname !== '/login' && pathname !== '/signup') {
      showToast(authError);
      clearAuthError();
    }
  }, [authError, pathname, showToast, clearAuthError]);

  // Persistência local offline-first (somente quando autenticado)
  useEffect(() => {
    if (authSession) {
      localStore.saveAuthSession(authSession);
    }
  }, [authSession]);
  useEffect(() => {
    if (authSession) localStore.saveProfile(profile);
  }, [authSession, profile]);
  useEffect(() => {
    if (authSession) localStore.saveDivisions(divisions);
  }, [authSession, divisions]);
  useEffect(() => {
    if (authSession) localStore.saveHistory(history);
  }, [authSession, history]);
  useEffect(() => {
    if (authSession) localStore.saveWeightEntries(weightEntries);
  }, [authSession, weightEntries]);
  useEffect(() => {
    if (authSession) localStore.saveBioimpedance(bioAssessments);
  }, [authSession, bioAssessments]);
  useEffect(() => {
    if (authSession) localStore.saveEvolutionPhotos(evolutionPhotos);
  }, [authSession, evolutionPhotos]);
  useEffect(() => localStore.saveCuriosities(curiosities), [curiosities]);
  useEffect(() => {
    if (authSession) localStore.saveNotifications(notifications);
  }, [authSession, notifications]);
  useEffect(() => {
    if (authSession) localStore.saveWorkoutRequests(workoutRequests);
  }, [authSession, workoutRequests]);
  useEffect(() => {
    if (authSession) localStore.saveLeads(leads);
  }, [authSession, leads]);
  useEffect(() => {
    if (authSession) localStore.saveRoteiros(roteiros);
  }, [authSession, roteiros]);
  useEffect(() => {
    localStore.saveCustomExercises(customExercises);
  }, [customExercises]);

  // Integração nativa Android: StatusBar escura (#09090B) + Botão físico Voltar
  const lastBackPressRef = useRef<number>(0);

  useEffect(() => {
    if (!isNativeMobilePlatform()) return;
    void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
    void StatusBar.setBackgroundColor({ color: '#09090B' }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isNativeMobilePlatform()) return;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    void CapacitorApp.addListener('backButton', () => {
      if (addExerciseOpen) {
        setAddExerciseOpen(false);
        return;
      }
      if (inspectedExercise) {
        setInspectedExercise(null);
        return;
      }
      if (workoutManagerOpen) {
        setWorkoutManagerOpen(false);
        return;
      }
      if (completedModalEntry) {
        setCompletedModalEntry(null);
        return;
      }
      if (redoingDiagnostic) {
        setRedoingDiagnostic(false);
        setProfileSubView('diagnostic');
        navigate('/profile', { replace: true });
        return;
      }
      if (activeTab === 'profile' && profileSubView !== 'menu') {
        setProfileSubView('menu');
        navigate('/profile', { replace: true });
        return;
      }
      if (activeTab !== 'home') {
        navigate('/', { replace: true });
        return;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        void CapacitorApp.minimizeApp();
      } else {
        lastBackPressRef.current = now;
        showToast('Pressione Voltar novamente para sair do EJYM.');
      }
    }).then((handle) => {
      listenerHandle = handle;
    });

    return () => {
      void listenerHandle?.remove();
    };
  }, [
    addExerciseOpen,
    inspectedExercise,
    workoutManagerOpen,
    completedModalEntry,
    redoingDiagnostic,
    activeTab,
    profileSubView,
    navigate,
    showToast,
  ]);

  // Sincroniza dados da sessão Supabase Auth + perfil autoritativo do servidor (`/api/alunos/me`)
  const applyAuthenticatedProfile = useCallback(
    (
      session: AuthSession,
      extra?: {
        displayName?: string;
        email?: string;
        whatsapp?: string;
        photoUrl?: string;
        role?: UserRole;
      }
    ) => {
      setProfile((prev) => {
        const isSameUser = prev.id === session.userId;
        const base = isSameUser ? prev : DEFAULT_USER_PROFILE;
        return {
          ...base,
          id: session.userId,
          displayName:
            extra?.displayName ||
            session.displayName ||
            (isSameUser && prev.displayName !== 'Atleta EJYM'
              ? prev.displayName
              : 'Atleta EJYM'),
          email: extra?.email ?? session.email ?? base.email,
          whatsapp: extra?.whatsapp || session.whatsapp || base.whatsapp,
          photoUrl: extra?.photoUrl ?? session.photoUrl ?? base.photoUrl,
          role:
            extra?.role === 'PROFISSIONAL' || session.role === 'PROFISSIONAL'
              ? 'PROFISSIONAL'
              : isSameUser
                ? prev.role
                : 'ALUNO',
          updatedAt: new Date().toISOString(),
        };
      });
    },
    []
  );

  // Quando a sessão Supabase muda (login, reload ou troca de conta), hidrata o perfil real do backend
  useEffect(() => {
    if (authStatus !== 'authenticated' || !authSession) {
      if (authStatus === 'unauthenticated') {
        lastHydratedUserIdRef.current = null;
      }
      return;
    }

    if (lastHydratedUserIdRef.current === authSession.userId) return;
    lastHydratedUserIdRef.current = authSession.userId;

    // Se trocou para outro usuário diferente do cache local, limpa dados privados anteriores
    const cachedProfile = localStore.loadProfile();
    if (
      cachedProfile.id &&
      cachedProfile.id !== 'egym-aluno-local' &&
      cachedProfile.id !== authSession.userId
    ) {
      localStore.clearUserScopedData();
      setDivisions(DEFAULT_WORKOUT_DIVISIONS);
      setHistory(DEFAULT_WORKOUT_HISTORY);
      setWeightEntries(DEFAULT_WEIGHT_ENTRIES);
      setBioAssessments(DEFAULT_BIOIMPEDANCE_ASSESSMENTS);
      setEvolutionPhotos([]);
      setNotifications([]);
      setWorkoutRequests([]);
      setLeads([]);
      setRoteiros([]);
    }

    applyAuthenticatedProfile(authSession);

    let cancelled = false;
    void fetchMyProfileFromServer().then((res) => {
      if (cancelled || !res) return;
      const serverRole: UserRole =
        res.role === 'PROFISSIONAL' || res.aluno?.role === 'PROFISSIONAL'
          ? 'PROFISSIONAL'
          : authSession.role;

      if (serverRole !== authSession.role) {
        updateSessionRole(serverRole);
      }

      if (res.aluno) {
        const a = res.aluno;
        setProfile((prev) => ({
          ...prev,
          id: authSession.userId,
          displayName: a.nome || prev.displayName,
          email: a.email || authSession.email || prev.email,
          whatsapp: a.whatsapp || prev.whatsapp,
          photoUrl: a.photoUrl || prev.photoUrl,
          role: serverRole,
          consultancyStatus:
            a.statusConsultoria === 'ativo_ej' ? 'ativo_ej' : prev.consultancyStatus,
          goal: a.objetivo || prev.goal,
          sex: a.sexo === 'feminino' ? 'feminino' : 'masculino',
          age: a.idade || prev.age,
          heightCm: a.alturaCm || prev.heightCm,
          currentWeightKg: a.pesoAtualKg || prev.currentWeightKg,
          targetWeightKg: a.pesoMetaKg || prev.targetWeightKg,
          activityLevel: (a.nivelAtividade as ActivityLevel) || prev.activityLevel,
          weeklyGoalDays: a.metaSemanalDias || prev.weeklyGoalDays,
          activePlanName: a.planoAtivo || prev.activePlanName,
          onboardingCompleted:
            typeof a.diagnosticoConcluido === 'boolean'
              ? a.diagnosticoConcluido || prev.onboardingCompleted
              : prev.onboardingCompleted,
          diagnostic: a.diagnosticoOnboarding ?? prev.diagnostic,
          dailyProteinMinG: a.metaProteinaMinG ?? prev.dailyProteinMinG,
          dailyProteinMaxG: a.metaProteinaMaxG ?? prev.dailyProteinMaxG,
          dailyCreatineG: a.metaCreatinaG ?? prev.dailyCreatineG,
          dailyWaterMl: a.metaAguaMl ?? prev.dailyWaterMl,
          dailyCaloriesTarget: a.metaCalorias ?? prev.dailyCaloriesTarget,
          updatedAt: new Date().toISOString(),
        }));
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authStatus, authSession, applyAuthenticatedProfile, updateSessionRole]);

  // Redirecionamento da rota `/auth-callback` assim que a sessão é resolvida
  useEffect(() => {
    if (pathname !== '/auth-callback') return;
    if (authStatus === 'loading') return;

    if (isPasswordRecovery) {
      navigate('/reset-password', { replace: true });
    } else if (authStatus === 'authenticated' && authSession) {
      navigate(redirectTarget, { replace: true });
    } else {
      navigate('/login', { replace: true });
    }
  }, [pathname, authStatus, authSession, isPasswordRecovery, redirectTarget, navigate]);

  const effectiveRole: UserRole =
    profile.role === 'PROFISSIONAL' || authSession?.role === 'PROFISSIONAL'
      ? 'PROFISSIONAL'
      : 'ALUNO';

  // Sincronização híbrida autenticada com Supabase + cache local
  const refreshHealthAndSync = useCallback(
    async (notify = false) => {
      setIsSyncing(true);
      try {
        const status = await checkBackendHealth();
        setHealth(status);

        if (authStatus !== 'authenticated' || !authSession) {
          return;
        }

        const isTrainer = effectiveRole === 'PROFISSIONAL';
        const [
          queueResult,
          remoteDivisions,
          remoteHistory,
          remoteLibrary,
          remoteRoteiros,
          remoteRequests,
          remoteWeights,
          remoteBio,
          remotePhotos,
          remoteLeads,
          remoteNotifs,
          remoteStudents,
        ] = await Promise.all([
          flushSyncQueue(),
          fetchDivisionsFromServer(),
          fetchHistoryFromServer(),
          fetchExerciseLibraryFromServer(),
          fetchRoteirosFromServer(),
          fetchWorkoutRequests(),
          fetchWeightEntriesFromServer(),
          fetchBioimpedanceFromServer(),
          fetchEvolutionPhotosFromServer(),
          isTrainer ? fetchLeadsFromServer() : Promise.resolve(null),
          isTrainer ? fetchTrainerNotifications() : Promise.resolve(null),
          isTrainer ? fetchStudentsListForTrainer() : Promise.resolve(null),
        ]);

        setPendingSyncCount(queueResult.remaining);

        if (remoteLibrary && remoteLibrary.length > 0) {
          const seedIds = new Set(EXERCISE_LIBRARY.map((e) => e.id));
          const extraFromServer = remoteLibrary.filter((e) => !seedIds.has(e.id));
          if (extraFromServer.length > 0) {
            setCustomExercises((prev) => {
              const map = new Map<string, ExerciseLibraryItem>();
              for (const item of prev) map.set(item.id, item);
              for (const item of extraFromServer) map.set(item.id, item);
              return Array.from(map.values());
            });
          }
        }

        if (remoteDivisions && remoteDivisions.length > 0) {
          setDivisions(remoteDivisions);
        }
        if (remoteHistory && remoteHistory.length > 0) {
          setHistory(remoteHistory);
        }
        if (remoteRoteiros && remoteRoteiros.length > 0) setRoteiros(remoteRoteiros);
        if (remoteRequests && remoteRequests.length > 0) {
          setWorkoutRequests(remoteRequests);
        }
        if (remoteWeights && remoteWeights.length > 0) {
          setWeightEntries(remoteWeights);
        }
        if (remoteBio && remoteBio.length > 0) {
          setBioAssessments(remoteBio);
        }
        if (remotePhotos && remotePhotos.length > 0) {
          setEvolutionPhotos(remotePhotos);
        }
        if (isTrainer && remoteLeads && remoteLeads.length > 0) setLeads(remoteLeads);
        if (isTrainer && remoteNotifs && remoteNotifs.length > 0) {
          setNotifications(remoteNotifs);
        }
        if (isTrainer && remoteStudents && remoteStudents.length > 0) {
          setTrainerStudents(remoteStudents);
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
    [authStatus, authSession, effectiveRole, showToast]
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
      effectiveRole === 'PROFISSIONAL'
        ? notifications.filter((n) => !n.lida).length
        : 0,
    [notifications, effectiveRole]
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

  // Sugestão infinita de códigos de treino (A..Z, depois T1, T2, T3... sem limite)
  const nextDivisionCode = useMemo(() => {
    const used = new Set(divisions.map((d) => d.code.trim().toUpperCase()));
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const nextLetter = alphabet.find((letter) => !used.has(letter));
    if (nextLetter) return nextLetter;
    let n = 1;
    while (used.has(`T${n}`)) n += 1;
    return `T${n}`;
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
      const targetDiv = divisions.find((d) => d.id === divisionId);
      const targetEx = targetDiv?.exercises.find((e) => e.id === exerciseId);
      const targetSet = targetEx?.sets.find((s) => s.setNumber === setNumber);
      const willComplete = Boolean(targetSet && !targetSet.completed);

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
                  s.setNumber === setNumber ? { ...s, completed: !s.completed } : s
                ),
              };
            }),
          };
        })
      );

      if (!isSessionTimerRunning) {
        setIsSessionTimerRunning(true);
      }

      triggerHaptic(15);
      if (willComplete && targetEx && profile.autoStartRestTimer) {
        startRestTimer(targetEx.restSeconds, targetEx.name);
      }
    },
    [divisions, isSessionTimerRunning, profile.autoStartRestTimer, startRestTimer]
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

      const topSummary = exerciseSnapshots
        .slice(0, 2)
        .map(
          (s) =>
            `${s.exerciseName.split(' ').slice(0, 2).join(' ')}: ${s.maxLoadKg}kg`
        )
        .join(' · ');

      if (effectiveRole === 'PROFISSIONAL') {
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
      }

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
    [effectiveRole, profile.displayName, profile.whatsapp, sessionElapsedSeconds]
  );

  const handleCreateDivision = useCallback(
    (created: WorkoutDivision) => {
      setDivisions((prev) => [...prev, created]);
      setActiveDivisionId(created.id);
      navigateToTab('training');
      void syncOrQueue('/api/fichas', {
        code: created.code,
        title: created.title,
        category: created.category || 'Personalizado',
        focus: created.focus,
        estimatedMinutes: created.estimatedMinutes,
        prescribedBy: created.prescribedBy,
        origin: created.origin,
        exercises: created.exercises,
      }).then((res) => setPendingSyncCount(res.pendingCount));
      showToast(`Treino "${created.title}" adicionado com sucesso!`);
    },
    [navigateToTab, showToast]
  );

  const handleAddLibraryExercise = useCallback(
    async (input: NewExerciseFormInput) => {
      const serverRes = await createLibraryExerciseOnServer(input);
      const created: ExerciseLibraryItem = serverRes.exercise ?? {
        id: `custom-${Date.now().toString(36)}`,
        nomePt: input.nomePt,
        grupoMuscular: input.grupoMuscular,
        musculoPrimario: input.musculoPrimario,
        musculosSecundarios: input.musculosSecundarios,
        equipamento: input.equipamento,
        gifUrl: input.gifUrl,
        mediaType:
          /\.(mp4|webm)(\?|$)/i.test(input.gifUrl) ||
          input.gifUrl.startsWith('data:video/')
            ? 'video'
            : 'gif',
        explicacaoPratica: input.explicacaoPratica,
        biomecanicaTecnica: input.biomecanicaTecnica,
        instrucoesExecucao: input.instrucoesExecucao,
        dicasPostura: input.dicasPostura,
        errosComuns: input.errosComuns,
        createdBy: 'treinador',
      };

      setCustomExercises((prev) => [
        created,
        ...prev.filter((e) => e.id !== created.id),
      ]);
      showToast(
        serverRes.synced
          ? `"${created.nomePt}" salvo na biblioteca do Supabase!`
          : `"${created.nomePt}" adicionado à biblioteca imediatamente!`
      );
    },
    [showToast]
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
      showToast('Solicitação enviada à EJ Consultoria!');
    },
    [profile.displayName, profile.id, profile.whatsapp, showToast]
  );

  const handleSaveProfile = useCallback(
    async (updated: UserProfile) => {
      // Nunca permite elevação de privilégio no cliente
      const safeUpdated: UserProfile = {
        ...updated,
        role: effectiveRole,
      };
      setProfile(safeUpdated);
      updateSessionContact({
        displayName: safeUpdated.displayName,
        whatsapp: safeUpdated.whatsapp,
      });
      const res = await syncOrQueue('/api/alunos', { ...safeUpdated });
      setPendingSyncCount(res.pendingCount);
      showToast(
        res.synced
          ? 'Perfil sincronizado no Supabase!'
          : 'Perfil salvo no dispositivo.'
      );
    },
    [effectiveRole, showToast, updateSessionContact]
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
        role: effectiveRole,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updated);
      const res = await syncOrQueue('/api/alunos', { ...updated });
      setPendingSyncCount(res.pendingCount);
      showToast('Metas de proteína, creatina, água e calorias salvas no perfil!');
    },
    [effectiveRole, profile, showToast]
  );

  const handleForceGenerateCuriosities = useCallback(async () => {
    setGeneratingCuriosities(true);
    try {
      const generated = await forceGenerateCuriosities();
      if (generated && generated.length > 0) {
        setCuriosities((prev) => [...generated, ...prev].slice(0, 40));
        showToast('3 novas curiosidades científicas geradas com Gemini!');
      } else {
        showToast('Não foi possível gerar novas curiosidades (verifique permissão de treinador).');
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
      if (!published) {
        showToast('Apenas contas de treinador podem publicar dicas científicas.');
        return;
      }
      setCuriosities((prev) => [published, ...prev]);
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

  const handleAddWeightEntry = useCallback(
    (weightKg: number, note: string, dateIso?: string) => {
      const targetDate = dateIso || getTodayIso();
      const entry: BodyWeightEntry = {
        id: `w-${Date.now()}`,
        dateIso: targetDate,
        weightKg,
        note,
        synced: false,
      };
      setWeightEntries((prev) => [...prev, entry]);
      setProfile((prev) => ({
        ...prev,
        currentWeightKg: weightKg,
        updatedAt: new Date().toISOString(),
      }));
      void syncOrQueue('/api/peso', {
        dateIso: targetDate,
        weightKg,
        note,
      }).then((res) => setPendingSyncCount(res.pendingCount));
      showToast(`Peso registrado: ${weightKg.toFixed(1).replace('.', ',')} kg.`);
    },
    [showToast]
  );

  const handleAddBioimpedance = useCallback(
    async (
      assessment: Omit<BioimpedanceAssessment, 'id' | 'createdAt' | 'synced'>
    ) => {
      const res = await syncOrQueue('/api/bioimpedancia', {
        ...assessment,
      });
      setPendingSyncCount(res.pendingCount);
      const created: BioimpedanceAssessment = {
        ...assessment,
        id: `bio-${Date.now()}`,
        createdAt: new Date().toISOString(),
        synced: res.synced,
      };
      setBioAssessments((prev) => [created, ...prev]);
      showToast(
        res.synced
          ? 'Avaliação de bioimpedância salva no Supabase!'
          : 'Avaliação de bioimpedância salva localmente.'
      );
    },
    [showToast]
  );

  const handleAddEvolutionPhoto = useCallback(
    async (entry: Omit<EvolutionPhotoEntry, 'id' | 'createdAt' | 'synced'>) => {
      const res = await syncOrQueue('/api/fotos-evolucao', {
        fotoUrl: entry.fotoUrl,
        angulo: entry.angulo,
        pesoKg: entry.pesoKg,
        observacao: entry.observacao,
        dataRegistro: entry.dataRegistro,
      });
      setPendingSyncCount(res.pendingCount);

      const created: EvolutionPhotoEntry = {
        ...entry,
        id: `foto-${Date.now()}`,
        createdAt: new Date().toISOString(),
        synced: res.synced,
      };
      setEvolutionPhotos((prev) => [created, ...prev]);

      if (res.synced) {
        void fetchEvolutionPhotosFromServer().then((fresh) => {
          if (fresh && fresh.length > 0) {
            setEvolutionPhotos(fresh);
          }
        });
      }

      showToast(
        res.synced
          ? 'Foto de evolução registrada no Supabase!'
          : 'Foto de evolução salva no dispositivo.'
      );
    },
    [showToast]
  );

  const handleDeleteEvolutionPhoto = useCallback(
    (id: string) => {
      const target = evolutionPhotos.find((item) => item.id === id);
      setEvolutionPhotos((prev) => prev.filter((item) => item.id !== id));
      if (target) {
        const currentQueue = localStore.loadSyncQueue();
        const filteredQueue = currentQueue.filter(
          (q) =>
            !(
              q.endpoint === '/api/fotos-evolucao' &&
              q.payload.fotoUrl === target.fotoUrl &&
              q.payload.dataRegistro === target.dataRegistro
            )
        );
        if (filteredQueue.length !== currentQueue.length) {
          localStore.saveSyncQueue(filteredQueue);
          setPendingSyncCount(filteredQueue.length);
        }
      }
      if (/^\d+$/.test(id)) {
        void deleteEvolutionPhotoOnServer(id);
      }
      showToast('Foto removida da galeria de evolução.');
    },
    [evolutionPhotos, showToast]
  );

  const handleTrainerLaunchBioimpedance = useCallback(
    async (input: {
      targetClientKey: string;
      alunoNome: string;
      dateIso: string;
      weightKg: number;
      bodyFatPct: number;
      skeletalMuscleKg: number;
      bodyWaterPct: number;
      visceralFat: number;
      bmrKcal: number;
      trainerNotes: string;
    }) => {
      const fatMassKg = Number(((input.weightKg * input.bodyFatPct) / 100).toFixed(1));
      const leanMassKg = Number((input.weightKg - fatMassKg).toFixed(1));
      const payload = {
        targetClientKey: input.targetClientKey,
        clientKey: input.targetClientKey,
        alunoNome: input.alunoNome,
        dateIso: input.dateIso,
        weightKg: input.weightKg,
        bodyFatPct: input.bodyFatPct,
        fatMassKg,
        leanMassKg,
        skeletalMuscleKg: input.skeletalMuscleKg,
        bodyWaterPct: input.bodyWaterPct,
        visceralFat: input.visceralFat,
        bmrKcal: input.bmrKcal,
        trainerNotes: input.trainerNotes,
        recordedBy: 'treinador' as const,
      };

      const res = await syncOrQueue('/api/bioimpedancia', payload);
      setPendingSyncCount(res.pendingCount);

      if (input.targetClientKey === profile.id) {
        setBioAssessments((prev) => [
          {
            ...payload,
            id: `bio-${Date.now()}`,
            createdAt: new Date().toISOString(),
            synced: res.synced,
          },
          ...prev,
        ]);
      }

      showToast(
        res.synced
          ? `Bioimpedância lançada para ${input.alunoNome} no Supabase!`
          : `Bioimpedância registrada para ${input.alunoNome}.`
      );
    },
    [profile.id, showToast]
  );

  const handleCompleteDiagnostic = useCallback(
    async (diagnostic: DiagnosticOnboarding) => {
      const updated: UserProfile = {
        ...profile,
        goal: diagnostic.objetivoFisico || profile.goal,
        weeklyGoalDays: diagnostic.frequenciaSemanal || profile.weeklyGoalDays,
        onboardingCompleted: true,
        diagnostic,
        role: effectiveRole,
        updatedAt: new Date().toISOString(),
      };
      setProfile(updated);
      const res = await syncOrQueue('/api/alunos', { ...updated });
      setPendingSyncCount(res.pendingCount);
      setRedoingDiagnostic(false);
      showToast(
        redoingDiagnostic
          ? 'Diagnóstico atualizado com sucesso!'
          : 'Diagnóstico concluído! Bem-vindo ao EJYM.'
      );
      if (redoingDiagnostic) {
        setProfileSubView('diagnostic');
        navigate('/profile', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    },
    [effectiveRole, navigate, profile, redirectTarget, redoingDiagnostic, showToast]
  );

  const handleSignOut = useCallback(async () => {
    await signOut();
    localStore.clearUserScopedData();
    lastHydratedUserIdRef.current = null;
    setProfile(DEFAULT_USER_PROFILE);
    setDivisions(DEFAULT_WORKOUT_DIVISIONS);
    setHistory(DEFAULT_WORKOUT_HISTORY);
    setWeightEntries(DEFAULT_WEIGHT_ENTRIES);
    setBioAssessments(DEFAULT_BIOIMPEDANCE_ASSESSMENTS);
    setEvolutionPhotos([]);
    setTrainerStudents([]);
    setNotifications(DEFAULT_TRAINER_NOTIFICATIONS);
    setWorkoutRequests(DEFAULT_WORKOUT_REQUESTS);
    setLeads(DEFAULT_LEADS);
    setRoteiros(DEFAULT_ROTEIROS);
    setPendingSyncCount(0);
    setIsSessionTimerRunning(false);
    setSessionElapsedSeconds(0);
    setRestTimer((prev) => ({ ...prev, isOpen: false, isRunning: false }));
    navigate('/login', { replace: true });
  }, [signOut, navigate]);

  // ===================== CALLBACK POP-UP OAUTH SUPABASE =====================
  if (isOAuthPopup) {
    return <AuthLoadingShell label="Concluindo login com o Google via Supabase..." />;
  }

  // ===================== CALLBACK REDIRECT OAUTH / EMAIL OTP =====================
  if (pathname === '/auth-callback') {
    return <AuthLoadingShell label="Validando credenciais no Supabase Auth..." />;
  }

  // ===================== RECUPERAÇÃO / REDEFINIÇÃO DE SENHA =====================
  if (pathname === '/reset-password' || isPasswordRecovery) {
    return <ResetPasswordScreen />;
  }

  // ===================== ROTAS PÚBLICAS: /login e /signup =====================
  if (pathname === '/login' || pathname === '/signup') {
    return (
      <PublicOnlyRoute>
        <AppSplash />
        <AuthScreen
          initialFlow={pathname === '/signup' ? 'signup' : 'login'}
          onAuthenticated={(session, extra) => {
            applyAuthenticatedProfile(session, extra);
            const hasPhone = isValidWhatsApp(extra?.whatsapp || session.whatsapp);
            if (hasPhone) {
              navigate(redirectTarget, { replace: true });
            } else {
              const query =
                redirectTarget !== '/'
                  ? `?redirect=${encodeURIComponent(redirectTarget)}`
                  : '';
              navigate(`/complete-profile${query}`, { replace: true });
            }
          }}
        />
      </PublicOnlyRoute>
    );
  }

  // ===================== ROTA PROTEGIDA DE WHATSAPP: /complete-profile =====================
  const hasWhatsApp = isValidWhatsApp(profile.whatsapp || authSession?.whatsapp);
  const hasCompletedOnboarding = Boolean(profile.onboardingCompleted);

  if (pathname === '/complete-profile') {
    return (
      <ProtectedRoute requireWhatsApp={false} effectiveRole={effectiveRole}>
        <CompleteWhatsAppScreen
          displayName={profile.displayName}
          onSignOut={() => void handleSignOut()}
          onComplete={async ({ displayName, whatsapp }) => {
            const updated: UserProfile = {
              ...profile,
              displayName,
              whatsapp,
              role: effectiveRole,
              updatedAt: new Date().toISOString(),
            };
            setProfile(updated);
            updateSessionContact({ displayName, whatsapp });
            await syncOrQueue('/api/alunos', { ...updated });
            if (updated.onboardingCompleted) {
              showToast('WhatsApp vinculado! Bem-vindo ao EJYM.');
              navigate(redirectTarget, { replace: true });
            } else {
              const query =
                redirectTarget !== '/'
                  ? `?redirect=${encodeURIComponent(redirectTarget)}`
                  : '';
              navigate(`/onboarding${query}`, { replace: true });
            }
          }}
        />
      </ProtectedRoute>
    );
  }

  // ===================== ROTA PROTEGIDA DE ONBOARDING (6 PERGUNTAS): /onboarding =====================
  if (pathname === '/onboarding' || redoingDiagnostic) {
    return (
      <ProtectedRoute
        requireWhatsApp
        hasWhatsApp={hasWhatsApp}
        requireOnboarding={false}
        effectiveRole={effectiveRole}
      >
        <DiagnosticOnboardingScreen
          studentName={profile.displayName}
          initialValues={profile.diagnostic}
          isRedo={redoingDiagnostic}
          onCancel={
            redoingDiagnostic
              ? () => {
                setRedoingDiagnostic(false);
                setProfileSubView('diagnostic');
                navigate('/profile', { replace: true });
              }
              : undefined
          }
          onComplete={handleCompleteDiagnostic}
        />
      </ProtectedRoute>
    );
  }

  // ===================== ROTAS PROTEGIDAS PRINCIPAIS (/, /training, /explore, /profile, /trainer) =====================
  const isTrainerRoute = pathname === '/trainer';

  return (
    <ProtectedRoute
      requireWhatsApp
      hasWhatsApp={hasWhatsApp}
      requireOnboarding
      hasCompletedOnboarding={hasCompletedOnboarding}
      effectiveRole={effectiveRole}
      allowedRoles={isTrainerRoute ? ['PROFISSIONAL'] : undefined}
      fallbackPath="/profile"
    >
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

        {/* Sidebar Lateral Fixa Exclusiva para Navegador Desktop (viewport >= 768px) */}
        <DesktopSidebar
          activeTab={activeTab}
          profile={{ ...profile, role: effectiveRole }}
          health={health}
          pendingSyncCount={pendingSyncCount}
          isSyncing={isSyncing}
          unreadNotificationsCount={unreadNotificationsCount}
          photosCount={evolutionPhotos.length}
          onSelectTab={navigateToTab}
          onSyncClick={() => void refreshHealthAndSync(true)}
          onSignOut={() => void handleSignOut()}
        />

        <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[480px] flex-col border-x border-white/[0.05] bg-[#09090B]/40 shadow-[0_0_60px_rgba(0,0,0,0.92)] md:mx-0 md:max-w-none md:border-x-0 md:bg-transparent md:pl-[264px] md:shadow-none">
          <AppHeader
            profile={profile}
            health={health}
            pendingSyncCount={pendingSyncCount}
            isSyncing={isSyncing}
            onSyncClick={() => void refreshHealthAndSync(true)}
            onProfileClick={() => navigateToTab('profile')}
          />

          {/* Toast flutuante */}
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: -14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={SPRING_NATIVE}
                className="fixed inset-x-0 top-[calc(max(var(--sat),0.5rem)+4.1rem)] z-50 mx-auto w-full max-w-[480px] px-5 md:top-5 md:left-[264px] md:right-0 md:max-w-[520px]"
              >
                <div className="glass-surface flex items-center justify-between gap-2 rounded-xl border-[#DC2626]/45 px-4 py-2.5 text-xs font-medium text-white shadow-[0_12px_34px_rgba(0,0,0,0.75)]">
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" />
                    {toast}
                  </span>
                  <button
                    type="button"
                    onClick={() => setToast(null)}
                    className="font-numeric text-[11px] font-medium text-[#A1A1AA] hover:text-white"
                  >
                    OK
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Conteúdo Principal Adaptativo (Mobile 1 col + Desktop Dashboard amplo) */}
          <main
            className={`native-scroll flex-1 px-5 pt-4 md:px-8 md:pt-8 md:pb-12 ${
              restTimer.isOpen
                ? 'pb-[calc(max(var(--sab),0.75rem)+11.2rem)]'
                : 'pb-[calc(max(var(--sab),0.75rem)+7rem)]'
            }`}
          >
            <div className="mx-auto w-full md:max-w-[1140px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={pathname}
                initial={PAGE_TRANSITION.initial}
                animate={PAGE_TRANSITION.animate}
                exit={PAGE_TRANSITION.exit}
                transition={PAGE_TRANSITION.transition}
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
                      navigateToTab('training');
                    }}
                    onNavigateTab={(tab, sub) => {
                      if (sub) setExploreSubTab(sub);
                      navigateToTab(tab);
                    }}
                    onOpenProfileSection={(section) => {
                      if (section === 'evolution') {
                        navigateToTab('evolution');
                        return;
                      }
                      setProfileSubView(section);
                      navigate('/profile');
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
                    exerciseLibrary={fullExerciseLibrary}
                    history={history}
                    weightEntries={weightEntries}
                    bioAssessments={bioAssessments}
                    evolutionPhotos={evolutionPhotos}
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
                    onAddWeightEntry={handleAddWeightEntry}
                    onAddBioimpedance={handleAddBioimpedance}
                    onAddEvolutionPhoto={handleAddEvolutionPhoto}
                    onDeleteEvolutionPhoto={handleDeleteEvolutionPhoto}
                    onStartRestTimer={startRestTimer}
                    onTrackWhatsAppClick={handleTrackWhatsAppClick}
                  />
                )}

                {activeTab === 'evolution' && (
                  <div className="space-y-6">
                    <div className="pt-1">
                      <h1 className="text-xl font-semibold text-[#FAFAFA] md:text-2xl">
                        Evolução &amp; Fotos
                      </h1>
                    </div>
                    <EvolutionView
                      profile={profile}
                      history={history}
                      weightEntries={weightEntries}
                      bioAssessments={bioAssessments}
                      photos={evolutionPhotos}
                      initialLevel="photos"
                      onAddWeightEntry={handleAddWeightEntry}
                      onAddBioimpedance={handleAddBioimpedance}
                      onAddPhoto={handleAddEvolutionPhoto}
                      onDeletePhoto={handleDeleteEvolutionPhoto}
                    />
                  </div>
                )}

                {activeTab === 'explore' && (
                  <ExploreTab
                    profile={profile}
                    subTab={exploreSubTab}
                    curiosities={curiosities}
                    exerciseLibrary={fullExerciseLibrary}
                    loadingCuriosities={loadingCuriosities}
                    generatingCuriosities={generatingCuriosities}
                    onChangeSubTab={setExploreSubTab}
                    onForceGenerateCuriosities={handleForceGenerateCuriosities}
                    onPublishManualCuriosity={handlePublishManualCuriosity}
                    onSaveCalculatorTargets={handleSaveCalculatorTargets}
                    onInspectExercise={setInspectedExercise}
                    onOpenAddExercise={
                      effectiveRole === 'PROFISSIONAL'
                        ? () => setAddExerciseOpen(true)
                        : undefined
                    }
                  />
                )}

                {activeTab === 'profile' && (
                  <ProfileTab
                    profile={{ ...profile, role: effectiveRole }}
                    subView={isTrainerRoute ? 'trainer' : profileSubView}
                    health={health}
                    history={history}
                    weightEntries={weightEntries}
                    bioAssessments={bioAssessments}
                    evolutionPhotos={evolutionPhotos}
                    trainerStudents={trainerStudents}
                    notifications={notifications}
                    workoutRequests={workoutRequests}
                    leads={leads}
                    roteiros={roteiros}
                    pendingSyncCount={pendingSyncCount}
                    isSyncing={isSyncing}
                    onChangeSubView={(view) => {
                      setProfileSubView(view);
                      navigate(view === 'trainer' ? '/trainer' : '/profile');
                    }}
                    onSaveProfile={handleSaveProfile}
                    onAddWeightEntry={handleAddWeightEntry}
                    onAddBioimpedance={handleAddBioimpedance}
                    onAddEvolutionPhoto={handleAddEvolutionPhoto}
                    onDeleteEvolutionPhoto={handleDeleteEvolutionPhoto}
                    onTrainerLaunchBioimpedance={handleTrainerLaunchBioimpedance}
                    onMarkNotificationRead={(id) => {
                      setNotifications((prev) =>
                        prev.map((n) => (n.id === id ? { ...n, lida: true } : n))
                      );
                      void markTrainerNotificationReadOnServer(id);
                    }}
                    onManualSync={() => refreshHealthAndSync(true)}
                    onOpenRequestWorkout={() => {
                      setWorkoutManagerMode('request_ej');
                      setWorkoutManagerOpen(true);
                    }}
                    onOpenAddExercise={() => setAddExerciseOpen(true)}
                    onOpenResetPassword={() => navigate('/reset-password')}
                    onRedoDiagnostic={() => {
                      setRedoingDiagnostic(true);
                      navigate('/onboarding');
                    }}
                    onTrackWhatsAppClick={handleTrackWhatsAppClick}
                    onSignOut={() => void handleSignOut()}
                  />
                )}
              </motion.div>
            </AnimatePresence>
            </div>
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
            onSelectTab={navigateToTab}
            completedSetsToday={completedSetsToday}
            unreadNotificationsCount={unreadNotificationsCount}
          />
        </div>

        {/* Pop-up Técnico do Exercício com GIF Anatômico em Loop */}
        <ExerciseDetailSheet
          exercise={inspectedExercise}
          onClose={() => setInspectedExercise(null)}
        />

        {/* Modal "+ Adicionar / Gerenciar Treino" (Treinos Infinitos & Categorias Ilimitadas) */}
        <WorkoutManagerModal
          isOpen={workoutManagerOpen}
          initialMode={workoutManagerMode}
          profile={profile}
          exerciseLibrary={fullExerciseLibrary}
          nextCodeSuggestion={nextDivisionCode}
          onClose={() => setWorkoutManagerOpen(false)}
          onInspectExercise={setInspectedExercise}
          onOpenAddExercise={
            effectiveRole === 'PROFISSIONAL'
              ? () => setAddExerciseOpen(true)
              : undefined
          }
          onCreateDivision={handleCreateDivision}
          onSubmitWorkoutRequest={handleSubmitWorkoutRequest}
        />

        {/* Modal Treinador: "+ Novo Exercício na Biblioteca" (Sob Demanda) */}
        <AddExerciseModal
          isOpen={addExerciseOpen}
          existingCategories={allExerciseCategories}
          onClose={() => setAddExerciseOpen(false)}
          onSave={handleAddLibraryExercise}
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
    </ProtectedRoute>
  );
}

export default App;
