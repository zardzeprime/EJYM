import type {
  AiChatMessage,
  BodyWeightEntry,
  ConsultationLead,
  SavedRoteiro,
  SyncQueueItem,
  UserProfile,
  WorkoutDivision,
  WorkoutSessionLog,
} from '../types/app.ts';
import {
  DEFAULT_AI_MESSAGES,
  DEFAULT_LEADS,
  DEFAULT_ROTEIROS,
  DEFAULT_USER_PROFILE,
  DEFAULT_WEIGHT_ENTRIES,
  DEFAULT_WORKOUT_DIVISIONS,
  DEFAULT_WORKOUT_LOGS,
} from '../data/defaultData.ts';

const KEYS = {
  profile: 'egym_profile_v1',
  divisions: 'egym_divisions_v1',
  workoutLogs: 'egym_workout_logs_v1',
  weightEntries: 'egym_weight_entries_v1',
  aiMessages: 'egym_ai_messages_v1',
  leads: 'egym_leads_v1',
  roteiros: 'egym_roteiros_v1',
  syncQueue: 'egym_sync_queue_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / private mode failures
  }
}

export const localStore = {
  loadProfile: (): UserProfile => readJson(KEYS.profile, DEFAULT_USER_PROFILE),
  saveProfile: (profile: UserProfile) => writeJson(KEYS.profile, profile),

  loadDivisions: (): WorkoutDivision[] =>
    readJson(KEYS.divisions, DEFAULT_WORKOUT_DIVISIONS),
  saveDivisions: (divisions: WorkoutDivision[]) =>
    writeJson(KEYS.divisions, divisions),

  loadWorkoutLogs: (): WorkoutSessionLog[] =>
    readJson(KEYS.workoutLogs, DEFAULT_WORKOUT_LOGS),
  saveWorkoutLogs: (logs: WorkoutSessionLog[]) =>
    writeJson(KEYS.workoutLogs, logs),

  loadWeightEntries: (): BodyWeightEntry[] =>
    readJson(KEYS.weightEntries, DEFAULT_WEIGHT_ENTRIES),
  saveWeightEntries: (entries: BodyWeightEntry[]) =>
    writeJson(KEYS.weightEntries, entries),

  loadAiMessages: (): AiChatMessage[] =>
    readJson(KEYS.aiMessages, DEFAULT_AI_MESSAGES),
  saveAiMessages: (messages: AiChatMessage[]) =>
    writeJson(KEYS.aiMessages, messages.slice(-40)),

  loadLeads: (): ConsultationLead[] => readJson(KEYS.leads, DEFAULT_LEADS),
  saveLeads: (leads: ConsultationLead[]) =>
    writeJson(KEYS.leads, leads.slice(0, 60)),

  loadRoteiros: (): SavedRoteiro[] => readJson(KEYS.roteiros, DEFAULT_ROTEIROS),
  saveRoteiros: (roteiros: SavedRoteiro[]) =>
    writeJson(KEYS.roteiros, roteiros.slice(0, 60)),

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
};
