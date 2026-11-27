-- ============================================================================
-- EGYM (by EJ Consultoria) V2 — Schema Completo Supabase PostgreSQL
-- Tabelas: alunos, biblioteca_exercicios, fichas_treino, historico_treinos,
--          solicitacoes_treino, notificacoes_treinador, curiosidades_treino,
--          leads, roteiros_salvos
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.alunos (
  id SERIAL PRIMARY KEY,
  client_key TEXT NOT NULL UNIQUE,
  nome TEXT NOT NULL DEFAULT 'Atleta EGYM',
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

CREATE TABLE IF NOT EXISTS public.biblioteca_exercicios (
  id TEXT PRIMARY KEY,
  nome_pt TEXT NOT NULL,
  grupo_muscular TEXT NOT NULL,
  musculo_primario TEXT NOT NULL,
  musculos_secundarios TEXT NOT NULL DEFAULT '[]',
  equipamento TEXT NOT NULL DEFAULT 'Livre',
  gif_url TEXT NOT NULL,
  instrucoes_execucao TEXT NOT NULL DEFAULT '[]',
  dicas_postura TEXT NOT NULL DEFAULT '[]',
  erros_comuns TEXT NOT NULL DEFAULT '[]',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS public.roteiros_salvos (
  id SERIAL PRIMARY KEY,
  client_key TEXT NOT NULL DEFAULT 'egym-aluno-local',
  titulo TEXT NOT NULL,
  categoria TEXT NOT NULL DEFAULT 'Periodização',
  conteudo TEXT NOT NULL,
  origem TEXT NOT NULL DEFAULT 'site_ejc',
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_biblioteca_grupo
  ON public.biblioteca_exercicios (grupo_muscular);

CREATE INDEX IF NOT EXISTS idx_historico_treinos_client_date
  ON public.historico_treinos (client_key, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notificacoes_treinador_created
  ON public.notificacoes_treinador (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_curiosidades_treino_criado
  ON public.curiosidades_treino (criado_em DESC);

CREATE INDEX IF NOT EXISTS idx_solicitacoes_treino_created
  ON public.solicitacoes_treino (created_at DESC);
