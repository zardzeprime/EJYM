import { desc, eq } from 'drizzle-orm';
import { ensureDatabaseSchema, getDb, getSqlClient } from './index.ts';
import {
  alunos,
  fichasTreino,
  leads,
  logsTreino,
  roteirosSalvos,
} from './schema.ts';

function pickStr(row: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallback;
}

export async function upsertAluno(input: {
  clientKey: string;
  nome: string;
  role: string;
  objetivo: string;
  alturaCm: number;
  pesoAtualKg: number;
  pesoMetaKg: number;
  metaSemanalDias: number;
  planoAtivo: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const existing = await db
    .select()
    .from(alunos)
    .where(eq(alunos.clientKey, input.clientKey))
    .limit(1);

  if (existing.length > 0) {
    const [updated] = await db
      .update(alunos)
      .set({
        nome: input.nome,
        role: input.role,
        objetivo: input.objetivo,
        alturaCm: input.alturaCm,
        pesoAtualKg: input.pesoAtualKg,
        pesoMetaKg: input.pesoMetaKg,
        metaSemanalDias: input.metaSemanalDias,
        planoAtivo: input.planoAtivo,
        updatedAt: new Date(),
      })
      .where(eq(alunos.clientKey, input.clientKey))
      .returning();
    return updated ?? null;
  }

  const [inserted] = await db
    .insert(alunos)
    .values({
      clientKey: input.clientKey,
      nome: input.nome,
      role: input.role,
      objetivo: input.objetivo,
      alturaCm: input.alturaCm,
      pesoAtualKg: input.pesoAtualKg,
      pesoMetaKg: input.pesoMetaKg,
      metaSemanalDias: input.metaSemanalDias,
      planoAtivo: input.planoAtivo,
    })
    .returning();
  return inserted ?? null;
}

export async function getAlunoByKey(clientKey: string) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const rows = await db
    .select()
    .from(alunos)
    .where(eq(alunos.clientKey, clientKey))
    .limit(1);
  return rows[0] ?? null;
}

export async function listFichasTreino(clientKey: string) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(fichasTreino)
    .where(eq(fichasTreino.clientKey, clientKey))
    .orderBy(fichasTreino.codigo);
}

export async function saveFichaTreino(input: {
  clientKey: string;
  codigo: string;
  titulo: string;
  foco: string;
  duracaoMin: number;
  prescritoPor: string;
  exerciciosJson: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(fichasTreino)
    .values(input)
    .returning();
  return inserted ?? null;
}

export async function saveLogTreino(input: {
  clientKey: string;
  fichaCodigo: string;
  fichaTitulo: string;
  dataIso: string;
  duracaoMin: number;
  seriesConcluidas: number;
  totalSeries: number;
  volumeTotalKg: number;
  observacoes?: string;
  exerciciosSnapshot: Array<{
    exerciseId: string;
    exerciseName: string;
    maxLoadKg: number;
    completedSets: number;
  }>;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(logsTreino)
    .values({
      clientKey: input.clientKey,
      fichaCodigo: input.fichaCodigo,
      fichaTitulo: input.fichaTitulo,
      dataIso: input.dataIso,
      duracaoMin: input.duracaoMin,
      seriesConcluidas: input.seriesConcluidas,
      totalSeries: input.totalSeries,
      volumeTotalKg: input.volumeTotalKg,
      observacoes: input.observacoes ?? '',
      exerciciosSnapshotJson: JSON.stringify(input.exerciciosSnapshot),
    })
    .returning();
  return inserted ?? null;
}

export async function listLogsTreino(clientKey: string, limit = 30) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(logsTreino)
    .where(eq(logsTreino.clientKey, clientKey))
    .orderBy(desc(logsTreino.createdAt))
    .limit(limit);
}

/**
 * Lê leads da tabela `leads` com mapeamento flexível (compatível tanto com o site EJC quanto com o app EGYM).
 */
export async function listLeads(limit = 40) {
  const ready = await ensureDatabaseSchema();
  const sql = getSqlClient();
  if (!ready || !sql) return [];

  const rows = await sql.unsafe(
    `SELECT * FROM public.leads ORDER BY 1 DESC LIMIT ${Math.max(1, Math.min(100, limit))}`
  );

  return rows.map((raw) => {
    const r = raw as Record<string, unknown>;
    return {
      id: String(r.id ?? `lead-${Date.now()}`),
      nome: pickStr(r, ['nome', 'client_name', 'name', 'cliente'], 'Visitante EJC'),
      whatsapp: pickStr(r, ['whatsapp', 'telefone', 'phone', 'contato'], ''),
      email: pickStr(r, ['email'], ''),
      categoria: pickStr(r, ['categoria', 'service_category', 'area', 'interesse'], 'consultoria_treino'),
      origem: pickStr(r, ['origem', 'source', 'canal'], 'site_ejc'),
      mensagem: pickStr(r, ['mensagem', 'goal_summary', 'resumo', 'objetivo', 'message'], ''),
      status: pickStr(r, ['status'], 'novo'),
      createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : new Date().toISOString(),
    };
  });
}

export async function createLead(input: {
  nome: string;
  whatsapp?: string;
  email?: string;
  categoria: string;
  origem: string;
  mensagem: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(leads)
    .values({
      nome: input.nome || 'Visitante',
      whatsapp: input.whatsapp ?? '',
      email: input.email ?? '',
      categoria: input.categoria || 'geral',
      origem: input.origem || 'app_egym',
      mensagem: input.mensagem,
      status: 'novo',
    })
    .returning();
  return inserted ?? null;
}

/**
 * Lê roteiros salvos da tabela `roteiros_salvos` com mapeamento flexível.
 */
export async function listRoteirosSalvos(limit = 40) {
  const ready = await ensureDatabaseSchema();
  const sql = getSqlClient();
  if (!ready || !sql) return [];

  const rows = await sql.unsafe(
    `SELECT * FROM public.roteiros_salvos ORDER BY 1 DESC LIMIT ${Math.max(1, Math.min(100, limit))}`
  );

  return rows.map((raw) => {
    const r = raw as Record<string, unknown>;
    return {
      id: String(r.id ?? `rot-${Date.now()}`),
      titulo: pickStr(r, ['titulo', 'title', 'nome', 'assunto'], 'Roteiro EJC'),
      categoria: pickStr(r, ['categoria', 'category', 'tipo', 'mode'], 'treino'),
      conteudo: pickStr(r, ['conteudo', 'content', 'roteiro', 'texto', 'resumo'], ''),
      origem: pickStr(r, ['origem', 'source'], 'site_ejc'),
      createdAt: r.created_at ? new Date(String(r.created_at)).toISOString() : new Date().toISOString(),
    };
  });
}

export async function saveRoteiro(input: {
  clientKey: string;
  titulo: string;
  categoria: string;
  conteudo: string;
  origem: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(roteirosSalvos)
    .values(input)
    .returning();
  return inserted ?? null;
}
