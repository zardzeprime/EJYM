import type {
  AuthSession,
  BioimpedanceAssessment,
  BodyWeightEntry,
  ConsultationLead,
  EvolutionPhotoEntry,
  ExerciseLibraryItem,
  SavedRoteiro,
  SyncQueueItem,
  TrainerNotification,
  TrainingCuriosity,
  UserProfile,
  WorkoutDivision,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
} from '../types/app.ts';
import {
  DEFAULT_BIOIMPEDANCE_ASSESSMENTS,
  DEFAULT_CURIOSITIES,
  DEFAULT_LEADS,
  DEFAULT_ROTEIROS,
  DEFAULT_TRAINER_NOTIFICATIONS,
  DEFAULT_USER_PROFILE,
  DEFAULT_WEIGHT_ENTRIES,
  DEFAULT_WORKOUT_DIVISIONS,
  DEFAULT_WORKOUT_HISTORY,
  DEFAULT_WORKOUT_REQUESTS,
} from '../data/defaultData.ts';

const KEYS = {
  authSession: 'egym_v2_auth_session',
  profile: 'egym_v2_profile',
  divisions: 'egym_v2_divisions',
  history: 'egym_v2_history',
  weightEntries: 'egym_v2_weight_entries',
  bioimpedance: 'egym_v3_bioimpedance',
  evolutionPhotos: 'egym_v6_evolution_photos',
  curiosities: 'egym_v2_curiosities',
  notifications: 'egym_v2_trainer_notifications',
  workoutRequests: 'egym_v2_workout_requests',
  leads: 'egym_v2_leads',
  roteiros: 'egym_v2_roteiros',
  customExercises: 'egym_v5_custom_exercises',
  syncQueue: 'egym_v2_sync_queue',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || parsed === undefined) {
      return fallback;
    }
    return parsed;
  } catch {
    // Limpa automaticamente chaves corrompidas para evitar loop de carregamento
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const localStore = {
  loadAuthSession: (): AuthSession | null =>
    readJson<AuthSession | null>(KEYS.authSession, null),
  saveAuthSession: (session: AuthSession | null) => {
    if (typeof window === 'undefined') return;
    if (!session) {
      window.localStorage.removeItem(KEYS.authSession);
    } else {
      writeJson(KEYS.authSession, session);
    }
  },

  loadProfile: (): UserProfile => ({
    ...DEFAULT_USER_PROFILE,
    ...readJson<Partial<UserProfile>>(KEYS.profile, DEFAULT_USER_PROFILE),
  }),
  saveProfile: (profile: UserProfile) => writeJson(KEYS.profile, profile),

  loadDivisions: (): WorkoutDivision[] =>
    readJson(KEYS.divisions, DEFAULT_WORKOUT_DIVISIONS),
  saveDivisions: (divisions: WorkoutDivision[]) =>
    writeJson(KEYS.divisions, divisions),

  loadHistory: (): WorkoutHistoryEntry[] =>
    readJson(KEYS.history, DEFAULT_WORKOUT_HISTORY),
  saveHistory: (entries: WorkoutHistoryEntry[]) =>
    writeJson(KEYS.history, entries.slice(0, 120)),

  loadWeightEntries: (): BodyWeightEntry[] =>
    readJson(KEYS.weightEntries, DEFAULT_WEIGHT_ENTRIES),
  saveWeightEntries: (entries: BodyWeightEntry[]) =>
    writeJson(KEYS.weightEntries, entries.slice(-90)),

  loadBioimpedance: (): BioimpedanceAssessment[] =>
    readJson(KEYS.bioimpedance, DEFAULT_BIOIMPEDANCE_ASSESSMENTS),
  saveBioimpedance: (items: BioimpedanceAssessment[]) =>
    writeJson(KEYS.bioimpedance, items.slice(0, 60)),

  loadEvolutionPhotos: (): EvolutionPhotoEntry[] =>
    readJson<EvolutionPhotoEntry[]>(KEYS.evolutionPhotos, []),
  saveEvolutionPhotos: (items: EvolutionPhotoEntry[]) =>
    writeJson(KEYS.evolutionPhotos, items.slice(0, 60)),

  loadCuriosities: (): TrainingCuriosity[] =>
    readJson(KEYS.curiosities, DEFAULT_CURIOSITIES),
  saveCuriosities: (items: TrainingCuriosity[]) =>
    writeJson(KEYS.curiosities, items.slice(0, 40)),

  loadNotifications: (): TrainerNotification[] =>
    readJson(KEYS.notifications, DEFAULT_TRAINER_NOTIFICATIONS),
  saveNotifications: (items: TrainerNotification[]) =>
    writeJson(KEYS.notifications, items.slice(0, 60)),

  loadWorkoutRequests: (): WorkoutRequestPayload[] =>
    readJson(KEYS.workoutRequests, DEFAULT_WORKOUT_REQUESTS),
  saveWorkoutRequests: (items: WorkoutRequestPayload[]) =>
    writeJson(KEYS.workoutRequests, items.slice(0, 50)),

  loadLeads: (): ConsultationLead[] => readJson(KEYS.leads, DEFAULT_LEADS),
  saveLeads: (items: ConsultationLead[]) =>
    writeJson(KEYS.leads, items.slice(0, 60)),

  loadRoteiros: (): SavedRoteiro[] => readJson(KEYS.roteiros, DEFAULT_ROTEIROS),
  saveRoteiros: (items: SavedRoteiro[]) =>
    writeJson(KEYS.roteiros, items.slice(0, 60)),

  loadCustomExercises: (): ExerciseLibraryItem[] =>
    readJson<ExerciseLibraryItem[]>(KEYS.customExercises, []),
  saveCustomExercises: (items: ExerciseLibraryItem[]) =>
    writeJson(KEYS.customExercises, items.slice(0, 500)),

  loadSyncQueue: (): SyncQueueItem[] => readJson(KEYS.syncQueue, []),
  saveSyncQueue: (items: SyncQueueItem[]) => writeJson(KEYS.syncQueue, items),

  enqueueSync: (
    endpoint: SyncQueueItem['endpoint'],
    payload: Record<string, unknown>
  ): SyncQueueItem[] => {
    const current = readJson<SyncQueueItem[]>(KEYS.syncQueue, []);
    const next: SyncQueueItem[] = [
      ...current,
      {
        id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        endpoint,
        payload,
        createdAt: new Date().toISOString(),
      },
    ];
    writeJson(KEYS.syncQueue, next);
    return next;
  },

  clearUserScopedData: (): void => {
    if (typeof window === 'undefined') return;
    const keysToClear = [
      KEYS.authSession,
      KEYS.profile,
      KEYS.divisions,
      KEYS.history,
      KEYS.weightEntries,
      KEYS.bioimpedance,
      KEYS.evolutionPhotos,
      KEYS.notifications,
      KEYS.workoutRequests,
      KEYS.leads,
      KEYS.roteiros,
      KEYS.syncQueue,
    ];
    for (const key of keysToClear) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignore storage errors
      }
    }
  },

  /**
   * Limpeza completa e segura do estado local (chaves EJYM/EGYM, cache de sessão Supabase e sessionStorage).
   * Usado para destravar sessões incompletas/corrompidas e reiniciar o fluxo de cadastro do zero.
   */
  resetAllLocalState: (): void => {
    if (typeof window === 'undefined') return;
    try {
      const localKeys: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k) localKeys.push(k);
      }
      for (const k of localKeys) {
        if (
          k.startsWith('egym_') ||
          k.startsWith('ejym_') ||
          k.startsWith('sb-') ||
          k.includes('supabase')
        ) {
          window.localStorage.removeItem(k);
        }
      }
    } catch {
      // Ignore localStorage access errors
    }
    try {
      const sessionKeys: string[] = [];
      for (let i = 0; i < window.sessionStorage.length; i += 1) {
        const k = window.sessionStorage.key(i);
        if (k) sessionKeys.push(k);
      }
      for (const k of sessionKeys) {
        if (k.startsWith('egym_') || k.startsWith('ejym_') || k.startsWith('sb-')) {
          window.sessionStorage.removeItem(k);
        }
      }
    } catch {
      // Ignore sessionStorage access errors
    }
  },
};
