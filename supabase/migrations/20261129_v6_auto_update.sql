-- EJYM V6 — Infraestrutura de Auto-Update In-App (`app-releases/version.json` + `app-releases/EJYM.apk` + tabela pública `app_config`)
-- Execute no SQL Editor do Supabase (idempotente)

-- 1. Bucket público `app-releases` no Supabase Storage (hospeda `EJYM.apk` e `version.json` sem depender de repo GitHub público)
INSERT INTO storage.buckets (id, name, public)
VALUES ('app-releases', 'app-releases', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "app_releases_public_read" ON storage.objects;
CREATE POLICY "app_releases_public_read" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'app-releases');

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
