-- ============================================================================
-- Migration V3.1 — Biblioteca de Exercícios Biomecânica + Diagnóstico de 6 Perguntas
-- Idempotente: pode ser executada com segurança em projetos Supabase já existentes.
-- ============================================================================

-- 1. Colunas didática e biomecânica na Biblioteca de Exercícios
ALTER TABLE public.biblioteca_exercicios
  ADD COLUMN IF NOT EXISTS explicacao_pratica TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS biomecanica_tecnica TEXT NOT NULL DEFAULT '';

-- 2. Diagnóstico de 6 perguntas (Onboarding Corpo & Mente), foto e status de consultoria em alunos
ALTER TABLE public.alunos
  ADD COLUMN IF NOT EXISTS photo_url TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS status_consultoria TEXT NOT NULL DEFAULT 'plano_livre',
  ADD COLUMN IF NOT EXISTS diagnostico_concluido BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS diagnostico_onboarding JSONB;

DO $$
BEGIN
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

-- Índice parcial para consultas do treinador sobre alunos que já concluíram diagnóstico
CREATE INDEX IF NOT EXISTS idx_alunos_diagnostico_concluido
  ON public.alunos (diagnostico_concluido)
  WHERE diagnostico_concluido = TRUE;

