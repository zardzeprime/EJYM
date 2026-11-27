import { desc, eq, or } from 'drizzle-orm';
import { ensureDatabaseSchema, getDb, getSqlClient } from './index.ts';
import {
  alunos,
  bibliotecaExercicios,
  curiosidadesTreino,
  fichasTreino,
  historicoTreinos,
  leads,
  notificacoesTreinador,
  roteirosSalvos,
  solicitacoesTreino,
} from './schema.ts';

function pickStr(row: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallback;
}

export async function findAlunoByCredential(email?: string, whatsapp?: string) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const conditions = [];
  if (email?.trim()) conditions.push(eq(alunos.email, email.trim().toLowerCase()));
  if (whatsapp?.trim()) conditions.push(eq(alunos.whatsapp, whatsapp.replace(/\D/g, '')));
  if (conditions.length === 0) return null;

  const rows = await db
    .select()
    .from(alunos)
    .where(conditions.length === 2 ? or(conditions[0], conditions[1]) : conditions[0])
    .limit(1);
  return rows[0] ?? null;
}

export async function upsertAluno(input: {
  clientKey: string;
  nome: string;
  email?: string;
  whatsapp?: string;
  passwordHash?: string;
  authProvider?: string;
  role: string;
  objetivo: string;
  sexo?: string;
  idade?: number;
  alturaCm: number;
  pesoAtualKg: number;
  pesoMetaKg: number;
  nivelAtividade?: string;
  metaSemanalDias: number;
  planoAtivo: string;
  metaProteinaMinG?: number;
  metaProteinaMaxG?: number;
  metaCreatinaG?: number;
  metaAguaMl?: number;
  metaCalorias?: number;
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
        email: input.email ?? existing[0].email,
        whatsapp: input.whatsapp ?? existing[0].whatsapp,
        passwordHash: input.passwordHash || existing[0].passwordHash,
        authProvider: input.authProvider ?? existing[0].authProvider,
        role: input.role,
        objetivo: input.objetivo,
        sexo: input.sexo ?? existing[0].sexo,
        idade: input.idade ?? existing[0].idade,
        alturaCm: input.alturaCm,
        pesoAtualKg: input.pesoAtualKg,
        pesoMetaKg: input.pesoMetaKg,
        nivelAtividade: input.nivelAtividade ?? existing[0].nivelAtividade,
        metaSemanalDias: input.metaSemanalDias,
        planoAtivo: input.planoAtivo,
        metaProteinaMinG: input.metaProteinaMinG ?? existing[0].metaProteinaMinG,
        metaProteinaMaxG: input.metaProteinaMaxG ?? existing[0].metaProteinaMaxG,
        metaCreatinaG: input.metaCreatinaG ?? existing[0].metaCreatinaG,
        metaAguaMl: input.metaAguaMl ?? existing[0].metaAguaMl,
        metaCalorias: input.metaCalorias ?? existing[0].metaCalorias,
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
      email: input.email ?? '',
      whatsapp: input.whatsapp ?? '',
      passwordHash: input.passwordHash ?? '',
      authProvider: input.authProvider ?? 'phone',
      role: input.role,
      objetivo: input.objetivo,
      sexo: input.sexo ?? 'masculino',
      idade: input.idade ?? 26,
      alturaCm: input.alturaCm,
      pesoAtualKg: input.pesoAtualKg,
      pesoMetaKg: input.pesoMetaKg,
      nivelAtividade: input.nivelAtividade ?? 'moderado',
      metaSemanalDias: input.metaSemanalDias,
      planoAtivo: input.planoAtivo,
      metaProteinaMinG: input.metaProteinaMinG ?? 140,
      metaProteinaMaxG: input.metaProteinaMaxG ?? 172,
      metaCreatinaG: input.metaCreatinaG ?? 5.5,
      metaAguaMl: input.metaAguaMl ?? 3500,
      metaCalorias: input.metaCalorias ?? 2650,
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

export async function listBibliotecaExercicios() {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const rows = await db.select().from(bibliotecaExercicios);
  return rows.map((r) => ({
    id: r.id,
    nomePt: r.nomePt,
    grupoMuscular: r.grupoMuscular,
    musculoPrimario: r.musculoPrimario,
    musculosSecundarios: JSON.parse(r.musculosSecundarios || '[]') as string[],
    equipamento: r.equipamento,
    gifUrl: r.gifUrl,
    instrucoesExecucao: JSON.parse(r.instrucoesExecucao || '[]') as string[],
    dicasPostura: JSON.parse(r.dicasPostura || '[]') as string[],
    errosComuns: JSON.parse(r.errosComuns || '[]') as string[],
  }));
}

export async function saveFichaTreino(input: {
  clientKey: string;
  codigo: string;
  titulo: string;
  foco: string;
  duracaoMin: number;
  prescritoPor: string;
  origem: string;
  exerciciosJson: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db.insert(fichasTreino).values(input).returning();
  return inserted ?? null;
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

export async function saveHistoricoTreino(input: {
  clientKey: string;
  fichaCodigo: string;
  fichaTitulo: string;
  dataIso: string;
  duracaoSegundos: number;
  duracaoMin: number;
  seriesConcluidas: number;
  totalSeries: number;
  volumeTotalKg: number;
  observacoes?: string;
  exerciciosSnapshotJson: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(historicoTreinos)
    .values({
      ...input,
      observacoes: input.observacoes ?? '',
    })
    .returning();
  return inserted ?? null;
}

export async function listHistoricoTreinos(clientKey: string, limit = 40) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(historicoTreinos)
    .where(eq(historicoTreinos.clientKey, clientKey))
    .orderBy(desc(historicoTreinos.createdAt))
    .limit(limit);
}

export async function saveSolicitacaoTreino(input: {
  clientKey: string;
  alunoNome: string;
  whatsapp: string;
  objetivo: string;
  nivel: string;
  diasSemana: number;
  localTreino: string;
  lesoes: string;
  observacoes: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(solicitacoesTreino)
    .values({ ...input, status: 'Pendente' })
    .returning();

  // Espelha na tabela `leads` para o funil consolidado da EJ Consultoria
  await db.insert(leads).values({
    nome: input.alunoNome,
    whatsapp: input.whatsapp,
    email: '',
    categoria: 'consultoria_treino',
    origem: 'egym_solicitacao_treino',
    mensagem: `Objetivo: ${input.objetivo} | Nível: ${input.nivel} | ${input.diasSemana}x/sem (${input.localTreino})${input.lesoes ? ` | Restrições: ${input.lesoes}` : ''}`,
    status: 'novo',
  });

  return inserted ?? null;
}

export async function listSolicitacoesTreino(limit = 40) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(solicitacoesTreino)
    .orderBy(desc(solicitacoesTreino.createdAt))
    .limit(limit);
}

export async function createNotificacaoTreinador(input: {
  alunoNome: string;
  alunoWhatsapp: string;
  fichaCodigo: string;
  fichaTitulo: string;
  duracaoMin: number;
  volumeTotalKg: number;
  resumoCargas: string;
  mensagem: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(notificacoesTreinador)
    .values({ ...input, lida: false })
    .returning();
  return inserted ?? null;
}

export async function listNotificacoesTreinador(limit = 40) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(notificacoesTreinador)
    .orderBy(desc(notificacoesTreinador.createdAt))
    .limit(limit);
}

export async function markNotificacaoLida(id: number) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return false;

  await db
    .update(notificacoesTreinador)
    .set({ lida: true })
    .where(eq(notificacoesTreinador.id, id));
  return true;
}

export async function listCuriosidades(limit = 30) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  return db
    .select()
    .from(curiosidadesTreino)
    .orderBy(desc(curiosidadesTreino.criadoEm))
    .limit(limit);
}

export async function insertCuriosidades(
  items: Array<{
    titulo: string;
    categoria: string;
    resumo: string;
    conteudoCompleto: string;
    fonteCientifica: string;
    geradoPor: string;
  }>
) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db || items.length === 0) return [];

  return db.insert(curiosidadesTreino).values(items).returning();
}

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
      createdAt: r.created_at
        ? new Date(String(r.created_at)).toISOString()
        : new Date().toISOString(),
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
      categoria: input.categoria || 'consultoria_treino',
      origem: input.origem || 'app_egym',
      mensagem: input.mensagem,
      status: 'novo',
    })
    .returning();
  return inserted ?? null;
}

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
      titulo: pickStr(r, ['titulo', 'title', 'nome', 'assunto'], 'Protocolo EJC'),
      categoria: pickStr(r, ['categoria', 'category', 'tipo'], 'Periodização'),
      conteudo: pickStr(r, ['conteudo', 'content', 'roteiro', 'texto', 'resumo'], ''),
      origem: pickStr(r, ['origem', 'source'], 'site_ejc'),
      createdAt: r.created_at
        ? new Date(String(r.created_at)).toISOString()
        : new Date().toISOString(),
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

  const [inserted] = await db.insert(roteirosSalvos).values(input).returning();
  return inserted ?? null;
}
