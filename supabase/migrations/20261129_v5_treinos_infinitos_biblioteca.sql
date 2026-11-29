-- EGYM V5 — Treinos Infinitos, Categorias Ilimitadas & Biblioteca Extensível
-- Execute no SQL Editor do Supabase (idempotente)

ALTER TABLE public.fichas_treino
  ADD COLUMN IF NOT EXISTS categoria TEXT NOT NULL DEFAULT 'Personalizado';

CREATE INDEX IF NOT EXISTS idx_fichas_treino_user_categoria
  ON public.fichas_treino (user_id, categoria);

-- Garante que o treinador (PROFISSIONAL) possa inserir/atualizar exercícios na biblioteca via RLS
DROP POLICY IF EXISTS "biblioteca_write_trainer" ON public.biblioteca_exercicios;
CREATE POLICY "biblioteca_write_trainer" ON public.biblioteca_exercicios
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.alunos a
      WHERE a.user_id = auth.uid() AND a.role = 'PROFISSIONAL'
    )
    OR coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'PROFISSIONAL'
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.alunos a
      WHERE a.user_id = auth.uid() AND a.role = 'PROFISSIONAL'
    )
    OR coalesce((auth.jwt() -> 'app_metadata' ->> 'role'), '') = 'PROFISSIONAL'
  );
