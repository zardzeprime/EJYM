import express, { type Express } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { checkDatabaseConnection } from './src/db/index.ts';
import {
  createLead,
  createNotificacaoTreinador,
  deleteFotoEvolucao,
  getAlunoByKey,
  insertCuriosidades,
  listAlunosResumo,
  listAvaliacoesBioimpedancia,
  listBibliotecaExercicios,
  listCuriosidades,
  listFichasTreino,
  listFotosEvolucao,
  listHistoricoTreinos,
  listLeads,
  listNotificacoesTreinador,
  listRegistrosPeso,
  listRoteirosSalvos,
  listSolicitacoesTreino,
  markNotificacaoLida,
  saveAvaliacaoBioimpedancia,
  saveFichaTreino,
  saveFotoEvolucao,
  saveHistoricoTreino,
  saveRegistroPeso,
  saveRoteiro,
  saveSolicitacaoTreino,
  upsertAluno,
  upsertBibliotecaExercicio,
} from './src/db/repository.ts';
import { EXERCISE_LIBRARY, getDefaultGifForMuscleGroup } from './src/data/exerciseLibrary.ts';
import { DEFAULT_CURIOSITIES } from './src/data/defaultData.ts';
import {
  createAuthMiddlewares,
  isServerAuthConfigured,
  type AuthenticatedRequest,
  type AuthMiddlewareOptions,
} from './src/middleware/auth.ts';
import type { UserRole } from './src/types/app.ts';

dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

// Cache em memória das curiosidades e exercícios customizados quando o Supabase está em fallback offline
let memoryCuriosities = [...DEFAULT_CURIOSITIES];
let lastMemoryGenerationAt = Date.now() - 86400_000;
const memoryCustomExercises: Array<(typeof EXERCISE_LIBRARY)[number]> = [];

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function safeParseJsonArray<T = unknown>(raw: string | null | undefined): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

interface GeneratedCuriosity {
  titulo: string;
  categoria: string;
  resumo: string;
  conteudoCompleto: string;
  fonteCientifica: string;
  geradoPor: 'gemini' | 'curadoria_ej';
}

const FALLBACK_GENERATED_POOL: GeneratedCuriosity[] = [
  {
    titulo: 'Treinar em maior amplitude alongada potencializa o ganho muscular',
    categoria: 'Biomecânica',
    resumo:
      'A porção alongada do movimento gera alta tensão passiva e ativa, acelerando adaptações hipertróficas.',
    conteudoCompleto:
      'Revisões recentes em ciência do treinamento demonstram que exercícios que desafiam o músculo em posição alongada — como a cadeira flexora sentada para isquiotibiais, o tríceps francês acima da cabeça e a rosca inclinada no banco 45° — produzem ganhos superiores de hipertrofia.\n\nNa prática: priorize amplitude segura e controlada em vez de encurtar o movimento para colocar excesso de peso.',
    fonteCientifica: 'Wolf et al., Sports Medicine — Stretch-Mediated Hypertrophy',
    geradoPor: 'curadoria_ej',
  },
  {
    titulo: 'Fracionar a proteína em 3 a 5 refeições otimiza a síntese muscular',
    categoria: 'Nutrição',
    resumo:
      'Doses de 0,3g a 0,4g/kg de proteína por refeição atingem o limiar de leucina e mantêm o balanço positivo.',
    conteudoCompleto:
      'Mais importante do que acertar um único horário mágico pós-treino é atingir sua meta diária total de proteína distribuída de maneira equilibrada ao longo do dia.\n\nAlcançar ~25g a 40g de proteína de alto valor biológico por refeição (frango, ovos, peixes, laticínios ou whey) mantém o estímulo de síntese proteica alto ao longo de todas as 24 horas pós-treino.',
    fonteCientifica: 'Schoenfeld & Aragon, JISSN — Protein Distribution Per Meal',
    geradoPor: 'curadoria_ej',
  },
  {
    titulo: 'Como identificar a hora certa de fazer uma semana de Deload',
    categoria: 'Recuperação',
    resumo:
      'Queda de força por 2 sessões seguidas, sono fragmentado e dor articular persistente são sinais claros.',
    conteudoCompleto:
      'Evoluir em musculação não é uma linha reta infinita. A fadiga acumulada no sistema nervoso central e nos tecidos conectivos mascara os ganhos reais de força após 5 a 8 semanas de sobrecarga progressiva.\n\nReduzir o volume em 30% a 40% durante 7 dias mantendo técnica impecável dissipa a fadiga e permite quebrar platôs na semana seguinte.',
    fonteCientifica: 'Pritchard et al., Strength & Conditioning Journal — Tapering & Deload',
    geradoPor: 'curadoria_ej',
  },
];

