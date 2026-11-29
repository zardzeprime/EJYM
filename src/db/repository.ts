import { and, desc, eq, or } from 'drizzle-orm';
import { ensureDatabaseSchema, getDb, getSqlClient } from './index.ts';
import type { ConsultancyStatus, DiagnosticOnboarding } from '../types/app.ts';
import {
  alunos,
  avaliacoesBioimpedancia,
  bibliotecaExercicios,
  curiosidadesTreino,
  fichasTreino,
  fotosEvolucao,
  historicoTreinos,
  leads,
  notificacoesTreinador,
  registrosPeso,
  roteirosSalvos,
  solicitacoesTreino,
} from './schema.ts';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function toUuidOrNull(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return UUID_RE.test(trimmed) ? trimmed : null;
}

function pickStr(row: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const v = row[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return fallback;
}

function safeParseStringArray(raw: string | null | undefined): string[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

type AlunoRow = typeof alunos.$inferSelect;
export type PublicAlunoRow = Omit<AlunoRow, 'passwordHash'>;

function stripSensitiveAlunoFields(row: AlunoRow): PublicAlunoRow {
  const { passwordHash: _ignored, ...safe } = row;
  return safe;
}

export async function upsertAluno(input: {
  clientKey: string;
  userId?: string | null;
  nome: string;
  email?: string;
  whatsapp?: string;
  photoUrl?: string;
  authProvider?: string;
  role: 'ALUNO' | 'PROFISSIONAL';
  statusConsultoria?: ConsultancyStatus;
  objetivo: string;
  sexo?: string;
  idade?: number;
  alturaCm: number;
  pesoAtualKg: number;
  pesoMetaKg: number;
  nivelAtividade?: string;
  metaSemanalDias: number;
  planoAtivo: string;
  diagnosticoConcluido?: boolean;
  diagnosticoOnboarding?: DiagnosticOnboarding | null;
  metaProteinaMinG?: number;
  metaProteinaMaxG?: number;
  metaCreatinaG?: number;
  metaAguaMl?: number;
  metaCalorias?: number;
}): Promise<PublicAlunoRow | null> {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const resolvedUuid = toUuidOrNull(input.userId ?? input.clientKey);
  const existing = await db
    .select()
    .from(alunos)
    .where(
      resolvedUuid
        ? or(eq(alunos.userId, resolvedUuid), eq(alunos.clientKey, input.clientKey))
        : eq(alunos.clientKey, input.clientKey)
    )
    .limit(1);

  if (existing.length > 0) {
    const current = existing[0];
    const [updated] = await db
      .update(alunos)
      .set({
        userId: current.userId ?? resolvedUuid,
        nome: input.nome,
        email: input.email || current.email,
        whatsapp: input.whatsapp ?? current.whatsapp,
        photoUrl: input.photoUrl !== undefined ? input.photoUrl : current.photoUrl,
        authProvider: input.authProvider ?? current.authProvider,
        // Preserva role autoritativa existente no banco (evita escalação via API)
        role: current.role === 'PROFISSIONAL' ? 'PROFISSIONAL' : input.role,
        // Preserva status de consultoria ativo quando atribuído pelo treinador
        statusConsultoria:
          current.statusConsultoria === 'ativo_ej'
            ? 'ativo_ej'
            : input.statusConsultoria ?? current.statusConsultoria,
        objetivo: input.objetivo,
        sexo: input.sexo ?? current.sexo,
        idade: input.idade ?? current.idade,
        alturaCm: input.alturaCm,
        pesoAtualKg: input.pesoAtualKg,
        pesoMetaKg: input.pesoMetaKg,
        nivelAtividade: input.nivelAtividade ?? current.nivelAtividade,
        metaSemanalDias: input.metaSemanalDias,
        planoAtivo: input.planoAtivo,
        diagnosticoConcluido:
          input.diagnosticoConcluido !== undefined
            ? input.diagnosticoConcluido
            : current.diagnosticoConcluido,
        diagnosticoOnboarding:
          input.diagnosticoOnboarding !== undefined
            ? input.diagnosticoOnboarding
            : current.diagnosticoOnboarding,
        metaProteinaMinG: input.metaProteinaMinG ?? current.metaProteinaMinG,
        metaProteinaMaxG: input.metaProteinaMaxG ?? current.metaProteinaMaxG,
        metaCreatinaG: input.metaCreatinaG ?? current.metaCreatinaG,
        metaAguaMl: input.metaAguaMl ?? current.metaAguaMl,
        metaCalorias: input.metaCalorias ?? current.metaCalorias,
        updatedAt: new Date(),
      })
      .where(eq(alunos.id, current.id))
      .returning();
    return updated ? stripSensitiveAlunoFields(updated) : null;
  }

  const [inserted] = await db
    .insert(alunos)
    .values({
      userId: resolvedUuid,
      clientKey: input.clientKey,
      nome: input.nome,
      email: input.email ?? '',
      whatsapp: input.whatsapp ?? '',
      photoUrl: input.photoUrl ?? '',
      passwordHash: '',
      authProvider: input.authProvider ?? 'email',
      role: input.role,
      statusConsultoria: input.statusConsultoria ?? 'plano_livre',
      objetivo: input.objetivo,
      sexo: input.sexo ?? 'masculino',
      idade: input.idade ?? 26,
      alturaCm: input.alturaCm,
      pesoAtualKg: input.pesoAtualKg,
      pesoMetaKg: input.pesoMetaKg,
      nivelAtividade: input.nivelAtividade ?? 'moderado',
      metaSemanalDias: input.metaSemanalDias,
      planoAtivo: input.planoAtivo,
      diagnosticoConcluido: input.diagnosticoConcluido ?? false,
      diagnosticoOnboarding: input.diagnosticoOnboarding ?? null,
      metaProteinaMinG: input.metaProteinaMinG ?? 140,
      metaProteinaMaxG: input.metaProteinaMaxG ?? 172,
      metaCreatinaG: input.metaCreatinaG ?? 5.5,
      metaAguaMl: input.metaAguaMl ?? 3500,
      metaCalorias: input.metaCalorias ?? 2650,
    })
    .returning();
  return inserted ? stripSensitiveAlunoFields(inserted) : null;
}

export async function getAlunoByKey(
  clientKey: string
): Promise<PublicAlunoRow | null> {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const resolvedUuid = toUuidOrNull(clientKey);
  const rows = await db
    .select()
    .from(alunos)
    .where(
      resolvedUuid
        ? or(eq(alunos.userId, resolvedUuid), eq(alunos.clientKey, clientKey))
        : eq(alunos.clientKey, clientKey)
    )
    .limit(1);
  return rows[0] ? stripSensitiveAlunoFields(rows[0]) : null;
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
    musculosSecundarios: safeParseStringArray(r.musculosSecundarios),
    equipamento: r.equipamento,
    gifUrl: r.gifUrl,
    explicacaoPratica: r.explicacaoPratica || '',
    biomecanicaTecnica: r.biomecanicaTecnica || '',
    instrucoesExecucao: safeParseStringArray(r.instrucoesExecucao),
    dicasPostura: safeParseStringArray(r.dicasPostura),
    errosComuns: safeParseStringArray(r.errosComuns),
  }));
}

