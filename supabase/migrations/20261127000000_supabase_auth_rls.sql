-- ============================================================================
-- Migration: Supabase Auth Integration, Profile Provisioning Trigger & RLS
-- ============================================================================

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 1. Colunas user_id vinculadas a auth.users(id)
ALTER TABLE public.alunos
  ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;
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
END $$;

-- 2. Índices de FKs e colunas de RLS
CREATE UNIQUE INDEX IF NOT EXISTS idx_alunos_user_id
  ON public.alunos (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_fichas_treino_user_id
  ON public.fichas_treino (user_id);
CREATE INDEX IF NOT EXISTS idx_historico_treinos_user_id
  ON public.historico_treinos (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_solicitacoes_treino_user_id
  ON public.solicitacoes_treino (user_id);
CREATE INDEX IF NOT EXISTS idx_notificacoes_treinador_user_id
  ON public.notificacoes_treinador (user_id);
CREATE INDEX IF NOT EXISTS idx_roteiros_salvos_user_id
  ON public.roteiros_salvos (user_id);

-- 3. Helpers e triggers em schema privado (fora da Data API)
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
    'Atleta EGYM'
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
    user_id, client_key, nome, email, whatsapp, auth_provider, role
  ) VALUES (
    NEW.id, NEW.id::TEXT, v_name, COALESCE(NEW.email, ''), v_phone, v_provider, v_role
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

-- 4. RLS em todas as tabelas expostas
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biblioteca_exercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fichas_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.historico_treinos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitacoes_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notificacoes_treinador ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curiosidades_treino ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roteiros_salvos ENABLE ROW LEVEL SECURITY;

-- 5. Grants explícitos mínimos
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

GRANT SELECT ON TABLE public.biblioteca_exercicios TO anon, authenticated;
GRANT SELECT ON TABLE public.curiosidades_treino TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.curiosidades_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.curiosidades_treino_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE public.alunos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.alunos_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.fichas_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.fichas_treino_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.historico_treinos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.historico_treinos_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.solicitacoes_treino TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.solicitacoes_treino_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.roteiros_salvos TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.roteiros_salvos_id_seq TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.notificacoes_treinador TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.notificacoes_treinador_id_seq TO authenticated;

GRANT INSERT ON TABLE public.leads TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON TABLE public.leads TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.leads_id_seq TO anon, authenticated;

-- 6. Políticas RLS
DROP POLICY IF EXISTS "alunos_select_own_or_trainer" ON public.alunos;
CREATE POLICY "alunos_select_own_or_trainer"
  ON public.alunos FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "alunos_insert_own" ON public.alunos;
CREATE POLICY "alunos_insert_own"
  ON public.alunos FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND role = 'ALUNO');

DROP POLICY IF EXISTS "alunos_update_own_or_trainer" ON public.alunos;
CREATE POLICY "alunos_update_own_or_trainer"
  ON public.alunos FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "biblioteca_select_public" ON public.biblioteca_exercicios;
CREATE POLICY "biblioteca_select_public"
  ON public.biblioteca_exercicios FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "curiosidades_select_public" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_select_public"
  ON public.curiosidades_treino FOR SELECT TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "curiosidades_insert_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_insert_trainer"
  ON public.curiosidades_treino FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "curiosidades_update_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_update_trainer"
  ON public.curiosidades_treino FOR UPDATE TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "curiosidades_delete_trainer" ON public.curiosidades_treino;
CREATE POLICY "curiosidades_delete_trainer"
  ON public.curiosidades_treino FOR DELETE TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_select_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_select_own_or_trainer"
  ON public.fichas_treino FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_insert_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_insert_own_or_trainer"
  ON public.fichas_treino FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_update_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_update_own_or_trainer"
  ON public.fichas_treino FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "fichas_delete_own_or_trainer" ON public.fichas_treino;
CREATE POLICY "fichas_delete_own_or_trainer"
  ON public.fichas_treino FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "historico_select_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_select_own_or_trainer"
  ON public.historico_treinos FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "historico_insert_own" ON public.historico_treinos;
CREATE POLICY "historico_insert_own"
  ON public.historico_treinos FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "historico_update_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_update_own_or_trainer"
  ON public.historico_treinos FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "historico_delete_own_or_trainer" ON public.historico_treinos;
CREATE POLICY "historico_delete_own_or_trainer"
  ON public.historico_treinos FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "solicitacoes_select_own_or_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_select_own_or_trainer"
  ON public.solicitacoes_treino FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "solicitacoes_insert_own" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_insert_own"
  ON public.solicitacoes_treino FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "solicitacoes_update_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_update_trainer"
  ON public.solicitacoes_treino FOR UPDATE TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "solicitacoes_delete_own_or_trainer" ON public.solicitacoes_treino;
CREATE POLICY "solicitacoes_delete_own_or_trainer"
  ON public.solicitacoes_treino FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "notificacoes_select_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_select_trainer"
  ON public.notificacoes_treinador FOR SELECT TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "notificacoes_insert_own" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_insert_own"
  ON public.notificacoes_treinador FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "notificacoes_update_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_update_trainer"
  ON public.notificacoes_treinador FOR UPDATE TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "notificacoes_delete_trainer" ON public.notificacoes_treinador;
CREATE POLICY "notificacoes_delete_trainer"
  ON public.notificacoes_treinador FOR DELETE TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "leads_insert_public" ON public.leads;
CREATE POLICY "leads_insert_public"
  ON public.leads FOR INSERT TO anon, authenticated
  WITH CHECK (char_length(mensagem) > 0 AND char_length(mensagem) <= 1000);

DROP POLICY IF EXISTS "leads_select_trainer" ON public.leads;
CREATE POLICY "leads_select_trainer"
  ON public.leads FOR SELECT TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "leads_update_trainer" ON public.leads;
CREATE POLICY "leads_update_trainer"
  ON public.leads FOR UPDATE TO authenticated
  USING ((SELECT private.is_trainer()))
  WITH CHECK ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "leads_delete_trainer" ON public.leads;
CREATE POLICY "leads_delete_trainer"
  ON public.leads FOR DELETE TO authenticated
  USING ((SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_select_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_select_own_or_trainer"
  ON public.roteiros_salvos FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_insert_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_insert_own_or_trainer"
  ON public.roteiros_salvos FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_update_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_update_own_or_trainer"
  ON public.roteiros_salvos FOR UPDATE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()))
  WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));

DROP POLICY IF EXISTS "roteiros_delete_own_or_trainer" ON public.roteiros_salvos;
CREATE POLICY "roteiros_delete_own_or_trainer"
  ON public.roteiros_salvos FOR DELETE TO authenticated
  USING ((SELECT auth.uid()) = user_id OR (SELECT private.is_trainer()));
