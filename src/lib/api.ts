import { Capacitor } from '@capacitor/core';
import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  ConsultancyStatus,
  ConsultationLead,
  DiagnosticOnboarding,
  EvolutionPhotoEntry,
  ExerciseLibraryItem,
  SavedRoteiro,
  StudentSummary,
  SyncQueueItem,
  TrainerNotification,
  TrainingCuriosity,
  UserRole,
  WorkoutDivision,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
} from '../types/app.ts';
import { localStore } from './storage.ts';
import { getSupabaseAccessToken } from './supabaseClient.ts';

/**
 * Resolve a URL base da API sem depender de localhost fixo no build Android (APK/AAB).
 * Prioriza VITE_API_URL ou VITE_API_BASE_URL (HTTPS em produção/redes móveis 4G/5G).
 */
function resolveApiBase(): string {
  const configured = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    ''
  ).trim();
  if (configured) return configured.replace(/\/+$/, '');
  return '';
}

function isApiAvailableInCurrentRuntime(): boolean {
  if (resolveApiBase()) return true;
  // No WebView nativo do Android sem VITE_API_URL configurado, opera direto em modo offline-first + Supabase Auth HTTPS
  try {
    if (Capacitor.isNativePlatform()) return false;
  } catch {
    // Web fallback
  }
  return true;
}

function buildUrl(path: string): string {
  return `${resolveApiBase()}${path}`;
}

async function buildAuthHeaders(includeJson = false): Promise<Record<string, string>> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = await getSupabaseAccessToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export interface HealthStatus {
  online: boolean;
  database: 'supabase-connected' | 'local-fallback' | 'offline';
  gemini: boolean;
  auth?: 'supabase-jwks' | 'unconfigured';
}

export interface ServerAlunoProfile {
  clientKey: string;
  nome: string;
  email: string;
  whatsapp: string;
  photoUrl?: string | null;
  role: UserRole;
  statusConsultoria?: ConsultancyStatus;
  objetivo: string;
  sexo: 'masculino' | 'feminino';
  idade: number;
  alturaCm: number;
  pesoAtualKg: number;
  pesoMetaKg: number;
  nivelAtividade: string;
  metaSemanalDias: number;
  planoAtivo: string;
  diagnosticoConcluido?: boolean;
  diagnosticoOnboarding?: DiagnosticOnboarding | null;
  metaProteinaMinG?: number | null;
  metaProteinaMaxG?: number | null;
  metaCreatinaG?: number | null;
  metaAguaMl?: number | null;
  metaCalorias?: number | null;
}

export async function checkBackendHealth(): Promise<HealthStatus> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { online: false, database: 'offline', gemini: false };
  }
  if (!isApiAvailableInCurrentRuntime()) {
    return { online: true, database: 'local-fallback', gemini: false, auth: 'supabase-jwks' };
  }
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch(buildUrl('/api/health'), { signal: controller.signal });
    window.clearTimeout(timer);
    if (!res.ok) return { online: false, database: 'offline', gemini: false };
    const data = (await res.json()) as {
      database?: 'supabase-connected' | 'local-fallback';
      gemini?: boolean;
      auth?: 'supabase-jwks' | 'unconfigured';
    };
    return {
      online: true,
      database: data.database ?? 'local-fallback',
      gemini: Boolean(data.gemini),
      auth: data.auth,
    };
  } catch {
    return { online: false, database: 'offline', gemini: false };
  }
}

export async function fetchMyProfileFromServer(): Promise<{
  aluno: ServerAlunoProfile | null;
  role?: UserRole;
  unauthorized?: boolean;
} | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  if (!isApiAvailableInCurrentRuntime()) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(buildUrl('/api/alunos/me'), {
      headers,
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.status === 401 || res.status === 403) {
      return { aluno: null, unauthorized: true };
    }
    if (!res.ok) return null;
    const data = (await res.json()) as {
      aluno?: ServerAlunoProfile | null;
      role?: UserRole;
    };
    return {
      aluno: data.aluno ?? null,
      role: data.role ?? data.aluno?.role,
    };
  } catch {
    return null;
  }
}