export async function upsertBibliotecaExercicio(input: {
  id: string;
  nomePt: string;
  grupoMuscular: string;
  musculoPrimario: string;
  musculosSecundarios: string[];
  equipamento: string;
  gifUrl: string;
  explicacaoPratica: string;
  biomecanicaTecnica: string;
  instrucoesExecucao: string[];
  dicasPostura: string[];
  errosComuns: string[];
}) {
  const ready = await ensureDatabaseSchema();
  const sql = getSqlClient();
  if (!ready || !sql) return null;

  const rows = await sql`
    INSERT INTO public.biblioteca_exercicios (
      id, nome_pt, grupo_muscular, musculo_primario, musculos_secundarios,
      equipamento, gif_url, explicacao_pratica, biomecanica_tecnica,
      instrucoes_execucao, dicas_postura, erros_comuns
    ) VALUES (
      ${input.id},
      ${input.nomePt},
      ${input.grupoMuscular},
      ${input.musculoPrimario},
      ${JSON.stringify(input.musculosSecundarios)},
      ${input.equipamento},
      ${input.gifUrl},
      ${input.explicacaoPratica},
      ${input.biomecanicaTecnica},
      ${JSON.stringify(input.instrucoesExecucao)},
      ${JSON.stringify(input.dicasPostura)},
      ${JSON.stringify(input.errosComuns)}
    )
    ON CONFLICT (id) DO UPDATE SET
      nome_pt = EXCLUDED.nome_pt,
      grupo_muscular = EXCLUDED.grupo_muscular,
      musculo_primario = EXCLUDED.musculo_primario,
      musculos_secundarios = EXCLUDED.musculos_secundarios,
      equipamento = EXCLUDED.equipamento,
      gif_url = EXCLUDED.gif_url,
      explicacao_pratica = EXCLUDED.explicacao_pratica,
      biomecanica_tecnica = EXCLUDED.biomecanica_tecnica,
      instrucoes_execucao = EXCLUDED.instrucoes_execucao,
      dicas_postura = EXCLUDED.dicas_postura,
      erros_comuns = EXCLUDED.erros_comuns
    RETURNING id
  `;
  return rows[0]?.id ? input : null;
}

