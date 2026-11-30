import postgres, { type Sql } from 'postgres';
import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from './schema.ts';
import { EXERCISE_LIBRARY } from '../data/exerciseLibrary.ts';

let cachedClient: Sql | null = null;
let cachedDb: PostgresJsDatabase<typeof schema> | null = null;
let schemaInitialized = false;
let lastSchemaFailureAt = 0;
let lastHealthCheck: { ok: boolean; checkedAt: number; error?: string } | null = null;

const DB_FAILURE_COOLDOWN_MS = 30_000;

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
 * Garante de forma idempotente todas as tabelas V2 no Supabase PostgreSQL
 * e popula automaticamente `biblioteca_exercicios` se estiver vazia.
 */
export async function ensureDatabaseSchema(): Promise<boolean> {
  if (schemaInitialized) return true;
  if (lastSchemaFailureAt > 0 && Date.now() - lastSchemaFailureAt < DB_FAILURE_COOLDOWN_MS) {
    return false;
  }
  const sql = getSqlClient();
  if (!sql) return false;

  try {
    await sql`
      CREATE TABLE IF NOT EXISTS public.alunos (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL UNIQUE,
        nome TEXT NOT NULL DEFAULT 'Atleta EJYM',
        email TEXT NOT NULL DEFAULT '',
        whatsapp TEXT NOT NULL DEFAULT '',
        password_hash TEXT NOT NULL DEFAULT '',
        auth_provider TEXT NOT NULL DEFAULT 'phone',
        role TEXT NOT NULL DEFAULT 'ALUNO',
        objetivo TEXT NOT NULL DEFAULT 'Hipertrofia & Recomposição Corporal',
        sexo TEXT NOT NULL DEFAULT 'masculino',
        idade INTEGER NOT NULL DEFAULT 26,
        altura_cm DOUBLE PRECISION NOT NULL DEFAULT 176,
        peso_atual_kg DOUBLE PRECISION NOT NULL DEFAULT 78.4,
        peso_meta_kg DOUBLE PRECISION NOT NULL DEFAULT 75.5,
        nivel_atividade TEXT NOT NULL DEFAULT 'moderado',
        meta_semanal_dias INTEGER NOT NULL DEFAULT 5,
        plano_ativo TEXT NOT NULL DEFAULT 'Consultoria de Treino & Periodização EJ',
        meta_proteina_min_g INTEGER DEFAULT 140,
        meta_proteina_max_g INTEGER DEFAULT 172,
        meta_creatina_g DOUBLE PRECISION DEFAULT 5.5,
        meta_agua_ml INTEGER DEFAULT 3500,
        meta_calorias INTEGER DEFAULT 2650,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.biblioteca_exercicios (
        id TEXT PRIMARY KEY,
        nome_pt TEXT NOT NULL,
        grupo_muscular TEXT NOT NULL,
        musculo_primario TEXT NOT NULL,
        musculos_secundarios TEXT NOT NULL DEFAULT '[]',
        equipamento TEXT NOT NULL DEFAULT 'Livre',
        gif_url TEXT NOT NULL,
        explicacao_pratica TEXT NOT NULL DEFAULT '',
        biomecanica_tecnica TEXT NOT NULL DEFAULT '',
        instrucoes_execucao TEXT NOT NULL DEFAULT '[]',
        dicas_postura TEXT NOT NULL DEFAULT '[]',
        erros_comuns TEXT NOT NULL DEFAULT '[]',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.fichas_treino (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        codigo TEXT NOT NULL,
        titulo TEXT NOT NULL,
        foco TEXT NOT NULL DEFAULT 'Hipertrofia',
        duracao_min INTEGER NOT NULL DEFAULT 55,
        prescrito_por TEXT NOT NULL DEFAULT 'Esdras Oliveira · EJ Consultoria',
        origem TEXT NOT NULL DEFAULT 'ej_consultoria',
        exercicios_json TEXT NOT NULL DEFAULT '[]',
        ativa BOOLEAN NOT NULL DEFAULT TRUE,
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.historico_treinos (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        ficha_codigo TEXT NOT NULL,
        ficha_titulo TEXT NOT NULL,
        data_iso TEXT NOT NULL,
        duracao_segundos INTEGER NOT NULL DEFAULT 3300,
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
      CREATE TABLE IF NOT EXISTS public.solicitacoes_treino (
        id SERIAL PRIMARY KEY,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        aluno_nome TEXT NOT NULL,
        whatsapp TEXT NOT NULL DEFAULT '',
        objetivo TEXT NOT NULL,
        nivel TEXT NOT NULL DEFAULT 'Intermediário',
        dias_semana INTEGER NOT NULL DEFAULT 4,
        local_treino TEXT NOT NULL DEFAULT 'Academia completa',
        lesoes TEXT NOT NULL DEFAULT '',
        observacoes TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'Pendente',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.notificacoes_treinador (
        id SERIAL PRIMARY KEY,
        aluno_nome TEXT NOT NULL,
        aluno_whatsapp TEXT NOT NULL DEFAULT '',
        ficha_codigo TEXT NOT NULL DEFAULT 'A',
        ficha_titulo TEXT NOT NULL,
        duracao_min INTEGER NOT NULL DEFAULT 50,
        volume_total_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
        resumo_cargas TEXT NOT NULL DEFAULT '',
        mensagem TEXT NOT NULL,
        lida BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.curiosidades_treino (
        id SERIAL PRIMARY KEY,
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL DEFAULT 'Hipertrofia',
        resumo TEXT NOT NULL,
        conteudo_completo TEXT NOT NULL,
        fonte_cientifica TEXT NOT NULL DEFAULT 'Fisiologia do Exercício · EJ Consultoria',
        gerado_por TEXT NOT NULL DEFAULT 'gemini',
        criado_em TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.leads (
        id SERIAL PRIMARY KEY,
        nome TEXT NOT NULL DEFAULT 'Visitante',
        whatsapp TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        categoria TEXT NOT NULL DEFAULT 'consultoria_treino',
        origem TEXT NOT NULL DEFAULT 'site_ejc',
        mensagem TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'novo',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.roteiros_salvos (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        titulo TEXT NOT NULL,
        categoria TEXT NOT NULL DEFAULT 'Periodização',
        conteudo TEXT NOT NULL,
        origem TEXT NOT NULL DEFAULT 'site_ejc',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.registros_peso (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        data_iso TEXT NOT NULL,
        peso_kg DOUBLE PRECISION NOT NULL,
        observacao TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.avaliacoes_bioimpedancia (
        id SERIAL PRIMARY KEY,
        user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        aluno_nome TEXT NOT NULL DEFAULT 'Atleta EJYM',
        data_iso TEXT NOT NULL,
        peso_kg DOUBLE PRECISION NOT NULL,
        percentual_gordura DOUBLE PRECISION NOT NULL,
        massa_gorda_kg DOUBLE PRECISION NOT NULL,
        massa_magra_kg DOUBLE PRECISION NOT NULL,
        massa_muscular_kg DOUBLE PRECISION NOT NULL,
        agua_corporal_pct DOUBLE PRECISION NOT NULL,
        gordura_visceral DOUBLE PRECISION NOT NULL DEFAULT 0,
        tmb_kcal INTEGER NOT NULL DEFAULT 0,
        observacoes_treinador TEXT NOT NULL DEFAULT '',
        registrado_por TEXT NOT NULL DEFAULT 'aluno',
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS public.fotos_evolucao (
        id SERIAL PRIMARY KEY,
        aluno_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
        client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
        foto_url TEXT NOT NULL,
        angulo TEXT NOT NULL DEFAULT 'Frente',
        peso_kg DOUBLE PRECISION NOT NULL,
        observacao TEXT NOT NULL DEFAULT '',
        data_registro TEXT NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      );
    `;

    await sql`CREATE INDEX IF NOT EXISTS idx_registros_peso_user_date ON public.registros_peso (user_id, data_iso DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_bioimpedancia_user_date ON public.avaliacoes_bioimpedancia (user_id, data_iso DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_fotos_evolucao_aluno_data ON public.fotos_evolucao (aluno_id, data_registro DESC)`;

    // Garante colunas V3.1 em bases já existentes (migração idempotente)
    await sql`ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`;
    await sql`ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS photo_url TEXT NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS status_consultoria TEXT NOT NULL DEFAULT 'plano_livre'`;
    await sql`ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS diagnostico_concluido BOOLEAN NOT NULL DEFAULT FALSE`;
    await sql`ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS diagnostico_onboarding JSONB`;
    await sql`ALTER TABLE public.biblioteca_exercicios ADD COLUMN IF NOT EXISTS explicacao_pratica TEXT NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE public.biblioteca_exercicios ADD COLUMN IF NOT EXISTS biomecanica_tecnica TEXT NOT NULL DEFAULT ''`;
    await sql`ALTER TABLE public.fichas_treino ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`;
    await sql`ALTER TABLE public.fichas_treino ADD COLUMN IF NOT EXISTS categoria TEXT NOT NULL DEFAULT 'Personalizado'`;
    await sql`ALTER TABLE public.historico_treinos ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`;
    await sql`ALTER TABLE public.solicitacoes_treino ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`;
    await sql`ALTER TABLE public.notificacoes_treinador ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL`;
    await sql`ALTER TABLE public.roteiros_salvos ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE`;

    await sql`CREATE UNIQUE INDEX IF NOT EXISTS idx_alunos_user_id ON public.alunos (user_id) WHERE user_id IS NOT NULL`;
    await sql`CREATE INDEX IF NOT EXISTS idx_fichas_treino_user_id ON public.fichas_treino (user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_historico_treinos_user_id ON public.historico_treinos (user_id, created_at DESC)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_solicitacoes_treino_user_id ON public.solicitacoes_treino (user_id)`;
    await sql`CREATE INDEX IF NOT EXISTS idx_roteiros_salvos_user_id ON public.roteiros_salvos (user_id)`;

    // Popula ou atualiza biblioteca_exercicios com máquinas modernas, explicacao_pratica e biomecanica_tecnica
    const statsRows = await sql`
      SELECT
        count(*)::int AS total,
        count(*) FILTER (WHERE explicacao_pratica = '' OR biomecanica_tecnica = '')::int AS missing_bio
      FROM public.biblioteca_exercicios
    `;
    const totalInDb = statsRows[0]?.total ?? 0;
    const missingBio = statsRows[0]?.missing_bio ?? 0;

    if (totalInDb < EXERCISE_LIBRARY.length || missingBio > 0) {
      for (const ex of EXERCISE_LIBRARY) {
        await sql`
          INSERT INTO public.biblioteca_exercicios (
            id, nome_pt, grupo_muscular, musculo_primario, musculos_secundarios,
            equipamento, gif_url, explicacao_pratica, biomecanica_tecnica,
            instrucoes_execucao, dicas_postura, erros_comuns
          ) VALUES (
            ${ex.id},
            ${ex.nomePt},
            ${ex.grupoMuscular},
            ${ex.musculoPrimario},
            ${JSON.stringify(ex.musculosSecundarios)},
            ${ex.equipamento},
            ${ex.gifUrl},
            ${ex.explicacaoPratica},
            ${ex.biomecanicaTecnica},
            ${JSON.stringify(ex.instrucoesExecucao)},
            ${JSON.stringify(ex.dicasPostura)},
            ${JSON.stringify(ex.errosComuns)}
          )
          ON CONFLICT (id) DO UPDATE SET
            nome_pt = EXCLUDED.nome_pt,
            grupo_muscular = EXCLUDED.grupo_muscular,
            musculo_primario = EXCLUDED.musculo_primario,
            musculos_secundarios = EXCLUDED.musculos_secundarios,
            equipamento = EXCLUDED.equipamento,
            gif_url = EXCLUDED.gif_url,
            explicacao_pratica = EXCLUDED.explicacao_pratica,
            biomecanica_tecnica = EXCLUDED.biomecanica_tecnica,
            instrucoes_execucao = EXCLUDED.instrucoes_execucao,
            dicas_postura = EXCLUDED.dicas_postura,
            erros_comuns = EXCLUDED.erros_comuns
        `;
      }
    }

    schemaInitialized = true;
    lastSchemaFailureAt = 0;
    return true;
  } catch (error) {
    const now = Date.now();
    const msg = error instanceof Error ? error.message : String(error);
    lastSchemaFailureAt = now;
    lastHealthCheck = { ok: false, checkedAt: now, error: msg };
    console.warn(`[Supabase] Offline-first fallback ativo (${msg}). Nova tentativa em 30s.`);
    return false;
  }
}
