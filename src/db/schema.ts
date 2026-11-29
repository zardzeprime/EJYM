import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import type { DiagnosticOnboarding } from '../types/app.ts';

/**
 * 1. alunos — Perfil vinculado ao auth.users(id), WhatsApp obrigatório, diagnóstico de 6 perguntas e metas biométricas
 */
export const alunos = pgTable('alunos', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id').unique(),
  clientKey: text('client_key').notNull().unique(),
  nome: text('nome').notNull().default('Atleta EGYM'),
  email: text('email').notNull().default(''),
  whatsapp: text('whatsapp').notNull().default(''),
  photoUrl: text('photo_url').notNull().default(''),
  passwordHash: text('password_hash').notNull().default(''),
  authProvider: text('auth_provider').notNull().default('email'),
  role: text('role').notNull().default('ALUNO'),
  statusConsultoria: text('status_consultoria').notNull().default('plano_livre'),
  objetivo: text('objetivo').notNull().default('Hipertrofia'),
  sexo: text('sexo').notNull().default('masculino'),
  idade: integer('idade').notNull().default(26),
  alturaCm: doublePrecision('altura_cm').notNull().default(176),
  pesoAtualKg: doublePrecision('peso_atual_kg').notNull().default(78.4),
  pesoMetaKg: doublePrecision('peso_meta_kg').notNull().default(75.5),
  nivelAtividade: text('nivel_atividade').notNull().default('moderado'),
  metaSemanalDias: integer('meta_semanal_dias').notNull().default(5),
  planoAtivo: text('plano_ativo').notNull().default('Plano Livre'),
  diagnosticoConcluido: boolean('diagnostico_concluido').notNull().default(false),
  diagnosticoOnboarding: jsonb('diagnostico_onboarding').$type<DiagnosticOnboarding | null>(),
  metaProteinaMinG: integer('meta_proteina_min_g').default(140),
  metaProteinaMaxG: integer('meta_proteina_max_g').default(172),
  metaCreatinaG: doublePrecision('meta_creatina_g').default(5.5),
  metaAguaMl: integer('meta_agua_ml').default(3500),
  metaCalorias: integer('meta_calorias').default(2650),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 2. biblioteca_exercicios — Biblioteca de Exercícios com explicação prática didática e análise biomecânica
 */
export const bibliotecaExercicios = pgTable('biblioteca_exercicios', {
  id: text('id').primaryKey(),
  nomePt: text('nome_pt').notNull(),
  grupoMuscular: text('grupo_muscular').notNull(),
  musculoPrimario: text('musculo_primario').notNull(),
  musculosSecundarios: text('musculos_secundarios').notNull().default('[]'),
  equipamento: text('equipamento').notNull().default('Livre'),
  gifUrl: text('gif_url').notNull(),
  explicacaoPratica: text('explicacao_pratica').notNull().default(''),
  biomecanicaTecnica: text('biomecanica_tecnica').notNull().default(''),
  instrucoesExecucao: text('instrucoes_execucao').notNull().default('[]'),
  dicasPostura: text('dicas_postura').notNull().default('[]'),
  errosComuns: text('erros_comuns').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 3. fichas_treino — Fichas de treino (EJ Consultoria, Próprio ou Terceiros)
 */
export const fichasTreino = pgTable('fichas_treino', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  codigo: text('codigo').notNull(),
  titulo: text('titulo').notNull(),
  categoria: text('categoria').notNull().default('Personalizado'),
  foco: text('foco').notNull().default('Hipertrofia'),
  duracaoMin: integer('duracao_min').notNull().default(55),
  prescritoPor: text('prescrito_por').notNull().default('Esdras Oliveira · EJ Consultoria'),
  origem: text('origem').notNull().default('ej_consultoria'),
  exerciciosJson: text('exercicios_json').notNull().default('[]'),
  ativa: boolean('ativa').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 4. historico_treinos — Registro completo de cada sessão finalizada
 */
export const historicoTreinos = pgTable('historico_treinos', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  fichaCodigo: text('ficha_codigo').notNull(),
  fichaTitulo: text('ficha_titulo').notNull(),
  dataIso: text('data_iso').notNull(),
  duracaoSegundos: integer('duracao_segundos').notNull().default(3300),
  duracaoMin: integer('duracao_min').notNull().default(55),
  seriesConcluidas: integer('series_concluidas').notNull().default(0),
  totalSeries: integer('total_series').notNull().default(0),
  volumeTotalKg: doublePrecision('volume_total_kg').notNull().default(0),
  observacoes: text('observacoes').notNull().default(''),
  exerciciosSnapshotJson: text('exercicios_snapshot_json').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 5. solicitacoes_treino — Pedidos de treino personalizado enviados ao EJ Consultoria
 */
export const solicitacoesTreino = pgTable('solicitacoes_treino', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  alunoNome: text('aluno_nome').notNull(),
  whatsapp: text('whatsapp').notNull().default(''),
  objetivo: text('objetivo').notNull(),
  nivel: text('nivel').notNull().default('Intermediário'),
  diasSemana: integer('dias_semana').notNull().default(4),
  localTreino: text('local_treino').notNull().default('Academia completa'),
  lesoes: text('lesoes').notNull().default(''),
  observacoes: text('observacoes').notNull().default(''),
  status: text('status').notNull().default('Pendente'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 6. notificacoes_treinador — Alertas automáticos para o treinador ao finalizar treinos
 */
export const notificacoesTreinador = pgTable('notificacoes_treinador', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  alunoNome: text('aluno_nome').notNull(),
  alunoWhatsapp: text('aluno_whatsapp').notNull().default(''),
  fichaCodigo: text('ficha_codigo').notNull().default('A'),
  fichaTitulo: text('ficha_titulo').notNull(),
  duracaoMin: integer('duracao_min').notNull().default(50),
  volumeTotalKg: doublePrecision('volume_total_kg').notNull().default(0),
  resumoCargas: text('resumo_cargas').notNull().default(''),
  mensagem: text('mensagem').notNull(),
  lida: boolean('lida').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 7. curiosidades_treino — Feed científico atualizado automaticamente via Gemini a cada 3 dias
 */
export const curiosidadesTreino = pgTable('curiosidades_treino', {
  id: serial('id').primaryKey(),
  titulo: text('titulo').notNull(),
  categoria: text('categoria').notNull().default('Hipertrofia'),
  resumo: text('resumo').notNull(),
  conteudoCompleto: text('conteudo_completo').notNull(),
  fonteCientifica: text('fonte_cientifica').notNull().default('Fisiologia do Exercício · EJ Consultoria'),
  geradoPor: text('gerado_por').notNull().default('gemini'),
  criadoEm: timestamp('criado_em').defaultNow().notNull(),
});

/**
 * 8. leads — Compatibilidade total com captação do site institucional EJC
 */
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  nome: text('nome').notNull().default('Visitante'),
  whatsapp: text('whatsapp').notNull().default(''),
  email: text('email').notNull().default(''),
  categoria: text('categoria').notNull().default('consultoria_treino'),
  origem: text('origem').notNull().default('site_ejc'),
  mensagem: text('mensagem').notNull().default(''),
  status: text('status').notNull().default('novo'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 9. roteiros_salvos — Compatibilidade total com roteiros/protocolos salvos do site EJC
 */
export const roteirosSalvos = pgTable('roteiros_salvos', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  titulo: text('titulo').notNull(),
  categoria: text('categoria').notNull().default('Periodização'),
  conteudo: text('conteudo').notNull(),
  origem: text('origem').notNull().default('site_ejc'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 10. registros_peso — Histórico mensal de peso corporal para comparativo de evolução
 */
export const registrosPeso = pgTable('registros_peso', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  dataIso: text('data_iso').notNull(),
  pesoKg: doublePrecision('peso_kg').notNull(),
  observacao: text('observacao').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 11. avaliacoes_bioimpedancia — Exames de bioimpedância e composição corporal (aluno ou treinador)
 */
export const avaliacoesBioimpedancia = pgTable('avaliacoes_bioimpedancia', {
  id: serial('id').primaryKey(),
  userId: uuid('user_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  alunoNome: text('aluno_nome').notNull().default('Atleta EGYM'),
  dataIso: text('data_iso').notNull(),
  pesoKg: doublePrecision('peso_kg').notNull(),
  percentualGordura: doublePrecision('percentual_gordura').notNull(),
  massaGordaKg: doublePrecision('massa_gorda_kg').notNull(),
  massaMagraKg: doublePrecision('massa_magra_kg').notNull(),
  massaMuscularKg: doublePrecision('massa_muscular_kg').notNull(),
  aguaCorporalPct: doublePrecision('agua_corporal_pct').notNull(),
  gorduraVisceral: doublePrecision('gordura_visceral').notNull().default(0),
  tmbKcal: integer('tmb_kcal').notNull().default(0),
  observacoesTreinador: text('observacoes_treinador').notNull().default(''),
  registradoPor: text('registrado_por').notNull().default('aluno'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});


/**
 * 12. fotos_evolucao — Galeria de evolução visual (Antes & Depois) vinculada ao bucket `evolucao-fotos`
 */
export const fotosEvolucao = pgTable('fotos_evolucao', {
  id: serial('id').primaryKey(),
  alunoId: uuid('aluno_id'),
  clientKey: text('client_key').notNull().default('egym-aluno-local'),
  fotoUrl: text('foto_url').notNull(),
  angulo: text('angulo').notNull().default('Frente'),
  pesoKg: doublePrecision('peso_kg').notNull(),
  observacao: text('observacao').notNull().default(''),
  dataRegistro: text('data_registro').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