export async function saveFichaTreino(input: {
  clientKey: string;
  userId?: string | null;
  codigo: string;
  titulo: string;
  categoria?: string;
  foco: string;
  duracaoMin: number;
  prescritoPor: string;
  origem: string;
  exerciciosJson: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(fichasTreino)
    .values({
      ...input,
      categoria: input.categoria || 'Personalizado',
      userId: toUuidOrNull(input.userId ?? input.clientKey),
    })
    .returning();
  return inserted ?? null;
}

export async function listFichasTreino(clientKey: string) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const resolvedUuid = toUuidOrNull(clientKey);
  return db
    .select()
    .from(fichasTreino)
    .where(
      resolvedUuid
        ? or(eq(fichasTreino.userId, resolvedUuid), eq(fichasTreino.clientKey, clientKey))
        : eq(fichasTreino.clientKey, clientKey)
    )
    .orderBy(fichasTreino.codigo);
}

export async function saveHistoricoTreino(input: {
  clientKey: string;
  userId?: string | null;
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
      userId: toUuidOrNull(input.userId ?? input.clientKey),
      observacoes: input.observacoes ?? '',
    })
    .returning();
  return inserted ?? null;
}

export async function listHistoricoTreinos(clientKey: string, limit = 40) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const resolvedUuid = toUuidOrNull(clientKey);
  return db
    .select()
    .from(historicoTreinos)
    .where(
      resolvedUuid
        ? or(
            eq(historicoTreinos.userId, resolvedUuid),
            eq(historicoTreinos.clientKey, clientKey)
          )
        : eq(historicoTreinos.clientKey, clientKey)
    )
    .orderBy(desc(historicoTreinos.createdAt))
    .limit(limit);
}

