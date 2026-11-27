-- Schema SQL oficial do aplicativo EGYM (by EJ Consultoria) para Supabase PostgreSQL
-- 5 tabelas principais: alunos, fichas_treino, logs_treino, leads e roteiros_salvos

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

CREATE TABLE IF NOT EXISTS public.roteiros_salvos (
  id SERIAL PRIMARY KEY,
  client_key TEXT NOT NULL DEFAULT 'egym-client-local',
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'treino',
  conteudo TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT 'hub_ia',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logs_treino_client_date
  ON public.logs_treino (client_key, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_leads_created_at
  ON public.leads (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_roteiros_salvos_created_at
  ON public.roteiros_salvos (created_at DESC);
