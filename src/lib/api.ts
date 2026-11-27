import type {
  AiAssistantMode,
  ConsultationLead,
  SavedRoteiro,
  SyncQueueItem,
} from '../types/app.ts';
import { localStore } from './storage.ts';

function resolveApiBase(): string {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  return '';
}

function buildUrl(path: string): string {
  const base = resolveApiBase();
  return `${base}${path}`;
}

export interface HealthStatus {
  online: boolean;
  database: 'supabase-connected' | 'local-fallback' | 'offline';
  gemini: boolean;
}

export async function checkBackendHealth(): Promise<HealthStatus> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { online: false, database: 'offline', gemini: false };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3500);
    const res = await fetch(buildUrl('/api/health'), {
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      return { online: false, database: 'offline', gemini: false };
    }
    const data = (await res.json()) as {
      database?: 'supabase-connected' | 'local-fallback';
      gemini?: boolean;
    };
    return {
      online: true,
      database: data.database ?? 'local-fallback',
      gemini: Boolean(data.gemini),
    };
  } catch {
    return { online: false, database: 'offline', gemini: false };
  }
}

/**
 * Envia registro ao Neon PostgreSQL via API com fallback automático para fila offline (localStorage).
 */
export async function syncOrQueue(
  endpoint: SyncQueueItem['endpoint'],
  payload: Record<string, unknown>
): Promise<{ synced: boolean; pendingCount: number }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const queue = localStore.enqueueSync(endpoint, payload);
    return { synced: false, pendingCount: queue.length };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(buildUrl(endpoint), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const json = (await res.json()) as { synced?: boolean };
      if (json.synced) {
        return { synced: true, pendingCount: localStore.loadSyncQueue().length };
      }
      // Servidor alcançado mas sem DATABASE_URL ativa -> já salvo localmente
      return { synced: false, pendingCount: localStore.loadSyncQueue().length };
    }
  } catch {
    // Offline ou servidor indisponível -> coloca na fila de sincronização
  }

  const queue = localStore.enqueueSync(endpoint, payload);
  return { synced: false, pendingCount: queue.length };
}

/**
 * Tenta reenviar todas as pendências armazenadas localmente para o Neon PostgreSQL.
 */
export async function flushSyncQueue(): Promise<{
  flushed: number;
  remaining: number;
}> {
  const queue = localStore.loadSyncQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { flushed: 0, remaining: queue.length };
  }

  const stillPending: SyncQueueItem[] = [];
  let flushed = 0;

  for (const item of queue) {
    try {
      const res = await fetch(buildUrl(item.endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.payload),
      });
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

function buildLocalOfflineAiReply(
  mode: AiAssistantMode,
  prompt: string,
  workoutContext: string
): string {
  const lower = prompt.toLowerCase();

  if (mode === 'engenharia_ia' || mode === 'escopo') {
    return [
      '**Modo Offline Inteligente · EJ Consultoria (Engenharia IA & Web)**',
      '',
      '• **Arquitetura sugerida:** Frontend mobile-first em React/TypeScript + Capacitor Android, banco gerenciado Supabase PostgreSQL e camada de inteligência com API Gemini.',
      '• **Escopo inicial recomendado:** Autenticação leve, fluxo principal interativo com cache offline e painel de métricas.',
      '• **Próximo passo:** Assim que tiver conexão ou quiser acelerar, clique em **Enviar para WhatsApp** para receber a proposta detalhada com Esdras Oliveira.',
    ].join('\n');
  }

  if (lower.includes('substit') || lower.includes('trocar') || lower.includes('máquina')) {
    return [
      '**Sugestão Biomecânica Offline · EJ Consultoria**',
      '',
      '• **Regra de equivalência:** Substitua pelo mesmo plano de movimento e perfil de resistência (ex: Supino Inclinado Halteres ↔ Máquina Inclinada Convergente; Puxada Frontal ↔ Barra Fixa Assistida; Leg Press 45° ↔ Agachamento Hack).',
      '• **Ajuste de carga:** Comece com 85% da carga anterior na primeira série para calibrar a mecânica do novo aparelho.',
      workoutContext ? `• **Ficha ativa:** ${workoutContext}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    '**Assistente Offline · EJ Consultoria**',
    '',
    'Você está sem conexão com o servidor Gemini no momento, mas já deixo o direcionamento imediato:',
    '• **Técnica acima de ego:** Controle 2–3 segundos na excêntrica e mantenha 1–2 repetições na reserva nas séries preparatórias.',
    '• **Descanso preciso:** Use o cronômetro integrado (60s–90s) para manter a densidade do treino.',
    workoutContext ? `• **Sua ficha atual:** ${workoutContext}` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function sendAiChatMessage(params: {
  clientKey: string;
  clientName: string;
  mode: AiAssistantMode;
  prompt: string;
  workoutContext: string;
}): Promise<{ reply: string; provider: 'gemini' | 'offline-advisor' }> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      reply: buildLocalOfflineAiReply(
        params.mode,
        params.prompt,
        params.workoutContext
      ),
      provider: 'offline-advisor',
    };
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 16000);
    const res = await fetch(buildUrl('/api/ai/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as {
        reply?: string;
        provider?: 'gemini' | 'offline-advisor';
      };
      if (data.reply) {
        return {
          reply: data.reply,
          provider: data.provider ?? 'gemini',
        };
      }
    }
  } catch {
    // Fallback offline abaixo
  }

  return {
    reply: buildLocalOfflineAiReply(
      params.mode,
      params.prompt,
      params.workoutContext
    ),
    provider: 'offline-advisor',
  };
}

export async function fetchLeadsFromServer(): Promise<ConsultationLead[] | null> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(buildUrl('/api/leads'), { signal: controller.signal });
    window.clearTimeout(timer);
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
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(buildUrl('/api/roteiros'), { signal: controller.signal });
    window.clearTimeout(timer);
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
