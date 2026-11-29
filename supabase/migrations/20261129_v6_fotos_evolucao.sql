-- EGYM V6 — Galeria de Evolução Visual (Antes & Depois) + Bucket Supabase Storage `evolucao-fotos`
-- Execute no SQL Editor do Supabase (idempotente)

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
    OR EXISTS (
      SELECT 1 FROM public.alunos a
      WHERE a.user_id = (SELECT auth.uid()) AND a.role = 'PROFISSIONAL'
    )
    OR coalesce(((SELECT auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'PROFISSIONAL'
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
    OR EXISTS (
      SELECT 1 FROM public.alunos a
      WHERE a.user_id = (SELECT auth.uid()) AND a.role = 'PROFISSIONAL'
    )
    OR coalesce(((SELECT auth.jwt()) -> 'app_metadata' ->> 'role'), '') = 'PROFISSIONAL'
  );

-- Bucket público `evolucao-fotos` no Supabase Storage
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
