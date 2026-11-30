-- ============================================================================
-- EJYM (by EJ Consultoria) V2 — Schema Completo Supabase PostgreSQL + Auth + RLS
-- Tabelas: alunos, biblioteca_exercicios, fichas_treino, historico_treinos,
--          solicitacoes_treino, notificacoes_treinador, curiosidades_treino,
--          leads, roteiros_salvos
-- ============================================================================

-- 1. Schema privado (NÃO exposto na Data API / PostgREST) para helpers internos
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 2. Tabelas do domínio
CREATE TABLE IF NOT EXISTS public.alunos (
  id SERIAL PRIMARY KEY,
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL DEFAULT 'Atleta EJYM',
  email TEXT NOT NULL DEFAULT '',
  whatsapp TEXT NOT NULL DEFAULT '',
  photo_url TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL DEFAULT '',
  auth_provider TEXT NOT NULL DEFAULT 'email',
  role TEXT NOT NULL DEFAULT 'ALUNO',
  status_consultoria TEXT NOT NULL DEFAULT 'plano_livre',
  objetivo TEXT NOT NULL DEFAULT 'Hipertrofia',
  sexo TEXT NOT NULL DEFAULT 'masculino',
  idade INTEGER NOT NULL DEFAULT 26,
  altura_cm DOUBLE PRECISION NOT NULL DEFAULT 176,
  peso_atual_kg DOUBLE PRECISION NOT NULL DEFAULT 78.4,
  peso_meta_kg DOUBLE PRECISION NOT NULL DEFAULT 75.5,
  nivel_atividade TEXT NOT NULL DEFAULT 'moderado',
  meta_semanal_dias INTEGER NOT NULL DEFAULT 5,
  plano_ativo TEXT NOT NULL DEFAULT 'Plano Livre',
  diagnostico_concluido BOOLEAN NOT NULL DEFAULT FALSE,
  diagnostico_onboarding JSONB,
  meta_proteina_min_g INTEGER DEFAULT 140,
  meta_proteina_max_g INTEGER DEFAULT 172,
  meta_creatina_g DOUBLE PRECISION DEFAULT 5.5,
  meta_agua_ml INTEGER DEFAULT 3500,
  meta_calorias INTEGER DEFAULT 2650,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.fichas_treino (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
  codigo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'Personalizado',
  foco TEXT NOT NULL DEFAULT 'Hipertrofia',
  duracao_min INTEGER NOT NULL DEFAULT 55,
  prescrito_por TEXT NOT NULL DEFAULT 'Esdras Oliveira · EJ Consultoria',
  origem TEXT NOT NULL DEFAULT 'ej_consultoria',
  exercicios_json TEXT NOT NULL DEFAULT '[]',
  ativa BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.historico_treinos (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.solicitacoes_treino (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.notificacoes_treinador (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  aluno_nome TEXT NOT NULL,
  aluno_whatsapp TEXT NOT NULL DEFAULT '',
  ficha_codigo TEXT NOT NULL DEFAULT 'A',
  ficha_titulo TEXT NOT NULL,
  duracao_min INTEGER NOT NULL DEFAULT 50,
  volume_total_kg DOUBLE PRECISION NOT NULL DEFAULT 0,
  resumo_cargas TEXT NOT NULL DEFAULT '',
  mensagem TEXT NOT NULL,
  lida BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.curiosidades_treino (
  id SERIAL PRIMARY KEY,
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'Hipertrofia',
  resumo TEXT NOT NULL,
  conteudo_completo TEXT NOT NULL,
  fonte_cientifica TEXT NOT NULL DEFAULT 'Fisiologia do Exercício · EJ Consultoria',
  gerado_por TEXT NOT NULL DEFAULT 'gemini',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL DEFAULT 'Visitante',
  whatsapp TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  categoria TEXT NOT NULL DEFAULT 'consultoria_treino',
  origem TEXT NOT NULL DEFAULT 'site_ejc',
  mensagem TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'novo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.roteiros_salvos (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'Periodização',
  conteudo TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT 'site_ejc',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.registros_peso (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
  data_iso TEXT NOT NULL,
  peso_kg DOUBLE PRECISION NOT NULL,
  observacao TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Migração idempotente de colunas V3.1 (user_id, biomecânica e diagnóstico de 6 perguntas)
ALTER TABLE public.alunos
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS photo_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status_consultoria TEXT NOT NULL DEFAULT 'plano_livre',
  ADD COLUMN IF NOT EXISTS diagnostico_concluido BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS diagnostico_onboarding JSONB;
ALTER TABLE public.biblioteca_exercicios
  ADD COLUMN IF NOT EXISTS explicacao_pratica TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS biomecanica_tecnica TEXT NOT NULL DEFAULT '';
ALTER TABLE public.fichas_treino
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.historico_treinos
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.solicitacoes_treino
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.notificacoes_treinador
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.roteiros_salvos
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'alunos_role_check'
      AND conrelid = 'public.alunos'::regclass
  ) THEN
    ALTER TABLE public.alunos
      ADD CONSTRAINT alunos_role_check CHECK (role IN ('ALUNO', 'PROFISSIONAL'));
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'alunos_status_consultoria_check'
      AND conrelid = 'public.alunos'::regclass
  ) THEN
    ALTER TABLE public.alunos
      ADD CONSTRAINT alunos_status_consultoria_check
      CHECK (status_consultoria IN ('ativo_ej', 'plano_livre'));
  END IF;
END $$;

-- 4. Índices de performance e chaves estrangeiras (incluindo colunas usadas em RLS)
CREATE UNIQUE INDEX IF NOT EXISTS idx_alunos_user_id
  ON public.alunos (user_id) WHERE user_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_biblioteca_grupo
  ON public.biblioteca_exercicios (grupo_muscular);

CREATE INDEX IF NOT EXISTS idx_fichas_treino_user_id
  ON public.fichas_treino (user_id);

CREATE INDEX IF NOT EXISTS idx_historico_treinos_client_date
  ON public.historico_treinos (client_key, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_historico_treinos_user_id
  ON public.historico_treinos (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_solicitacoes_treino_created
  ON public.solicitacoes_treino (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_solicitacoes_treino_user_id
  ON public.solicitacoes_treino (user_id);

CREATE INDEX IF NOT EXISTS idx_notificacoes_treinador_created
  ON public.notificacoes_treinador (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notificacoes_treinador_user_id
  ON public.notificacoes_treinador (user_id);

CREATE INDEX IF NOT EXISTS idx_curiosidades_treino_criado
  ON public.curiosidades_treino (criado_em DESC);

CREATE INDEX IF NOT EXISTS idx_roteiros_salvos_user_id
  ON public.roteiros_salvos (user_id);

-- 5. Funções de autorização e triggers no schema privado (não exposto na Data API)
-- Verifica se o usuário autenticado é PROFISSIONAL via app_metadata (nunca user_metadata!)
-- ou via tabela public.alunos.role.
CREATE OR REPLACE FUNCTION private.is_trainer()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    (SELECT auth.uid()) IS NOT NULL
    AND (
      COALESCE(UPPER((SELECT auth.jwt() -> 'app_metadata' ->> 'role')), '') = 'PROFISSIONAL'
      OR EXISTS (
        SELECT 1
        FROM public.alunos a
        WHERE a.user_id = (SELECT auth.uid())
          AND a.role = 'PROFISSIONAL'
      )
    );
$$;

REVOKE ALL ON FUNCTION private.is_trainer() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_trainer() TO authenticated, service_role;

-- Provisiona automaticamente o perfil em public.alunos ao criar usuário no Supabase Auth
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name TEXT;
  v_phone TEXT;
  v_provider TEXT;
  v_role TEXT;
BEGIN
  v_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'Atleta EJYM'
  );
  v_phone := REGEXP_REPLACE(
    COALESCE(NEW.raw_user_meta_data ->> 'whatsapp', NEW.phone, ''),
    '\D',
    '',
    'g'
  );
  v_provider := COALESCE(NULLIF(NEW.raw_app_meta_data ->> 'provider', ''), 'email');
  v_role := CASE
    WHEN UPPER(COALESCE(NEW.raw_app_meta_data ->> 'role', '')) = 'PROFISSIONAL'
      THEN 'PROFISSIONAL'
    ELSE 'ALUNO'
  END;

  INSERT INTO public.alunos (
    user_id,
    client_key,
    nome,
    email,
    whatsapp,
    auth_provider,
    role
  ) VALUES (
    NEW.id,
    NEW.id::TEXT,
    v_name,
    COALESCE(NEW.email, ''),
    v_phone,
    v_provider,
    v_role
  )
  ON CONFLICT (client_key) DO UPDATE
    SET user_id = EXCLUDED.user_id,
        email = COALESCE(NULLIF(EXCLUDED.email, ''), public.alunos.email),
        whatsapp = COALESCE(NULLIF(EXCLUDED.whatsapp, ''), public.alunos.whatsapp),
        updated_at = NOW();

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION private.handle_new_user();

-- Impede auto-promoção para PROFISSIONAL ou reatribuição de user_id por clientes autenticados
CREATE OR REPLACE FUNCTION private.prevent_aluno_privilege_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF CURRENT_USER IN ('anon', 'authenticated') AND NOT private.is_trainer() THEN
    IF NEW.role IS DISTINCT FROM OLD.role THEN
      RAISE EXCEPTION 'A coluna role não pode ser alterada pelo usuário.'
        USING ERRCODE = '42501';
    END IF;
    IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'A coluna user_id é imutável.'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_aluno_privilege_escalation() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.prevent_aluno_privilege_escalation() TO authenticated, service_role;

DROP TRIGGER IF EXISTS trg_prevent_aluno_privilege_escalation ON public.alunos;
CREATE TRIGGER trg_prevent_aluno_privilege_escalation
  BEFORE UPDATE ON public.alunos
  FOR EACH ROW
  EXECUTE FUNCTION private.prevent_aluno_privilege_escalation();

-- 6. Ativação obrigatória de Row Level Security (RLS) em TODAS as tabelas em public
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biblioteca_exercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_treinos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitacoes_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificacoes_treinador ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curiosidades_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roteiros_salvos ENABLE ROW LEVEL SECURITY;

-- 7. Privilégios mínimos explícitos (Least Privilege + Data API opt-in)
REVOKE ALL ON TABLE
  public.alunos,
  public.biblioteca_exercicios,
  public.fichas_treino,
  public.historico_treinos,
  public.solicitacoes_treino,
  public.notificacoes_treinador,
  public.curiosidades_treino,
  public.leads,
  public.roteiros_salvos
FROM anon, authenticated;

GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- Catálogos públicos somente leitura
GRANT SELECT ON TABLE public.biblioteca_exercicios TO anon, authenticated;
GRANT SELECT ON TABLE public.curiosidades_treino TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.curiosidades_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.curiosidades_treino_id_seq TO authenticated;

-- Perfil do aluno
GRANT SELECT, INSERT, UPDATE ON TABLE public.alunos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.alunos_id_seq TO authenticated;

-- Dados privados do aluno (fichas, histórico, solicitações, roteiros)
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.fichas_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.fichas_treino_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.historico_treinos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.historico_treinos_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.solicitacoes_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.solicitacoes_treino_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.roteiros_salvos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.roteiros_salvos_id_seq TO authenticated;

-- Notificações: aluno pode criar alerta próprio; treinador lê/atualiza/exclui
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.notificacoes_treinador TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.notificacoes_treinador_id_seq TO authenticated;

-- Leads: captação pública/autenticada (INSERT); leitura/gestão exclusiva do treinador
GRANT INSERT ON TABLE public.leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.leads TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.leads_id_seq TO anon, authenticated;

-- 8. Políticas RLS por operação (TO authenticated/anon, (select auth.uid()), USING + WITH CHECK)

-- === alunos ===
DROP POLICY IF EXISTS "alunos_select_own_or_trainer" ON public.alunos;
CREATE POLICY "alunos_select_own_or_trainer"
  ON public.alunos FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "alunos_insert_own" ON public.alunos;
CREATE POLICY "alunos_insert_own"
  ON public.alunos FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND role = 'ALUNO');

DROP POLICY IF EXISTS "alunos_update_own_or_trainer" ON public.alunos;
CREATE POLICY "alunos_update_own_or_trainer"
  ON public.alunos FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === biblioteca_exercicios (leitura pública) ===
DROP POLICY IF EXISTS "biblioteca_select_public" ON public.biblioteca_exercicios;
CREATE POLICY "biblioteca_select_public"
  ON public.biblioteca_exercicios FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- === curiosidades_treino (leitura pública, escrita exclusiva do treinador) ===
DROP POLICY IF EXISTS "curiosidades_select_public" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_select_public"
  ON public.curiosidades_treino FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "curiosidades_insert_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_insert_trainer"
  ON public.curiosidades_treino FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "curiosidades_update_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_update_trainer"
  ON public.curiosidades_treino FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "curiosidades_delete_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_delete_trainer"
  ON public.curiosidades_treino FOR DELETE
  TO authenticated
  USING ((SELECT private.is_trainer()));

-- === fichas_treino ===
DROP POLICY IF EXISTS "fichas_select_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_select_own_or_trainer"
  ON public.fichas_treino FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_insert_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_insert_own_or_trainer"
  ON public.fichas_treino FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_update_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_update_own_or_trainer"
  ON public.fichas_treino FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_delete_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_delete_own_or_trainer"
  ON public.fichas_treino FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === historico_treinos ===
DROP POLICY IF EXISTS "historico_select_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_select_own_or_trainer"
  ON public.historico_treinos FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "historico_insert_own" ON public.historico_treinos;
CREATE POLICY "historico_insert_own"
  ON public.historico_treinos FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "historico_update_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_update_own_or_trainer"
  ON public.historico_treinos FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "historico_delete_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_delete_own_or_trainer"
  ON public.historico_treinos FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === solicitacoes_treino ===
DROP POLICY IF EXISTS "solicitacoes_select_own_or_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_select_own_or_trainer"
  ON public.solicitacoes_treino FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "solicitacoes_insert_own" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_insert_own"
  ON public.solicitacoes_treino FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "solicitacoes_update_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_update_trainer"
  ON public.solicitacoes_treino FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "solicitacoes_delete_own_or_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_delete_own_or_trainer"
  ON public.solicitacoes_treino FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === notificacoes_treinador ===
DROP POLICY IF EXISTS "notificacoes_select_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_select_trainer"
  ON public.notificacoes_treinador FOR SELECT
  TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "notificacoes_insert_own" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_insert_own"
  ON public.notificacoes_treinador FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notificacoes_update_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_update_trainer"
  ON public.notificacoes_treinador FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "notificacoes_delete_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_delete_trainer"
  ON public.notificacoes_treinador FOR DELETE
  TO authenticated
  USING ((SELECT private.is_trainer()));

-- === leads ===
DROP POLICY IF EXISTS "leads_insert_public" ON public.leads;
CREATE POLICY "leads_insert_public"
  ON public.leads FOR INSERT
  TO anon, authenticated
  WITH CHECK (char_length(mensagem) > 0 AND char_length(mensagem) <= 1000);

DROP POLICY IF EXISTS "leads_select_trainer" ON public.leads;
CREATE POLICY "leads_select_trainer"
  ON public.leads FOR SELECT
  TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "leads_update_trainer" ON public.leads;
CREATE POLICY "leads_update_trainer"
  ON public.leads FOR UPDATE
  TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "leads_delete_trainer" ON public.leads;
CREATE POLICY "leads_delete_trainer"
  ON public.leads FOR DELETE
  TO authenticated
  USING ((SELECT private.is_trainer()));

-- === roteiros_salvos ===
DROP POLICY IF EXISTS "roteiros_select_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_select_own_or_trainer"
  ON public.roteiros_salvos FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_insert_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_insert_own_or_trainer"
  ON public.roteiros_salvos FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_update_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_update_own_or_trainer"
  ON public.roteiros_salvos FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_delete_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_delete_own_or_trainer"
  ON public.roteiros_salvos FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === registros_peso ===
CREATE INDEX IF NOT EXISTS idx_registros_peso_user_date
  ON public.registros_peso (user_id, data_iso DESC);

ALTER TABLE public.registros_peso ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "registros_peso_select_own_or_trainer" ON public.registros_peso;
CREATE POLICY "registros_peso_select_own_or_trainer"
  ON public.registros_peso FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "registros_peso_insert_own_or_trainer" ON public.registros_peso;
CREATE POLICY "registros_peso_insert_own_or_trainer"
  ON public.registros_peso FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "registros_peso_update_own_or_trainer" ON public.registros_peso;
CREATE POLICY "registros_peso_update_own_or_trainer"
  ON public.registros_peso FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "registros_peso_delete_own_or_trainer" ON public.registros_peso;
CREATE POLICY "registros_peso_delete_own_or_trainer"
  ON public.registros_peso FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- === avaliacoes_bioimpedancia ===
CREATE INDEX IF NOT EXISTS idx_bioimpedancia_user_date
  ON public.avaliacoes_bioimpedancia (user_id, data_iso DESC);

ALTER TABLE public.avaliacoes_bioimpedancia ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "bioimpedancia_select_own_or_trainer" ON public.avaliacoes_bioimpedancia;
CREATE POLICY "bioimpedancia_select_own_or_trainer"
  ON public.avaliacoes_bioimpedancia FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "bioimpedancia_insert_own_or_trainer" ON public.avaliacoes_bioimpedancia;
CREATE POLICY "bioimpedancia_insert_own_or_trainer"
  ON public.avaliacoes_bioimpedancia FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "bioimpedancia_update_own_or_trainer" ON public.avaliacoes_bioimpedancia;
CREATE POLICY "bioimpedancia_update_own_or_trainer"
  ON public.avaliacoes_bioimpedancia FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "bioimpedancia_delete_own_or_trainer" ON public.avaliacoes_bioimpedancia;
CREATE POLICY "bioimpedancia_delete_own_or_trainer"
  ON public.avaliacoes_bioimpedancia FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

-- ============================================================================
-- PROMOÇÃO DE CONTA PARA TREINADOR (PROFISSIONAL)
-- Execute no SQL Editor do Supabase substituindo pelo seu e-mail cadastrado:
--
-- UPDATE auth.users
-- SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role": "PROFISSIONAL"}'::jsonb
-- WHERE email = 'seu-email@exemplo.com';
--
-- UPDATE public.alunos
-- SET role = 'PROFISSIONAL'
-- WHERE email = 'seu-email@exemplo.com';
-- ============================================================================


-- ===================== EJYM V6: EVOLUÇÃO VISUAL POR FOTOS =====================
CREATE TABLE IF NOT EXISTS public.fotos_evolucao (
  id SERIAL PRIMARY KEY,
  aluno_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
  foto_url TEXT NOT NULL,
  angulo TEXT NOT NULL DEFAULT 'Frente' CHECK (angulo IN ('Frente', 'Costas', 'Perfil')),
  peso_kg DOUBLE PRECISION NOT NULL,
  observacao TEXT NOT NULL DEFAULT '',
  data_registro TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fotos_evolucao_aluno_data
  ON public.fotos_evolucao (aluno_id, data_registro DESC);

ALTER TABLE public.fotos_evolucao ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.fotos_evolucao FROM anon, authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.fotos_evolucao TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.fotos_evolucao_id_seq TO authenticated;
GRANT ALL ON TABLE public.fotos_evolucao TO service_role;
GRANT ALL ON SEQUENCE public.fotos_evolucao_id_seq TO service_role;

DROP POLICY IF EXISTS "fotos_evolucao_select_own_or_trainer" ON public.fotos_evolucao;
CREATE POLICY "fotos_evolucao_select_own_or_trainer" ON public.fotos_evolucao
  FOR SELECT TO authenticated
  USING (
    aluno_id = (SELECT auth.uid())
    OR (SELECT private.is_trainer())
  );

DROP POLICY IF EXISTS "fotos_evolucao_insert_own" ON public.fotos_evolucao;
CREATE POLICY "fotos_evolucao_insert_own" ON public.fotos_evolucao
  FOR INSERT TO authenticated
  WITH CHECK (aluno_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "fotos_evolucao_delete_own_or_trainer" ON public.fotos_evolucao;
CREATE POLICY "fotos_evolucao_delete_own_or_trainer" ON public.fotos_evolucao
  FOR DELETE TO authenticated
  USING (
    aluno_id = (SELECT auth.uid())
    OR (SELECT private.is_trainer())
  );

INSERT INTO storage.buckets (id, name, public)
VALUES ('evolucao-fotos', 'evolucao-fotos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "evolucao_fotos_public_read" ON storage.objects;
CREATE POLICY "evolucao_fotos_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'evolucao-fotos');

DROP POLICY IF EXISTS "evolucao_fotos_user_upload" ON storage.objects;
CREATE POLICY "evolucao_fotos_user_upload" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'evolucao-fotos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "evolucao_fotos_user_delete" ON storage.objects;
CREATE POLICY "evolucao_fotos_user_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'evolucao-fotos'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

-- ===================== EJYM V6: AUTO-UPDATE (APP-RELEASES + APP_CONFIG) =====================
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-releases', 'app-releases', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "app_releases_public_read" ON storage.objects;
CREATE POLICY "app_releases_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'app-releases');

CREATE TABLE IF NOT EXISTS public.app_config (
  key TEXT PRIMARY KEY,
  version TEXT NOT NULL,
  build INTEGER NOT NULL DEFAULT 0,
  apk_url TEXT NOT NULL,
  notas TEXT NOT NULL DEFAULT 'Nova versão do EJYM disponível com melhorias e novidades.',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.app_config ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.app_config FROM anon, authenticated;
GRANT SELECT ON TABLE public.app_config TO anon, authenticated;
GRANT ALL ON TABLE public.app_config TO service_role;

DROP POLICY IF EXISTS "app_config_public_read" ON public.app_config;
CREATE POLICY "app_config_public_read" ON public.app_config
  FOR SELECT TO anon, authenticated
  USING (true);
