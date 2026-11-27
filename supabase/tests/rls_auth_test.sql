-- ============================================================================
-- pgTAP RLS Test Suite — EGYM (by EJ Consultoria)
-- Execute via `supabase test db` para validar isolamento de dados e roles.
-- ============================================================================

BEGIN;
SELECT plan(10);

-- 1. Verifica RLS ativo em todas as tabelas do schema public
SELECT is(
  (SELECT count(*)::int FROM pg_class c
   JOIN pg_namespace n ON n.oid = c.relnamespace
   WHERE n.nspname = 'public' AND c.relkind = 'r'
     AND c.relname IN (
       'alunos', 'biblioteca_exercicios', 'fichas_treino', 'historico_treinos',
       'solicitacoes_treino', 'notificacoes_treinador', 'curiosidades_treino',
       'leads', 'roteiros_salvos'
     )
     AND c.relrowsecurity = TRUE),
  9,
  'Todas as 9 tabelas em public têm Row Level Security habilitado'
);

-- 2. Verifica que anon não possui privilégio de leitura em dados privados
SELECT ok(
  NOT has_table_privilege('anon', 'public.alunos', 'select'),
  'anon não pode ler public.alunos'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.leads', 'select'),
  'anon não pode ler public.leads'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.notificacoes_treinador', 'select'),
  'anon não pode ler public.notificacoes_treinador'
);

-- 3. Cria 3 usuários de teste (Alice ALUNO, Bob ALUNO, Esdras PROFISSIONAL)
INSERT INTO auth.users (id, email, raw_app_meta_data, raw_user_meta_data)
VALUES
  ('11111111-1111-4111-8111-111111111111', 'alice@egym.test', '{"provider":"email"}'::jsonb, '{"full_name":"Alice"}'::jsonb),
  ('22222222-2222-4222-8222-222222222222', 'bob@egym.test', '{"provider":"email"}'::jsonb, '{"full_name":"Bob"}'::jsonb),
  ('33333333-3333-4333-8333-333333333333', 'esdras@egym.test', '{"provider":"email","role":"PROFISSIONAL"}'::jsonb, '{"full_name":"Esdras"}'::jsonb);

-- 4. Verifica que o trigger on_auth_user_created provisionou os 3 alunos
SELECT is(
  (SELECT count(*)::int FROM public.alunos
   WHERE user_id IN (
     '11111111-1111-4111-8111-111111111111',
     '22222222-2222-4222-8222-222222222222',
     '33333333-3333-4333-8333-333333333333'
   )),
  3,
  'Trigger on_auth_user_created provisionou perfis em public.alunos'
);

-- Insere ficha para Bob como superuser/service_role
INSERT INTO public.fichas_treino (user_id, client_key, codigo, titulo)
VALUES ('22222222-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'A', 'Treino Privado do Bob');

-- 5. Simula sessão autenticada como Alice (ALUNO)
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-1111-4111-8111-111111111111","role":"authenticated","app_metadata":{"provider":"email"}}', TRUE);

SELECT is(
  (SELECT count(*)::int FROM public.alunos),
  1,
  'ALUNO só enxerga o próprio perfil em public.alunos'
);

SELECT is(
  (SELECT count(*)::int FROM public.fichas_treino),
  0,
  'ALUNO não enxerga fichas de treino de outro aluno'
);

SELECT throws_ok(
  $$UPDATE public.alunos SET role = 'PROFISSIONAL' WHERE user_id = '11111111-1111-4111-8111-111111111111'$$,
  '42501',
  NULL,
  'ALUNO não consegue auto-promover sua role para PROFISSIONAL'
);

SELECT is(
  (SELECT count(*)::int FROM public.notificacoes_treinador),
  0,
  'ALUNO não enxerga notificacoes_treinador'
);

-- 6. Simula sessão autenticada como Esdras (PROFISSIONAL)
SELECT set_config('request.jwt.claims', '{"sub":"33333333-3333-4333-8333-333333333333","role":"authenticated","app_metadata":{"provider":"email","role":"PROFISSIONAL"}}', TRUE);

SELECT ok(
  (SELECT count(*)::int FROM public.fichas_treino) >= 1,
  'PROFISSIONAL consegue visualizar fichas de treino dos alunos'
);

SELECT * FROM finish();
ROLLBACK;