async function generateThreeCuriositiesWithGemini(): Promise<GeneratedCuriosity[]> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return FALLBACK_GENERATED_POOL;

  const preferredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
  const models = Array.from(
    new Set([preferredModel, 'gemini-flash-latest', 'gemini-flash-lite-latest'])
  );

  const prompt = `Você é o curador científico de Educação Física da EJ Consultoria (app EJYM, fundado por Esdras Oliveira).
Gere exatamente 3 novas curiosidades/dicas práticas e embasadas em fisiologia do exercício, biomecânica, hipertrofia, nutrição esportiva, recuperação ou suplementação.
Regras obrigatórias:
- Português do Brasil, linguagem clara, direta, prática e sem exageros sensacionalistas.
- Cada item deve escolher uma categoria entre: "Hipertrofia", "Nutrição", "Biomecânica", "Recuperação", "Suplementação".
- Retorne EXCLUSIVAMENTE um JSON array válido com 3 objetos no formato:
[
  {
    "titulo": "Título curto e instigante (até 85 caracteres)",
    "categoria": "Hipertrofia",
    "resumo": "Resumo objetivo de 1 a 2 frases (até 180 caracteres)",
    "conteudoCompleto": "Explicação prática e embasada em 2 parágrafos curtos (450 a 750 caracteres) separados por \\n\\n",
    "fonteCientifica": "Referência científica curta (ex: Schoenfeld et al., JSCR)"
  }
]`;

  const ai = new GoogleGenAI({ apiKey });

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.7,
          responseMimeType: 'application/json',
          maxOutputTokens: 1400,
        },
      });

      const raw = response.text?.trim();
      if (!raw) continue;
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
      const parsed = JSON.parse(cleaned) as Array<Record<string, unknown>>;
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.slice(0, 3).map((item) => ({
          titulo: sanitize(item.titulo, 120) || 'Dica Científica EJ Consultoria',
          categoria: sanitize(item.categoria, 40) || 'Hipertrofia',
          resumo: sanitize(item.resumo, 260) || '',
          conteudoCompleto:
            typeof item.conteudoCompleto === 'string'
              ? item.conteudoCompleto.trim().slice(0, 1800)
              : '',
          fonteCientifica:
            sanitize(item.fonteCientifica, 140) || 'Fisiologia do Exercício · EJYM',
          geradoPor: 'gemini' as const,
        }));
      }
    } catch (error) {
      console.warn(`[Gemini Curiosidades] Modelo ${model} falhou:`, error);
    }
  }

  return FALLBACK_GENERATED_POOL;
}

function isOriginAllowed(origin: string | undefined): boolean {
  if (!origin) return true;
  const configured = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (configured.includes(origin)) return true;

  // Permite domínio oficial de produção + localhost (Web dev + Capacitor Android/iOS)
  if (origin === 'https://ejconsultoria.vercel.app') return true;
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$|^capacitor:\/\/localhost$/i.test(
    origin
  );
}

export interface CreateAppOptions {
  authOptions?: AuthMiddlewareOptions;
}

