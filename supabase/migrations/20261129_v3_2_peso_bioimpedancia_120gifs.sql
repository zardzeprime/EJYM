-- ============================================================================
-- Migration V3.2 — registros_peso, avaliacoes_bioimpedancia + RLS & Índices
-- Idempotente: segura para aplicar em bases Supabase já existentes.
-- ============================================================================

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
  aluno_nome TEXT NOT NULL DEFAULT 'Atleta EGYM',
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

CREATE INDEX IF NOT EXISTS idx_registros_peso_user_date
  ON public.registros_peso (user_id, data_iso DESC);

CREATE INDEX IF NOT EXISTS idx_bioimpedancia_user_date
  ON public.avaliacoes_bioimpedancia (user_id, data_iso DESC);

ALTER TABLE public.registros_peso ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avaliacoes_bioimpedancia ENABLE ROW LEVEL SECURITY;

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
