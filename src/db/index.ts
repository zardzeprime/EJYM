import postgres, { type Sql } from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema.ts';

let cachedClient: Sql | null = null;
let cachedDb: PostgresJsDatabase<typeof schema> | null = null;
let schemaInitialized = false;
let lastHealthCheck: { ok: boolean; checkedAt: number; error?: string } | null = null;

function getCleanDatabaseUrl(): string | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (url.includes('[YOUR-DATABASE-PASSWORD]') || url.includes('[SUA-SENHA]')) {
    return null;
  }
  return url;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getCleanDatabaseUrl());
}

/**
 * Cliente PostgreSQL otimizado para o Supabase Shared Pooler (porta 6543 / Transaction Mode).
 */
export function getSqlClient(): Sql | null {
  const url = getCleanDatabaseUrl();
  if (!url) return null;

  if (!cachedClient) {
    cachedClient = postgres(url, {
      prepare: false,
      ssl: 'require',
      max: 10,
      idle_timeout: 20,
      connect_timeout: 8,
    });
  }
  return cachedClient;
}

export function getDb(): PostgresJsDatabase<typeof schema> | null {
  const client = getSqlClient();
  if (!client) return null;

  if (!cachedDb) {
    cachedDb = drizzle(client, { schema });
  }
  return cachedDb;
}

/**
 * Testa conectividade real com o Supabase (com cache curto de 15s para evitar latência).
 */
export async function checkDatabaseConnection(): Promise<{
  connected: boolean;
  error?: string;
}> {
  const sql = getSqlClient();
  if (!sql) {
    return { connected: false, error: 'DATABASE_URL não configurada' };
  }

  const now = Date.now();
  if (lastHealthCheck && now - lastHealthCheck.checkedAt < 15_000) {
    return { connected: lastHealthCheck.ok, error: lastHealthCheck.error };
  }

  try {
    await sql`SELECT 1`;
    lastHealthCheck = { ok: true, checkedAt: now };
    return { connected: true };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    lastHealthCheck = { ok: false, checkedAt: now, error: msg };
    return { connected: false, error: msg };
  }
}

/**
 * Garante de forma idempotente as 5 tabelas oficiais no Supabase:
 * alunos, fichas_treino, logs_treino, leads, roteiros_salvos.
 */
export async function ensureDatabaseSchema(): Promise<boolean> {
  if (schemaInitialized) return true;
  const sql = getSqlClient();
  if (!sql) return false;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS public.alunos (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL UNIQUE,
        nome TEXT NOT NULL DEFAULT 'Atleta EGYM',
        role TEXT NOT NULL DEFAULT 'ALUNO',
        objetivo TEXT NOT NULL DEFAULT 'Hipertrofia & Recomposição Corporal',
        altura_cm DOUBLE PRECISION NOT NULL DEFAULT 176,
        peso_atual_kg DOUBLE PRECISION NOT NULL DEFAULT 78.4,
        peso_meta_kg DOUBLE PRECISION NOT NULL DEFAULT 75.5,
        meta_semanal_dias INTEGER NOT NULL DEFAULT 5,
        plano_ativo TEXT NOT NULL DEFAULT 'Consultoria Performance & Periodização',
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.fichas_treino (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-client-local',
        codigo TEXT NOT NULL,
        titulo TEXT NOT NULL,
        foco TEXT NOT NULL DEFAULT 'Hipertrofia',
        duracao_min INTEGER NOT NULL DEFAULT 55,
        prescrito_por TEXT NOT NULL DEFAULT 'Esdras Oliveira · EJ Consultoria',
        exercicios_json TEXT NOT NULL DEFAULT '[]',
        ativa BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.logs_treino (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-client-local',
        ficha_codigo TEXT NOT NULL,
        ficha_titulo TEXT NOT NULL,
        data_iso TEXT NOT NULL,
        duracao_min INTEGER NOT NULL DEFAULT 55,
        series_concluidas INTEGER NOT NULL DEFAULT 0,
        total_series INTEGER NOT NULL DEFAULT 0,
        volume_total_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
        observacoes TEXT NOT NULL DEFAULT '',
        exercicios_snapshot_json TEXT NOT NULL DEFAULT '[]',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.leads (
        id SERIAL PRIMARY KEY,
        nome TEXT NOT NULL DEFAULT 'Visitante',
        whatsapp TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        categoria TEXT NOT NULL DEFAULT 'geral',
        origem TEXT NOT NULL DEFAULT 'site_ejc',
        mensagem TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'novo',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.roteiros_salvos (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-client-local',
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL DEFAULT 'treino',
        conteudo TEXT NOT NULL,
        origem TEXT NOT NULL DEFAULT 'hub_ia',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    schemaInitialized = true;
    return true;
  } catch (error) {
    console.error('[Supabase] Schema ensure failed:', error);
    return false;
  }
}