export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '6mb' }));
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400) {
        res.status(400).json({ error: 'Corpo JSON inválido.' });
        return;
      }
      next(err);
    }
  );

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin && isOriginAllowed(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else if (!origin) {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  const { requireAuth, requireTrainer } = createAuthMiddlewares({
    lookupDbRole: async (userId: string): Promise<UserRole | null> => {
      const aluno = await getAlunoByKey(userId);
      return aluno?.role === 'PROFISSIONAL' ? 'PROFISSIONAL' : null;
    },
    ...options.authOptions,
  });

  // ===================== ROTAS PÚBLICAS (HEALTH & CATÁLOGOS PÚBLICOS) =====================
  app.get('/api/health', async (_req, res) => {
    const dbStatus = await checkDatabaseConnection();
    res.json({
      ok: true,
      app: 'EJYM by EJ Consultoria V6',
      database: dbStatus.connected ? 'supabase-connected' : 'local-fallback',
      auth: isServerAuthConfigured(options.authOptions?.supabaseUrl)
        ? 'supabase-jwks'
        : 'unconfigured',
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/biblioteca', async (_req, res) => {
    try {
      const rows = await listBibliotecaExercicios();
      if (rows.length > 0) {
        const merged = new Map<string, Record<string, unknown>>();
        for (const seed of EXERCISE_LIBRARY) merged.set(seed.id, seed as unknown as Record<string, unknown>);
        for (const r of rows) merged.set(r.id, r as unknown as Record<string, unknown>);
        for (const mem of memoryCustomExercises) merged.set(mem.id, mem as unknown as Record<string, unknown>);
        res.json({ exercises: Array.from(merged.values()), source: 'supabase' });
        return;
      }
    } catch (error) {
      console.error('[API] GET /api/biblioteca failed:', error);
    }
    const mergedSeed = new Map<string, (typeof EXERCISE_LIBRARY)[number]>();
    for (const seed of EXERCISE_LIBRARY) mergedSeed.set(seed.id, seed);
    for (const mem of memoryCustomExercises) mergedSeed.set(mem.id, mem);
    res.json({ exercises: Array.from(mergedSeed.values()), source: 'seed' });
  });

  // Cadastro contínuo de novos exercícios na biblioteca (exclusivo Treinador/PROFISSIONAL)
  app.post(
    '/api/biblioteca',
    requireAuth,
    requireTrainer,
    async (req: AuthenticatedRequest, res) => {
      const nomePt = sanitize(req.body?.nomePt, 120);
      const grupoMuscular = sanitize(req.body?.grupoMuscular, 60) || 'Personalizado';
      const musculoPrimario = sanitize(req.body?.musculoPrimario, 100) || grupoMuscular;
      const equipamento = sanitize(req.body?.equipamento, 80) || 'Livre';
      const rawGif = typeof req.body?.gifUrl === 'string' ? req.body.gifUrl.trim() : '';
      const isAllowedMedia =
        /^https?:\/\/.+/i.test(rawGif) ||
        /^data:(image\/(gif|webp|png|jpeg)|video\/(mp4|webm));base64,[a-zA-Z0-9+/=]+$/i.test(rawGif);
      const gifUrl =
        isAllowedMedia && rawGif.length <= 3_500_000
          ? rawGif
          : getDefaultGifForMuscleGroup(grupoMuscular);

      const explicacaoPratica =
        typeof req.body?.explicacaoPratica === 'string'
          ? req.body.explicacaoPratica.trim().slice(0, 1200)
          : '';
      const biomecanicaTecnica =
        typeof req.body?.biomecanicaTecnica === 'string'
          ? req.body.biomecanicaTecnica.trim().slice(0, 1200)
          : '';

      if (!nomePt) {
        res.status(400).json({ error: 'Nome do exercício é obrigatório.' });
        return;
      }

      const slugBase = nomePt
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 48);
      const id = sanitize(req.body?.id, 64) || `custom-${slugBase || 'ex'}-${Date.now().toString(36)}`;

      const parseList = (raw: unknown): string[] => {
        if (Array.isArray(raw)) {
          return raw
            .map((s) => sanitize(String(s), 160))
            .filter(Boolean)
            .slice(0, 8);
        }
        if (typeof raw === 'string') {
          return raw
            .split(/[\n,;]+/)
            .map((s) => sanitize(s, 160))
            .filter(Boolean)
            .slice(0, 8);
        }
        return [];
      };

      const item = {
        id,
        nomePt,
        grupoMuscular,
        musculoPrimario,
        musculosSecundarios: parseList(req.body?.musculosSecundarios),
        equipamento,
        gifUrl,
        mediaType:
          /\.(mp4|webm)(\?|$)/i.test(gifUrl) || gifUrl.startsWith('data:video/')
            ? ('video' as const)
            : ('gif' as const),
        explicacaoPratica:
          explicacaoPratica ||
          'Estabilize a postura, controle a fase excêntrica em 2 a 3 segundos e execute o movimento com amplitude segura.',
        biomecanicaTecnica:
          biomecanicaTecnica ||
          `Recrutamento direcionado para ${musculoPrimario}, com controle articular contínuo e estabilização isométrica do core.`,
        instrucoesExecucao: parseList(req.body?.instrucoesExecucao),
        dicasPostura: parseList(req.body?.dicasPostura),
        errosComuns: parseList(req.body?.errosComuns),
        createdBy: 'treinador' as const,
      };

      const existingIdx = memoryCustomExercises.findIndex((e) => e.id === item.id);
      if (existingIdx >= 0) {
        memoryCustomExercises[existingIdx] = item;
      } else {
        memoryCustomExercises.unshift(item);
      }

      try {
        const saved = await upsertBibliotecaExercicio(item);
        res.status(201).json({ synced: Boolean(saved), exercise: item });
      } catch (error) {
        console.error('[API] POST /api/biblioteca failed:', error);
        res.status(201).json({ synced: false, exercise: item });
      }
    }
  );

  app.get('/api/curiosidades', async (_req, res) => {
    try {
      let dbRows = await listCuriosidades(30);
      const dbConnected = (await checkDatabaseConnection()).connected;

      if (dbConnected) {
        const latestDate = dbRows[0]?.criadoEm ? new Date(dbRows[0].criadoEm).getTime() : 0;
        const needsRefresh = dbRows.length === 0 || Date.now() - latestDate >= THREE_DAYS_MS;

        if (needsRefresh) {
          const generated = await generateThreeCuriositiesWithGemini();
          await insertCuriosidades(generated);
          dbRows = await listCuriosidades(30);
        }

        res.json({
          curiosidades: dbRows.map((r) => ({
            id: String(r.id),
            titulo: r.titulo,
            categoria: r.categoria,
            resumo: r.resumo,
            conteudoCompleto: r.conteudoCompleto,
            fonteCientifica: r.fonteCientifica,
            criadoEm: new Date(r.criadoEm).toISOString(),
            geradoPor: r.geradoPor,
          })),
          autoGenerated: needsRefresh,
          synced: true,
        });
        return;
      }
    } catch (error) {
      console.error('[API] GET /api/curiosidades failed:', error);
    }

    const needsMemRefresh = Date.now() - lastMemoryGenerationAt >= THREE_DAYS_MS;
    if (needsMemRefresh) {
      const fresh = await generateThreeCuriositiesWithGemini();
      const stamped = fresh.map((item, idx) => ({
        ...item,
        id: `cur-auto-${Date.now()}-${idx}`,
        criadoEm: new Date().toISOString(),
      }));
      memoryCuriosities = [...stamped, ...memoryCuriosities].slice(0, 30);
      lastMemoryGenerationAt = Date.now();
    }

    res.json({
      curiosidades: memoryCuriosities,
      autoGenerated: needsMemRefresh,
      synced: false,
    });
  });

  // ===================== ROTAS PROTEGIDAS DE ALUNO (JWT OBRIGATÓRIO + ISOLAMENTO POR USER_ID) =====================
  app.get('/api/alunos/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    try {
      const aluno = await getAlunoByKey(auth.userId);
      res.json({ aluno, role: auth.role, userId: auth.userId });
    } catch {
      res.json({ aluno: null, role: auth.role, userId: auth.userId });
    }
  });

  app.get('/api/alunos/:clientKey', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const requestedKey = sanitize(req.params.clientKey, 64);
    if (requestedKey !== auth.userId && auth.role !== 'PROFISSIONAL') {
      res.status(403).json({
        error: 'Acesso negado: você só pode consultar o seu próprio perfil.',
      });
      return;
    }
    try {
      const aluno = await getAlunoByKey(requestedKey || auth.userId);
      res.json({ aluno });
    } catch {
      res.json({ aluno: null });
    }
  });

  app.post('/api/alunos', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    // Sempre usa o `sub` do JWT verificado — bloqueia spoofing de clientKey e escalação de role!
    try {
      const rawDiag = req.body?.diagnostic ?? req.body?.diagnosticoOnboarding;
      const cleanDiag =
        rawDiag && typeof rawDiag === 'object'
          ? {
              frequenciaSemanal: Math.min(
                7,
                Math.max(1, Number(rawDiag.frequenciaSemanal) || 4)
              ),
              tempoPorSessao: sanitize(rawDiag.tempoPorSessao, 40) || '45–60 min',
              hidratacao: sanitize(rawDiag.hidratacao, 100),
              alimentacao: sanitize(rawDiag.alimentacao, 120),
              objetivoFisico: sanitize(rawDiag.objetivoFisico, 80),
              conscienciaCorpoMente: sanitize(rawDiag.conscienciaCorpoMente, 160),
              compromissoMudanca: sanitize(rawDiag.compromissoMudanca, 160),
              completedAt:
                sanitize(rawDiag.completedAt, 40) || new Date().toISOString(),
            }
          : undefined;

      const saved = await upsertAluno({
        clientKey: auth.userId,
        userId: auth.userId,
        nome: sanitize(req.body?.displayName || req.body?.nome, 80) || 'Atleta EJYM',
        email: auth.email || sanitize(req.body?.email, 120).toLowerCase(),
        whatsapp: sanitize(req.body?.whatsapp, 25).replace(/\D/g, ''),
        photoUrl:
          typeof req.body?.photoUrl === 'string'
            ? sanitize(req.body.photoUrl, 500)
            : undefined,
        authProvider:
          typeof auth.claims.app_metadata?.provider === 'string'
            ? auth.claims.app_metadata.provider
            : 'email',
        role: auth.role,
        statusConsultoria:
          req.body?.consultancyStatus === 'ativo_ej' ? 'ativo_ej' : 'plano_livre',
        objetivo:
          sanitize(req.body?.goal || req.body?.objetivo, 140) || 'Hipertrofia',
        sexo: req.body?.sex === 'feminino' ? 'feminino' : 'masculino',
        idade: Math.max(12, Math.min(99, Number(req.body?.age) || 26)),
        alturaCm: Number(req.body?.heightCm) || 176,
        pesoAtualKg: Number(req.body?.currentWeightKg) || 78.4,
        pesoMetaKg: Number(req.body?.targetWeightKg) || 75.5,
        nivelAtividade: sanitize(req.body?.activityLevel, 24) || 'moderado',
        metaSemanalDias: Math.min(7, Math.max(1, Number(req.body?.weeklyGoalDays) || 5)),
        planoAtivo: sanitize(req.body?.activePlanName, 120) || 'Plano Livre',
        diagnosticoConcluido:
          typeof req.body?.onboardingCompleted === 'boolean'
            ? req.body.onboardingCompleted
            : Boolean(cleanDiag),
        diagnosticoOnboarding: cleanDiag,
        metaProteinaMinG: Number(req.body?.dailyProteinMinG) || undefined,
        metaProteinaMaxG: Number(req.body?.dailyProteinMaxG) || undefined,
        metaCreatinaG: Number(req.body?.dailyCreatineG) || undefined,
        metaAguaMl: Number(req.body?.dailyWaterMl) || undefined,
        metaCalorias: Number(req.body?.dailyCaloriesTarget) || undefined,
      });
      res.status(201).json({ synced: Boolean(saved), aluno: saved });
    } catch (error) {
      console.error('[API] POST /api/alunos failed:', error);
      res.status(202).json({ synced: false, aluno: null });
    }
  });

  // ===================== FICHAS DE TREINO INFINITAS (PROTEGIDO) =====================
  app.get('/api/fichas', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const queryKey = sanitize(req.query.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL' && queryKey ? queryKey : auth.userId;
    try {
      const rows = await listFichasTreino(targetKey);
      res.json({
        fichas: rows.map((r) => ({
          id: `div-db-${r.id}`,
          code: r.codigo,
          title: r.titulo,
          category: r.categoria || 'Personalizado',
          focus: r.foco,
          estimatedMinutes: r.duracaoMin,
          prescribedBy: r.prescritoPor,
          origin:
            r.origem === 'ej_consultoria' || r.origem === 'terceiros'
              ? r.origem
              : 'proprio',
          exercises: safeParseJsonArray(r.exerciciosJson),
        })),
        synced: true,
      });
    } catch {
      res.json({ fichas: [], synced: false });
    }
  });

  app.post('/api/fichas', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const bodyKey = sanitize(req.body?.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL' && bodyKey ? bodyKey : auth.userId;
    try {
      const saved = await saveFichaTreino({
        clientKey: targetKey,
        userId: targetKey,
        codigo: sanitize(req.body?.code || req.body?.codigo, 32) || 'A',
        titulo: sanitize(req.body?.title || req.body?.titulo, 120) || 'Ficha EJYM',
        categoria: sanitize(req.body?.category || req.body?.categoria, 60) || 'Personalizado',
        foco: sanitize(req.body?.focus || req.body?.foco, 120) || 'Hipertrofia',
        duracaoMin: Math.max(10, Number(req.body?.estimatedMinutes) || 55),
        prescritoPor:
          sanitize(req.body?.prescribedBy, 120) || 'Esdras Oliveira · EJ Consultoria',
        origem: sanitize(req.body?.origin, 32) || 'proprio',
        exerciciosJson: JSON.stringify(
          Array.isArray(req.body?.exercises) ? req.body.exercises : []
        ),
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/fichas failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== HISTÓRICO DE TREINOS (PROTEGIDO) =====================
  app.get('/api/historico', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const queryKey = sanitize(req.query.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL' && queryKey ? queryKey : auth.userId;
    try {
      const rows = await listHistoricoTreinos(targetKey, 60);
      res.json({
        historico: rows.map((r) => ({
          id: String(r.id),
          divisionId: `div-${r.fichaCodigo.toLowerCase()}`,
          divisionCode: r.fichaCodigo,
          divisionTitle: r.fichaTitulo,
          dateIso: r.dataIso,
          completedAt: new Date(r.createdAt).toISOString(),
          durationSeconds: r.duracaoSegundos,
          durationMinutes: r.duracaoMin,
          completedSets: r.seriesConcluidas,
          totalSets: r.totalSeries,
          totalVolumeKg: r.volumeTotalKg,
          notes: r.observacoes || undefined,
          exerciseSnapshots: safeParseJsonArray(r.exerciciosSnapshotJson),
          synced: true,
        })),
        synced: true,
      });
    } catch {
      res.json({ historico: [], synced: false });
    }
  });

  app.post('/api/historico', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const alunoNome = sanitize(req.body?.alunoNome, 80) || 'Atleta EJYM';
    const alunoWhatsapp = sanitize(req.body?.alunoWhatsapp, 25).replace(/\D/g, '');
    const fichaCodigo = sanitize(req.body?.divisionCode, 8) || 'A';
    const fichaTitulo = sanitize(req.body?.divisionTitle, 120) || 'Treino EJYM';
    const dataIso = sanitize(req.body?.dateIso, 20) || new Date().toISOString().slice(0, 10);
    const duracaoSegundos = Math.max(60, Number(req.body?.durationSeconds) || 3000);
    const duracaoMin = Math.max(1, Math.round(duracaoSegundos / 60));
    const seriesConcluidas = Math.max(0, Number(req.body?.completedSets) || 0);
    const totalSeries = Math.max(
      seriesConcluidas,
      Number(req.body?.totalSets) || seriesConcluidas
    );
    const volumeTotalKg = Math.max(0, Number(req.body?.totalVolumeKg) || 0);
    const observacoes = sanitize(req.body?.notes, 400);
    const snapshots = Array.isArray(req.body?.exerciseSnapshots)
      ? req.body.exerciseSnapshots
      : [];

    const topLoads = snapshots
      .slice(0, 2)
      .map(
        (s: Record<string, unknown>) =>
          `${String(s.exerciseName || '').split(' ').slice(0, 2).join(' ')}: ${Number(s.maxLoadKg || 0)}kg`
      )
      .join(' · ');

    const notifMsg = `${alunoNome} finalizou o Treino ${fichaCodigo} em ${duracaoMin} min${topLoads ? ` — ${topLoads}` : ''}`;

    try {
      const saved = await saveHistoricoTreino({
        clientKey: auth.userId,
        userId: auth.userId,
        fichaCodigo,
        fichaTitulo,
        dataIso,
        duracaoSegundos,
        duracaoMin,
        seriesConcluidas,
        totalSeries,
        volumeTotalKg,
        observacoes,
        exerciciosSnapshotJson: JSON.stringify(snapshots),
      });

      await createNotificacaoTreinador({
        userId: auth.userId,
        alunoNome,
        alunoWhatsapp,
        fichaCodigo,
        fichaTitulo,
        duracaoMin,
        volumeTotalKg,
        resumoCargas: topLoads,
        mensagem: notifMsg,
      });

      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/historico failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== SOLICITAÇÕES DE TREINO (ISOLADO POR ALUNO / TOTAL PARA TREINADOR) =====================
  app.get('/api/solicitacoes', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    try {
      const rows =
        auth.role === 'PROFISSIONAL'
          ? await listSolicitacoesTreino(40)
          : await listSolicitacoesTreino(40, auth.userId);
      res.json({
        solicitacoes: rows.map((r) => ({
          id: String(r.id),
          clientKey: r.clientKey,
          alunoNome: r.alunoNome,
          whatsapp: r.whatsapp,
          objetivo: r.objetivo,
          nivel: r.nivel,
          diasSemana: r.diasSemana,
          localTreino: r.localTreino,
          lesoes: r.lesoes,
          observacoes: r.observacoes,
          status: r.status,
          createdAt: new Date(r.createdAt).toISOString(),
        })),
        synced: true,
      });
    } catch {
      res.json({ solicitacoes: [], synced: false });
    }
  });

  app.post('/api/solicitacoes', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    try {
      const saved = await saveSolicitacaoTreino({
        clientKey: auth.userId,
        userId: auth.userId,
        alunoNome: sanitize(req.body?.alunoNome, 80) || 'Atleta EJYM',
        whatsapp: sanitize(req.body?.whatsapp, 25).replace(/\D/g, ''),
        objetivo: sanitize(req.body?.objetivo, 80) || 'Hipertrofia',
        nivel: sanitize(req.body?.nivel, 40) || 'Intermediário',
        diasSemana: Math.min(7, Math.max(1, Number(req.body?.diasSemana) || 4)),
        localTreino: sanitize(req.body?.localTreino, 60) || 'Academia completa',
        lesoes: sanitize(req.body?.lesoes, 300),
        observacoes: sanitize(req.body?.observacoes, 500),
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/solicitacoes failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== ROTEIROS & LEADS (PROTEGIDOS) =====================
  app.get('/api/roteiros', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    try {
      const rows =
        auth.role === 'PROFISSIONAL'
          ? await listRoteirosSalvos(40)
          : await listRoteirosSalvos(40, auth.userId);
      res.json({ roteiros: rows, synced: true });
    } catch {
      res.json({ roteiros: [], synced: false });
    }
  });

  app.post('/api/roteiros', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const titulo = sanitize(req.body?.titulo, 140) || 'Protocolo EJYM';
    const categoria = sanitize(req.body?.categoria, 48) || 'Periodização';
    const conteudo = sanitize(req.body?.conteudo, 3000);
    const origem = sanitize(req.body?.origem, 48) || 'app_egym';

    if (!conteudo) {
      res.status(400).json({ error: 'Conteúdo é obrigatório.' });
      return;
    }

    try {
      const saved = await saveRoteiro({
        clientKey: auth.userId,
        userId: auth.userId,
        titulo,
        categoria,
        conteudo,
        origem,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch {
      res.status(202).json({ synced: false, id: null });
    }
  });

  app.post('/api/leads', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const nome = sanitize(req.body?.clientName || req.body?.nome, 100) || 'Atleta EJYM';
    const mensagem = sanitize(req.body?.goalSummary || req.body?.mensagem, 600);
    const categoria =
      sanitize(req.body?.serviceCategory || req.body?.categoria, 64) ||
      'consultoria_treino';
    const origem = sanitize(req.body?.source || req.body?.origem, 48) || 'app_egym';
    const whatsapp = sanitize(req.body?.whatsapp, 32);
    const email = auth.email || sanitize(req.body?.email, 120);

    if (!mensagem) {
      res.status(400).json({ error: 'Resumo do objetivo é obrigatório.' });
      return;
    }

    try {
      const saved = await createLead({
        nome,
        whatsapp,
        email,
        categoria,
        origem,
        mensagem,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch {
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== REGISTROS DE PESO CORPORAL (PROTEGIDO) =====================
  app.get('/api/peso', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const queryKey = sanitize(req.query.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL' && queryKey ? queryKey : auth.userId;
    try {
      const rows = await listRegistrosPeso(targetKey, 90);
      res.json({
        registros: rows.map((r) => ({
          id: String(r.id),
          dateIso: r.dataIso,
          weightKg: r.pesoKg,
          note: r.observacao || undefined,
          synced: true,
        })),
        synced: true,
      });
    } catch {
      res.json({ registros: [], synced: false });
    }
  });

  app.post('/api/peso', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const targetKey =
      auth.role === 'PROFISSIONAL' && sanitize(req.body?.targetClientKey, 64)
        ? sanitize(req.body?.targetClientKey, 64)
        : auth.userId;
    const pesoKg = Number(req.body?.weightKg ?? req.body?.pesoKg);
    if (!Number.isFinite(pesoKg) || pesoKg < 25 || pesoKg > 280) {
      res.status(400).json({ error: 'Peso corporal inválido.' });
      return;
    }
    const dataIso =
      sanitize(req.body?.dateIso || req.body?.dataIso, 20) ||
      new Date().toISOString().slice(0, 10);
    const observacao = sanitize(req.body?.note || req.body?.observacao, 200);

    try {
      const saved = await saveRegistroPeso({
        clientKey: targetKey,
        userId: targetKey,
        dataIso,
        pesoKg: Number(pesoKg.toFixed(1)),
        observacao,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/peso failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== AVALIAÇÕES DE BIOIMPEDÂNCIA (ALUNO & TREINADOR) =====================
  app.get('/api/bioimpedancia', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const queryKey = sanitize(req.query.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL'
        ? queryKey === 'all'
          ? undefined
          : queryKey || auth.userId
        : auth.userId;
    try {
      const rows = await listAvaliacoesBioimpedancia(targetKey, 60);
      res.json({
        avaliacoes: rows.map((r) => ({
          id: String(r.id),
          clientKey: r.clientKey,
          alunoNome: r.alunoNome,
          dateIso: r.dataIso,
          weightKg: r.pesoKg,
          bodyFatPct: r.percentualGordura,
          fatMassKg: r.massaGordaKg,
          leanMassKg: r.massaMagraKg,
          skeletalMuscleKg: r.massaMuscularKg,
          bodyWaterPct: r.aguaCorporalPct,
          visceralFat: r.gorduraVisceral,
          bmrKcal: r.tmbKcal,
          trainerNotes: r.observacoesTreinador || undefined,
          recordedBy: r.registradoPor === 'treinador' ? 'treinador' : 'aluno',
          createdAt: new Date(r.createdAt).toISOString(),
          synced: true,
        })),
        synced: true,
      });
    } catch {
      res.json({ avaliacoes: [], synced: false });
    }
  });

  app.post('/api/bioimpedancia', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const isTrainer = auth.role === 'PROFISSIONAL';
    const requestedTarget = sanitize(req.body?.targetClientKey || req.body?.clientKey, 64);
    const targetKey = isTrainer && requestedTarget ? requestedTarget : auth.userId;

    const pesoKg = Number(req.body?.weightKg ?? req.body?.pesoKg);
    const bodyFatPct = Number(req.body?.bodyFatPct ?? req.body?.percentualGordura);
    if (!Number.isFinite(pesoKg) || pesoKg < 25 || pesoKg > 280) {
      res.status(400).json({ error: 'Peso da avaliação inválido.' });
      return;
    }
    if (!Number.isFinite(bodyFatPct) || bodyFatPct < 2 || bodyFatPct > 70) {
      res.status(400).json({ error: 'Percentual de gordura inválido.' });
      return;
    }

    const computedFatMass = Number(((pesoKg * bodyFatPct) / 100).toFixed(1));
    const computedLeanMass = Number((pesoKg - computedFatMass).toFixed(1));
    const fatMassKg = Number(req.body?.fatMassKg) || computedFatMass;
    const leanMassKg = Number(req.body?.leanMassKg) || computedLeanMass;
    const skeletalMuscleKg =
      Number(req.body?.skeletalMuscleKg) || Number((leanMassKg * 0.56).toFixed(1));
    const bodyWaterPct = Number(req.body?.bodyWaterPct) || 58;
    const visceralFat = Number(req.body?.visceralFat) || 0;
    const bmrKcal = Math.max(0, Math.round(Number(req.body?.bmrKcal) || 0));

    try {
      const saved = await saveAvaliacaoBioimpedancia({
        clientKey: targetKey,
        userId: targetKey,
        alunoNome: sanitize(req.body?.alunoNome, 80) || 'Atleta EJYM',
        dataIso:
          sanitize(req.body?.dateIso || req.body?.dataIso, 20) ||
          new Date().toISOString().slice(0, 10),
        pesoKg: Number(pesoKg.toFixed(1)),
        percentualGordura: Number(bodyFatPct.toFixed(1)),
        massaGordaKg: Number(fatMassKg.toFixed(1)),
        massaMagraKg: Number(leanMassKg.toFixed(1)),
        massaMuscularKg: Number(skeletalMuscleKg.toFixed(1)),
        aguaCorporalPct: Number(bodyWaterPct.toFixed(1)),
        gorduraVisceral: Number(visceralFat.toFixed(1)),
        tmbKcal: bmrKcal,
        observacoesTreinador: sanitize(req.body?.trainerNotes || req.body?.observacoesTreinador, 500),
        registradoPor: isTrainer && req.body?.recordedBy === 'treinador' ? 'treinador' : 'aluno',
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/bioimpedancia failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // ===================== EVOLUÇÃO VISUAL POR FOTOS (PROTEGIDO) =====================
  app.get('/api/fotos-evolucao', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const queryKey = sanitize(req.query.clientKey, 64);
    const targetKey =
      auth.role === 'PROFISSIONAL' && queryKey ? queryKey : auth.userId;
    try {
      const rows = await listFotosEvolucao(targetKey, 80);
      res.json({
        fotos: rows.map((r) => ({
          id: String(r.id),
          alunoId: r.alunoId ?? r.clientKey,
          fotoUrl: r.fotoUrl,
          angulo:
            r.angulo === 'Costas' || r.angulo === 'Perfil' ? r.angulo : 'Frente',
          pesoKg: r.pesoKg,
          observacao: r.observacao || undefined,
          dataRegistro: r.dataRegistro,
          createdAt: new Date(r.createdAt).toISOString(),
          synced: true,
        })),
        synced: true,
      });
    } catch {
      res.json({ fotos: [], synced: false });
    }
  });

  app.post('/api/fotos-evolucao', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const rawUrl = typeof req.body?.fotoUrl === 'string' ? req.body.fotoUrl.trim() : '';
    const isAllowedPhoto =
      /^https?:\/\/.+/i.test(rawUrl) ||
      /^data:image\/(jpeg|jpg|png|webp);base64,[a-zA-Z0-9+/=]+$/i.test(rawUrl);

    if (!isAllowedPhoto || rawUrl.length > 3_500_000) {
      res.status(400).json({ error: 'Foto inválida ou acima do tamanho permitido.' });
      return;
    }

    const pesoKg = Number(req.body?.pesoKg);
    if (!Number.isFinite(pesoKg) || pesoKg < 25 || pesoKg > 280) {
      res.status(400).json({ error: 'Peso corporal inválido.' });
      return;
    }

    const rawAngle = sanitize(req.body?.angulo, 20);
    const angulo: 'Frente' | 'Costas' | 'Perfil' =
      rawAngle === 'Costas' || rawAngle === 'Perfil' ? rawAngle : 'Frente';
    const dataRegistro =
      sanitize(req.body?.dataRegistro, 20) || new Date().toISOString().slice(0, 10);
    const observacao = sanitize(req.body?.observacao, 240);

    try {
      const saved = await saveFotoEvolucao({
        alunoId: auth.userId,
        clientKey: auth.userId,
        fotoUrl: rawUrl,
        angulo,
        pesoKg: Number(pesoKg.toFixed(1)),
        observacao,
        dataRegistro,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved ? String(saved.id) : null });
    } catch (error) {
      console.error('[API] POST /api/fotos-evolucao failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  app.delete('/api/fotos-evolucao/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const auth = req.auth!;
    const id = Number.parseInt(String(req.params.id), 10);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'ID de foto inválido.' });
      return;
    }
    try {
      const ok = await deleteFotoEvolucao(id, auth.userId, auth.role === 'PROFISSIONAL');
      res.json({ ok });
    } catch {
      res.json({ ok: false });
    }
  });

  // ===================== ROTAS EXCLUSIVAS DO TREINADOR (requireAuth + requireTrainer) =====================
  app.get(
    '/api/alunos',
    requireAuth,
    requireTrainer,
    async (_req: AuthenticatedRequest, res) => {
      try {
        const rows = await listAlunosResumo(100);
        res.json({ alunos: rows, synced: true });
      } catch {
        res.json({ alunos: [], synced: false });
      }
    }
  );

  app.get(
    '/api/notificacoes',
    requireAuth,
    requireTrainer,
    async (_req: AuthenticatedRequest, res) => {
      try {
        const rows = await listNotificacoesTreinador(40);
        res.json({
          notificacoes: rows.map((r) => ({
            id: String(r.id),
            alunoNome: r.alunoNome,
            alunoWhatsapp: r.alunoWhatsapp,
            fichaCodigo: r.fichaCodigo,
            fichaTitulo: r.fichaTitulo,
            duracaoMin: r.duracaoMin,
            volumeTotalKg: r.volumeTotalKg,
            resumoCargas: r.resumoCargas,
            mensagem: r.mensagem,
            lida: r.lida,
            createdAt: new Date(r.createdAt).toISOString(),
          })),
          synced: true,
        });
      } catch {
        res.json({ notificacoes: [], synced: false });
      }
    }
  );

  app.post(
    '/api/notificacoes/:id/read',
    requireAuth,
    requireTrainer,
    async (req: AuthenticatedRequest, res) => {
      const id = Number.parseInt(String(req.params.id), 10);
      if (!Number.isInteger(id)) {
        res.status(400).json({ error: 'ID inválido' });
        return;
      }
      try {
        const ok = await markNotificacaoLida(id);
        res.json({ ok });
      } catch {
        res.json({ ok: false });
      }
    }
  );

  app.get(
    '/api/leads',
    requireAuth,
    requireTrainer,
    async (_req: AuthenticatedRequest, res) => {
      try {
        const rows = await listLeads(40);
        res.json({ leads: rows, synced: true });
      } catch {
        res.json({ leads: [], synced: false });
      }
    }
  );

  app.post(
    '/api/curiosidades/generate',
    requireAuth,
    requireTrainer,
    async (_req: AuthenticatedRequest, res) => {
      try {
        const generated = await generateThreeCuriositiesWithGemini();
        const inserted = await insertCuriosidades(generated);
        const nowIso = new Date().toISOString();

        if (inserted.length > 0) {
          res.status(201).json({
            synced: true,
            curiosidades: inserted.map((r) => ({
              id: String(r.id),
              titulo: r.titulo,
              categoria: r.categoria,
              resumo: r.resumo,
              conteudoCompleto: r.conteudoCompleto,
              fonteCientifica: r.fonteCientifica,
              criadoEm: new Date(r.criadoEm).toISOString(),
              geradoPor: r.geradoPor,
            })),
          });
          return;
        }

        const localItems = generated.map((item, idx) => ({
          ...item,
          id: `cur-gen-${Date.now()}-${idx}`,
          criadoEm: nowIso,
        }));
        memoryCuriosities = [...localItems, ...memoryCuriosities].slice(0, 30);
        lastMemoryGenerationAt = Date.now();
        res.status(201).json({ synced: false, curiosidades: localItems });
      } catch (error) {
        console.error('[API] POST /api/curiosidades/generate failed:', error);
        res.status(500).json({ error: 'Não foi possível gerar novas curiosidades agora.' });
      }
    }
  );

  app.post(
    '/api/curiosidades',
    requireAuth,
    requireTrainer,
    async (req: AuthenticatedRequest, res) => {
      const titulo = sanitize(req.body?.titulo, 120);
      const categoria = sanitize(req.body?.categoria, 40) || 'Hipertrofia';
      const resumo = sanitize(req.body?.resumo, 260);
      const conteudoCompleto =
        typeof req.body?.conteudoCompleto === 'string'
          ? req.body.conteudoCompleto.trim().slice(0, 2000)
          : '';
      const fonteCientifica =
        sanitize(req.body?.fonteCientifica, 140) || 'Esdras Oliveira · EJ Consultoria';

      if (!titulo || !conteudoCompleto) {
        res.status(400).json({ error: 'Título e conteúdo completo são obrigatórios.' });
        return;
      }

      const item = {
        titulo,
        categoria,
        resumo: resumo || conteudoCompleto.slice(0, 160),
        conteudoCompleto,
        fonteCientifica,
        geradoPor: 'treinador' as const,
      };

      try {
        const inserted = await insertCuriosidades([item]);
        if (inserted[0]) {
          res.status(201).json({
            synced: true,
            curiosidade: {
              ...item,
              id: String(inserted[0].id),
              criadoEm: new Date(inserted[0].criadoEm).toISOString(),
            },
          });
          return;
        }
      } catch (error) {
        console.error('[API] POST /api/curiosidades failed:', error);
      }

      const created = {
        ...item,
        id: `cur-man-${Date.now()}`,
        criadoEm: new Date().toISOString(),
      };
      memoryCuriosities = [created, ...memoryCuriosities].slice(0, 30);
      res.status(201).json({ synced: false, curiosidade: created });
    }
  );

  // Qualquer outra rota /api/* inexistente retorna 404 JSON
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Endpoint da API não encontrado.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`[EJYM V6 by EJ Consultoria] running on http://${HOST}:${PORT}`);
  });
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  (process.platform === 'win32'
    ? path.resolve(process.argv[1]).toLowerCase() === path.resolve(__filename).toLowerCase()
    : path.resolve(process.argv[1]) === path.resolve(__filename));

if (isDirectExecution) {
  startServer().catch((err) => {
    console.error('Fatal server error:', err);
    process.exit(1);
  });
}