export async function syncOrQueue(
  endpoint: SyncQueueItem['endpoint'],
  payload: Record<string, unknown>
): Promise<{ synced: boolean; pendingCount: number; unauthorized?: boolean }> {
  if (
    (typeof navigator !== 'undefined' && !navigator.onLine) ||
    !isApiAvailableInCurrentRuntime()
  ) {
    const queue = localStore.enqueueSync(endpoint, payload);
    return { synced: false, pendingCount: queue.length };
  }

  try {
    const headers = await buildAuthHeaders(true);
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(buildUrl(endpoint), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (res.status === 401 || res.status === 403) {
      return {
        synced: false,
        pendingCount: localStore.loadSyncQueue().length,
        unauthorized: true,
      };
    }
    if (res.ok) {
      const data = (await res.json()) as { synced?: boolean };
      return {
        synced: Boolean(data.synced),
        pendingCount: localStore.loadSyncQueue().length,
      };
    }
  } catch {
    // Offline fallback
  }

  const queue = localStore.enqueueSync(endpoint, payload);
  return { synced: false, pendingCount: queue.length };
}

export async function flushSyncQueue(): Promise<{
  flushed: number;
  remaining: number;
}> {
  const queue = localStore.loadSyncQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { flushed: 0, remaining: queue.length };
  }

  const headers = await buildAuthHeaders(true);
  if (!headers.Authorization) {
    return { flushed: 0, remaining: queue.length };
  }

  const stillPending: SyncQueueItem[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const res = await fetch(buildUrl(item.endpoint), {
        method: 'POST',
        headers,
        body: JSON.stringify(item.payload),
      });
      if (res.status === 401 || res.status === 403) {
        // Não descarta em 401 transitório, apenas para de tentar até renovar token
        stillPending.push(item);
        continue;
      }
      if (res.ok) {
        const data = (await res.json()) as { synced?: boolean };
        if (data.synced) {
          flushed += 1;
          continue;
        }
      }
      stillPending.push(item);
    } catch {
      stillPending.push(item);
    }
  }

  localStore.saveSyncQueue(stillPending);
  return { flushed, remaining: stillPending.length };
}

export async function fetchCuriositiesFromServer(): Promise<{
  curiosidades: TrainingCuriosity[];
  autoGenerated: boolean;
} | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const res = await fetch(buildUrl('/api/curiosidades'));
    if (!res.ok) return null;
    const data = (await res.json()) as {
      curiosidades?: TrainingCuriosity[];
      autoGenerated?: boolean;
    };
    if (!Array.isArray(data.curiosidades)) return null;
    return {
      curiosidades: data.curiosidades,
      autoGenerated: Boolean(data.autoGenerated),
    };
  } catch {
    return null;
  }
}

export async function forceGenerateCuriosities(): Promise<TrainingCuriosity[] | null> {
  try {
    const headers = await buildAuthHeaders(true);
    const res = await fetch(buildUrl('/api/curiosidades/generate'), {
      method: 'POST',
      headers,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { curiosidades?: TrainingCuriosity[] };
    return Array.isArray(data.curiosidades) ? data.curiosidades : null;
  } catch {
    return null;
  }
}

export async function publishManualCuriosity(input: {
  titulo: string;
  categoria: string;
  resumo: string;
  conteudoCompleto: string;
  fonteCientifica: string;
}): Promise<TrainingCuriosity | null> {
  try {
    const headers = await buildAuthHeaders(true);
    const res = await fetch(buildUrl('/api/curiosidades'), {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { curiosidade?: TrainingCuriosity };
    return data.curiosidade ?? null;
  } catch {
    return null;
  }
}

export async function fetchLeadsFromServer(): Promise<ConsultationLead[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/leads'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      leads?: Array<Omit<ConsultationLead, 'synced'>>;
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.leads)) return null;
    return data.leads.map((item) => ({ ...item, synced: true }));
  } catch {
    return null;
  }
}

export async function fetchRoteirosFromServer(): Promise<SavedRoteiro[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/roteiros'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      roteiros?: Array<Omit<SavedRoteiro, 'synced'>>;
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.roteiros)) return null;
    return data.roteiros.map((item) => ({ ...item, synced: true }));
  } catch {
    return null;
  }
}

export async function fetchTrainerNotifications(): Promise<TrainerNotification[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/notificacoes'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      notificacoes?: TrainerNotification[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.notificacoes)) return null;
    return data.notificacoes;
  } catch {
    return null;
  }
}

export async function markTrainerNotificationReadOnServer(id: string): Promise<boolean> {
  if (!/^\d+$/.test(id)) return false;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return false;
    const res = await fetch(buildUrl(`/api/notificacoes/${id}/read`), {
      method: 'POST',
      headers,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return false;
  }
}

export async function fetchWorkoutRequests(): Promise<WorkoutRequestPayload[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/solicitacoes'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      solicitacoes?: Array<Omit<WorkoutRequestPayload, 'synced'>>;
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.solicitacoes)) return null;
    return data.solicitacoes.map((s) => ({ ...s, synced: true }));
  } catch {
    return null;
  }
}

