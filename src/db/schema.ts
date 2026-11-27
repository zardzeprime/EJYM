import {
  boolean,
  doublePrecision,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

/**
 * 1. alunos — Perfil biométrico, plano e metas dos alunos/clientes do EGYM
 */
export const alunos = pgTable('alunos', {
  id: serial('id').primaryKey(),
  clientKey: text('client_key').notNull().unique(),
  nome: text('nome').notNull().default('Atleta EGYM'),
  role: text('role').notNull().default('ALUNO'),
  objetivo: text('objetivo').notNull().default('Hipertrofia & Recomposição Corporal'),
  alturaCm: doublePrecision('altura_cm').notNull().default(176),
  pesoAtualKg: doublePrecision('peso_atual_kg').notNull().default(78.4),
  pesoMetaKg: doublePrecision('peso_meta_kg').notNull().default(75.5),
  metaSemanalDias: integer('meta_semanal_dias').notNull().default(5),
  planoAtivo: text('plano_ativo')
    .notNull()
    .default('Consultoria Performance & Periodização'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 2. fichas_treino — Divisões de treino (A, B, C...) e exercícios prescritos
 */
export const fichasTreino = pgTable('fichas_treino', {
  id: serial('id').primaryKey(),
  clientKey: text('client_key').notNull().default('egym-client-local'),
  codigo: text('codigo').notNull(),
  titulo: text('titulo').notNull(),
  foco: text('foco').notNull().default('Hipertrofia'),
  duracaoMin: integer('duracao_min').notNull().default(55),
  prescritoPor: text('prescrito_por').notNull().default('Esdras Oliveira · EJ Consultoria'),
  exerciciosJson: text('exercicios_json').notNull().default('[]'),
  ativa: boolean('ativa').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 3. logs_treino — Histórico de treinos concluídos, séries e evolução de carga
 */
export const logsTreino = pgTable('logs_treino', {
  id: serial('id').primaryKey(),
  clientKey: text('client_key').notNull().default('egym-client-local'),
  fichaCodigo: text('ficha_codigo').notNull(),
  fichaTitulo: text('ficha_titulo').notNull(),
  dataIso: text('data_iso').notNull(),
  duracaoMin: integer('duracao_min').notNull().default(55),
  seriesConcluidas: integer('series_concluidas').notNull().default(0),
  totalSeries: integer('total_series').notNull().default(0),
  volumeTotalKg: doublePrecision('volume_total_kg').notNull().default(0),
  observacoes: text('observacoes').notNull().default(''),
  exerciciosSnapshotJson: text('exercicios_snapshot_json').notNull().default('[]'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 4. leads — Contatos e intenções de consultoria vindos do site EJC e do app EGYM
 */
export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  nome: text('nome').notNull().default('Visitante'),
  whatsapp: text('whatsapp').notNull().default(''),
  email: text('email').notNull().default(''),
  categoria: text('categoria').notNull().default('geral'),
  origem: text('origem').notNull().default('site_ejc'),
  mensagem: text('mensagem').notNull().default(''),
  status: text('status').notNull().default('novo'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/**
 * 5. roteiros_salvos — Roteiros de treino, diagnósticos e planos IA salvos
 */
export const roteirosSalvos = pgTable('roteiros_salvos', {
  id: serial('id').primaryKey(),
  clientKey: text('client_key').notNull().default('egym-client-local'),
  titulo: text('titulo').notNull(),
  categoria: text('categoria').notNull().default('treino'),
  conteudo: text('conteudo').notNull(),
  origem: text('origem').notNull().default('hub_ia'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export type AlunoRow = typeof alunos.$inferSelect;
export type FichaTreinoRow = typeof fichasTreino.$inferSelect;
export type LogTreinoRow = typeof logsTreino.$inferSelect;
export type LeadRow = typeof leads.$inferSelect;
export type RoteiroSalvoRow = typeof roteirosSalvos.$inferSelect;
