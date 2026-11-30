-- EJYM V6 — Infraestrutura de Auto-Update estilo Snaptube (`downloads/version.json` + tabela pública `app_config`)
-- Execute no SQL Editor do Supabase (idempotente)

-- 1. Bucket público `downloads` no Supabase Storage (para `version.json` e backup `EJYM.apk`)
INSERT INTO storage.buckets (id, name, public)
VALUES ('downloads', 'downloads', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "downloads_public_read" ON storage.objects;
CREATE POLICY "downloads_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'downloads');

-- 2. Tabela pública `app_config` (fallback estruturado de metadados da última release)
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