export async function fetchWeightEntriesFromServer(): Promise<BodyWeightEntry[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/peso'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      registros?: BodyWeightEntry[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.registros)) return null;
    return data.registros;
  } catch {
    return null;
  }
}

export async function fetchBioimpedanceFromServer(
  clientKey?: string
): Promise<BioimpedanceAssessment[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const q = clientKey ? `?clientKey=${encodeURIComponent(clientKey)}` : '';
    const res = await fetch(buildUrl(`/api/bioimpedancia${q}`), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      avaliacoes?: BioimpedanceAssessment[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.avaliacoes)) return null;
    return data.avaliacoes;
  } catch {
    return null;
  }
}

export async function fetchStudentsListForTrainer(): Promise<StudentSummary[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/alunos'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      alunos?: StudentSummary[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.alunos)) return null;
    return data.alunos;
  } catch {
    return null;
  }
}

export async function fetchHistoryFromServer(): Promise<WorkoutHistoryEntry[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/historico'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      historico?: WorkoutHistoryEntry[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.historico)) return null;
    return data.historico;
  } catch {
    return null;
  }
}

export async function fetchDivisionsFromServer(): Promise<WorkoutDivision[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  if (!isApiAvailableInCurrentRuntime()) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const res = await fetch(buildUrl('/api/fichas'), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      fichas?: WorkoutDivision[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.fichas)) return null;
    return data.fichas.filter(
      (f) => f && typeof f.id === 'string' && Array.isArray(f.exercises) && f.exercises.length > 0
    );
  } catch {
    return null;
  }
}

export async function fetchExerciseLibraryFromServer(): Promise<ExerciseLibraryItem[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  if (!isApiAvailableInCurrentRuntime()) return null;
  try {
    const res = await fetch(buildUrl('/api/biblioteca'));
    if (!res.ok) return null;
    const data = (await res.json()) as { exercises?: ExerciseLibraryItem[] };
    return Array.isArray(data.exercises) ? data.exercises : null;
  } catch {
    return null;
  }
}

export async function createLibraryExerciseOnServer(input: {
  nomePt: string;
  grupoMuscular: string;
  musculoPrimario: string;
  musculosSecundarios: string[];
  equipamento: string;
  gifUrl: string;
  explicacaoPratica: string;
  biomecanicaTecnica: string;
  instrucoesExecucao?: string[];
  dicasPostura?: string[];
  errosComuns?: string[];
}): Promise<{ synced: boolean; exercise: ExerciseLibraryItem | null }> {
  if (!isApiAvailableInCurrentRuntime()) {
    return { synced: false, exercise: null };
  }
  try {
    const headers = await buildAuthHeaders(true);
    const res = await fetch(buildUrl('/api/biblioteca'), {
      method: 'POST',
      headers,
      body: JSON.stringify(input),
    });
    if (!res.ok) return { synced: false, exercise: null };
    const data = (await res.json()) as {
      synced?: boolean;
      exercise?: ExerciseLibraryItem;
    };
    return { synced: Boolean(data.synced), exercise: data.exercise ?? null };
  } catch {
    return { synced: false, exercise: null };
  }
}


export async function fetchEvolutionPhotosFromServer(
  clientKey?: string
): Promise<EvolutionPhotoEntry[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  if (!isApiAvailableInCurrentRuntime()) return null;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return null;
    const q = clientKey ? `?clientKey=${encodeURIComponent(clientKey)}` : '';
    const res = await fetch(buildUrl(`/api/fotos-evolucao${q}`), { headers });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      fotos?: EvolutionPhotoEntry[];
      synced?: boolean;
    };
    if (!data.synced || !Array.isArray(data.fotos)) return null;
    return data.fotos;
  } catch {
    return null;
  }
}

export async function deleteEvolutionPhotoOnServer(id: string): Promise<boolean> {
  if (!/^\d+$/.test(id) || !isApiAvailableInCurrentRuntime()) return false;
  try {
    const headers = await buildAuthHeaders(false);
    if (!headers.Authorization) return false;
    const res = await fetch(buildUrl(`/api/fotos-evolucao/${id}`), {
      method: 'DELETE',
      headers,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { ok?: boolean };
    return Boolean(data.ok);
  } catch {
    return false;
  }
}