export async function saveSolicitacaoTreino(input: {
  clientKey: string;
  userId?: string | null;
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
    .values({
      ...input,
      userId: toUuidOrNull(input.userId ?? input.clientKey),
      status: 'Pendente',
    })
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

export async function listSolicitacoesTreino(limit = 40, clientKey?: string) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  if (clientKey) {
    const resolvedUuid = toUuidOrNull(clientKey);
    return db
      .select()
      .from(solicitacoesTreino)
      .where(
        resolvedUuid
          ? or(
              eq(solicitacoesTreino.userId, resolvedUuid),
              eq(solicitacoesTreino.clientKey, clientKey)
            )
          : eq(solicitacoesTreino.clientKey, clientKey)
      )
      .orderBy(desc(solicitacoesTreino.createdAt))
      .limit(limit);
  }

  return db
    .select()
    .from(solicitacoesTreino)
    .orderBy(desc(solicitacoesTreino.createdAt))
    .limit(limit);
}

export async function createNotificacaoTreinador(input: {
  userId?: string | null;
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
    .values({
      ...input,
      userId: toUuidOrNull(input.userId),
      lida: false,
    })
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

  const safeLimit = Math.max(1, Math.min(100, limit));
  const rows = await sql`
    SELECT * FROM public.leads ORDER BY id DESC LIMIT ${safeLimit}
  `;

  return rows.map((raw) => {
    const r = raw as Record<string, unknown>;
    return {
      id: String(r.id ?? `lead-${Date.now()}`),
      nome: pickStr(r, ['nome', 'client_name', 'name', 'cliente'], 'Visitante EJC'),
      whatsapp: pickStr(r, ['whatsapp', 'telefone', 'phone', 'contato'], ''),
      email: pickStr(r, ['email'], ''),
      categoria: pickStr(
        r,
        ['categoria', 'service_category', 'area', 'interesse'],
        'consultoria_treino'
      ),
      origem: pickStr(r, ['origem', 'source', 'canal'], 'site_ejc'),
      mensagem: pickStr(
        r,
        ['mensagem', 'goal_summary', 'resumo', 'objetivo', 'message'],
        ''
      ),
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

export async function listRoteirosSalvos(limit = 40, clientKey?: string) {
  const ready = await ensureDatabaseSchema();
  const sql = getSqlClient();
  if (!ready || !sql) return [];

  const safeLimit = Math.max(1, Math.min(100, limit));
  const resolvedUuid = toUuidOrNull(clientKey);
  const rows = clientKey
    ? resolvedUuid
      ? await sql`
          SELECT * FROM public.roteiros_salvos
          WHERE user_id = ${resolvedUuid}::uuid OR client_key = ${clientKey}
          ORDER BY id DESC
          LIMIT ${safeLimit}
        `
      : await sql`
          SELECT * FROM public.roteiros_salvos
          WHERE client_key = ${clientKey}
          ORDER BY id DESC
          LIMIT ${safeLimit}
        `
    : await sql`
        SELECT * FROM public.roteiros_salvos ORDER BY id DESC LIMIT ${safeLimit}
      `;

  return rows.map((raw) => {
    const r = raw as Record<string, unknown>;
    return {
      id: String(r.id ?? `rot-${Date.now()}`),
      titulo: pickStr(r, ['titulo', 'title', 'nome', 'assunto'], 'Protocolo EJC'),
      categoria: pickStr(r, ['categoria', 'category', 'tipo'], 'Periodização'),
      conteudo: pickStr(
        r,
        ['conteudo', 'content', 'roteiro', 'texto', 'resumo'],
        ''
      ),
      origem: pickStr(r, ['origem', 'source'], 'site_ejc'),
      createdAt: r.created_at
        ? new Date(String(r.created_at)).toISOString()
        : new Date().toISOString(),
    };
  });
}

export async function saveRoteiro(input: {
  clientKey: string;
  userId?: string | null;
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
    .values({
      ...input,
      userId: toUuidOrNull(input.userId ?? input.clientKey),
    })
    .returning();
  return inserted ?? null;
}

export async function listAlunosResumo(limit = 100) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const rows = await db
    .select({
      clientKey: alunos.clientKey,
      nome: alunos.nome,
      whatsapp: alunos.whatsapp,
      email: alunos.email,
      objetivo: alunos.objetivo,
    })
    .from(alunos)
    .orderBy(desc(alunos.updatedAt))
    .limit(limit);
  return rows;
}

export async function saveRegistroPeso(input: {
  clientKey: string;
  userId?: string | null;
  dataIso: string;
  pesoKg: number;
  observacao?: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(registrosPeso)
    .values({
      clientKey: input.clientKey,
      userId: toUuidOrNull(input.userId ?? input.clientKey),
      dataIso: input.dataIso,
      pesoKg: input.pesoKg,
      observacao: input.observacao ?? '',
    })
    .returning();
  return inserted ?? null;
}

export async function listRegistrosPeso(clientKey: string, limit = 90) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const resolvedUuid = toUuidOrNull(clientKey);
  return db
    .select()
    .from(registrosPeso)
    .where(
      resolvedUuid
        ? or(eq(registrosPeso.userId, resolvedUuid), eq(registrosPeso.clientKey, clientKey))
        : eq(registrosPeso.clientKey, clientKey)
    )
    .orderBy(desc(registrosPeso.dataIso))
    .limit(limit);
}

export async function saveAvaliacaoBioimpedancia(input: {
  clientKey: string;
  userId?: string | null;
  alunoNome: string;
  dataIso: string;
  pesoKg: number;
  percentualGordura: number;
  massaGordaKg: number;
  massaMagraKg: number;
  massaMuscularKg: number;
  aguaCorporalPct: number;
  gorduraVisceral: number;
  tmbKcal: number;
  observacoesTreinador?: string;
  registradoPor: 'aluno' | 'treinador';
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(avaliacoesBioimpedancia)
    .values({
      clientKey: input.clientKey,
      userId: toUuidOrNull(input.userId ?? input.clientKey),
      alunoNome: input.alunoNome,
      dataIso: input.dataIso,
      pesoKg: input.pesoKg,
      percentualGordura: input.percentualGordura,
      massaGordaKg: input.massaGordaKg,
      massaMagraKg: input.massaMagraKg,
      massaMuscularKg: input.massaMuscularKg,
      aguaCorporalPct: input.aguaCorporalPct,
      gorduraVisceral: input.gorduraVisceral,
      tmbKcal: input.tmbKcal,
      observacoesTreinador: input.observacoesTreinador ?? '',
      registradoPor: input.registradoPor,
    })
    .returning();
  return inserted ?? null;
}

export async function listAvaliacoesBioimpedancia(clientKey?: string, limit = 60) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  if (clientKey) {
    const resolvedUuid = toUuidOrNull(clientKey);
    return db
      .select()
      .from(avaliacoesBioimpedancia)
      .where(
        resolvedUuid
          ? or(
              eq(avaliacoesBioimpedancia.userId, resolvedUuid),
              eq(avaliacoesBioimpedancia.clientKey, clientKey)
            )
          : eq(avaliacoesBioimpedancia.clientKey, clientKey)
      )
      .orderBy(desc(avaliacoesBioimpedancia.dataIso))
      .limit(limit);
  }

  return db
    .select()
    .from(avaliacoesBioimpedancia)
    .orderBy(desc(avaliacoesBioimpedancia.dataIso))
    .limit(limit);
}


export async function saveFotoEvolucao(input: {
  alunoId?: string | null;
  clientKey: string;
  fotoUrl: string;
  angulo: 'Frente' | 'Costas' | 'Perfil';
  pesoKg: number;
  observacao?: string;
  dataRegistro: string;
}) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return null;

  const [inserted] = await db
    .insert(fotosEvolucao)
    .values({
      alunoId: toUuidOrNull(input.alunoId ?? input.clientKey),
      clientKey: input.clientKey,
      fotoUrl: input.fotoUrl,
      angulo: input.angulo,
      pesoKg: input.pesoKg,
      observacao: input.observacao ?? '',
      dataRegistro: input.dataRegistro,
    })
    .returning();
  return inserted ?? null;
}

export async function listFotosEvolucao(clientKey: string, limit = 80) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return [];

  const resolvedUuid = toUuidOrNull(clientKey);
  return db
    .select()
    .from(fotosEvolucao)
    .where(
      resolvedUuid
        ? or(eq(fotosEvolucao.alunoId, resolvedUuid), eq(fotosEvolucao.clientKey, clientKey))
        : eq(fotosEvolucao.clientKey, clientKey)
    )
    .orderBy(desc(fotosEvolucao.dataRegistro), desc(fotosEvolucao.createdAt))
    .limit(limit);
}

export async function deleteFotoEvolucao(id: number, ownerClientKey: string, isTrainer = false) {
  const ready = await ensureDatabaseSchema();
  const db = getDb();
  if (!ready || !db) return false;

  if (isTrainer) {
    await db.delete(fotosEvolucao).where(eq(fotosEvolucao.id, id));
    return true;
  }

  const resolvedUuid = toUuidOrNull(ownerClientKey);
  await db
    .delete(fotosEvolucao)
    .where(
      and(
        eq(fotosEvolucao.id, id),
        resolvedUuid
          ? or(eq(fotosEvolucao.alunoId, resolvedUuid), eq(fotosEvolucao.clientKey, ownerClientKey))
          : eq(fotosEvolucao.clientKey, ownerClientKey)
      )
    );
  return true;
}
