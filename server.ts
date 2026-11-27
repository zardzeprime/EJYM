import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { checkDatabaseConnection } from './src/db/index.ts';
import {
  createLead,
  createNotificacaoTreinador,
  findAlunoByCredential,
  getAlunoByKey,
  insertCuriosidades,
  listBibliotecaExercicios,
  listCuriosidades,
  listFichasTreino,
  listHistoricoTreinos,
  listLeads,
  listNotificacoesTreinador,
  listRoteirosSalvos,
  listSolicitacoesTreino,
  markNotificacaoLida,
  saveFichaTreino,
  saveHistoricoTreino,
  saveRoteiro,
  saveSolicitacaoTreino,
  upsertAluno,
} from './src/db/repository.ts';
import { EXERCISE_LIBRARY } from './src/data/exerciseLibrary.ts';
import { DEFAULT_CURIOSITIES } from './src/data/defaultData.ts';

dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

// Cache em memória das curiosidades geradas quando o Supabase ainda não conectou
let memoryCuriosities = [...DEFAULT_CURIOSITIES];
let lastMemoryGenerationAt = Date.now() - 86400_000;

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, expectedHash] = stored.split(':');
  if (!salt || !expectedHash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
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

  const prompt = `Você é o curador científico de Educação Física da EJ Consultoria (app EGYM, fundado por Esdras Oliveira).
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
            sanitize(item.fonteCientifica, 140) || 'Fisiologia do Exercício · EGYM',
          geradoPor: 'gemini' as const,
        }));
      }
    } catch (error) {
      console.warn(`[Gemini Curiosidades] Modelo ${model} falhou:`, error);
    }
  }

  return FALLBACK_GENERATED_POOL;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  const isProduction = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '256kb' }));

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Healthcheck
  app.get('/api/health', async (_req, res) => {
    const dbStatus = await checkDatabaseConnection();
    res.json({
      ok: true,
      app: 'EGYM by EJ Consultoria V2',
      database: dbStatus.connected ? 'supabase-connected' : 'local-fallback',
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  // ===================== AUTH HÍBRIDA (Telefone / Email) =====================
  app.post('/api/auth/register', async (req, res) => {
    const nome = sanitize(req.body?.nome, 80) || 'Atleta EGYM';
    const email = sanitize(req.body?.email, 120).toLowerCase();
    const whatsapp = sanitize(req.body?.whatsapp, 25).replace(/\D/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const provider = sanitize(req.body?.provider, 24) || 'phone';

    if (password.length < 6) {
      res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres.' });
      return;
    }

    const clientKey = `egym-${crypto.randomUUID().slice(0, 12)}`;
    const passwordHash = hashPassword(password);

    try {
      const existing = await findAlunoByCredential(email || undefined, whatsapp || undefined);
      if (existing) {
        res.status(409).json({
          error: 'Já existe uma conta cadastrada com este WhatsApp ou e-mail.',
        });
        return;
      }

      const saved = await upsertAluno({
        clientKey,
        nome,
        email,
        whatsapp,
        passwordHash,
        authProvider: provider,
        role: 'ALUNO',
        objetivo: 'Hipertrofia & Recomposição Corporal',
        alturaCm: 176,
        pesoAtualKg: 78.4,
        pesoMetaKg: 75.5,
        metaSemanalDias: 5,
        planoAtivo: 'Consultoria de Treino & Periodização EJ',
      });

      res.status(201).json({
        synced: Boolean(saved),
        user: {
          userId: saved?.clientKey ?? clientKey,
          displayName: saved?.nome ?? nome,
          email: saved?.email ?? email,
          whatsapp: saved?.whatsapp ?? whatsapp,
          role: saved?.role ?? 'ALUNO',
        },
      });
    } catch (error) {
      console.error('[Auth] register fallback:', error);
      res.status(201).json({
        synced: false,
        user: { userId: clientKey, displayName: nome, email, whatsapp, role: 'ALUNO' },
      });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const email = sanitize(req.body?.email, 120).toLowerCase();
    const whatsapp = sanitize(req.body?.whatsapp, 25).replace(/\D/g, '');
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    try {
      const found = await findAlunoByCredential(email || undefined, whatsapp || undefined);
      if (found) {
        if (found.passwordHash && !verifyPassword(password, found.passwordHash)) {
          res.status(401).json({ error: 'Credenciais inválidas. Confira sua senha.' });
          return;
        }
        res.json({
          synced: true,
          user: {
            userId: found.clientKey,
            displayName: found.nome,
            email: found.email,
            whatsapp: found.whatsapp,
            role: found.role,
          },
        });
        return;
      }
      res.status(404).json({ synced: false, error: 'Conta não encontrada no banco.' });
    } catch (error) {
      console.error('[Auth] login fallback:', error);
      res.status(503).json({ synced: false, error: 'Banco indisponível (use modo local).' });
    }
  });

  // ===================== ALUNOS =====================
  app.get('/api/alunos/:clientKey', async (req, res) => {
    const clientKey = sanitize(req.params.clientKey, 64) || 'egym-aluno-local';
    try {
      const aluno = await getAlunoByKey(clientKey);
      res.json({ aluno });
    } catch {
      res.json({ aluno: null });
    }
  });

  app.post('/api/alunos', async (req, res) => {
    const clientKey =
      sanitize(req.body?.id || req.body?.clientKey, 64) || 'egym-aluno-local';
    try {
      const saved = await upsertAluno({
        clientKey,
        nome: sanitize(req.body?.displayName || req.body?.nome, 80) || 'Atleta EGYM',
        email: sanitize(req.body?.email, 120).toLowerCase(),
        whatsapp: sanitize(req.body?.whatsapp, 25).replace(/\D/g, ''),
        role: req.body?.role === 'PROFISSIONAL' ? 'PROFISSIONAL' : 'ALUNO',
        objetivo:
          sanitize(req.body?.goal || req.body?.objetivo, 140) ||
          'Hipertrofia & Recomposição Corporal',
        sexo: req.body?.sex === 'feminino' ? 'feminino' : 'masculino',
        idade: Math.max(12, Math.min(99, Number(req.body?.age) || 26)),
        alturaCm: Number(req.body?.heightCm) || 176,
        pesoAtualKg: Number(req.body?.currentWeightKg) || 78.4,
        pesoMetaKg: Number(req.body?.targetWeightKg) || 75.5,
        nivelAtividade: sanitize(req.body?.activityLevel, 24) || 'moderado',
        metaSemanalDias: Math.min(7, Math.max(1, Number(req.body?.weeklyGoalDays) || 5)),
        planoAtivo:
          sanitize(req.body?.activePlanName, 120) ||
          'Consultoria de Treino & Periodização EJ',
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

  // ===================== BIBLIOTECA ANATÔMICA DE EXERCÍCIOS =====================
  app.get('/api/biblioteca', async (_req, res) => {
    try {
      const rows = await listBibliotecaExercicios();
      if (rows.length > 0) {
        res.json({ exercises: rows, source: 'supabase' });
        return;
      }
    } catch (error) {
      console.error('[API] GET /api/biblioteca failed:', error);
    }
    res.json({ exercises: EXERCISE_LIBRARY, source: 'seed' });
  });

  // ===================== FICHAS DE TREINO =====================
  app.get('/api/fichas', async (req, res) => {
    const clientKey = sanitize(req.query.clientKey, 64) || 'egym-aluno-local';
    try {
      const fichas = await listFichasTreino(clientKey);
      res.json({ fichas });
    } catch {
      res.json({ fichas: [] });
    }
  });

  app.post('/api/fichas', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-aluno-local';
    try {
      const saved = await saveFichaTreino({
        clientKey,
        codigo: sanitize(req.body?.code || req.body?.codigo, 8) || 'A',
        titulo: sanitize(req.body?.title || req.body?.titulo, 120) || 'Ficha EGYM',
        foco: sanitize(req.body?.focus || req.body?.foco, 120) || 'Hipertrofia',
        duracaoMin: Math.max(15, Number(req.body?.estimatedMinutes) || 55),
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

  // ===================== HISTÓRICO DE TREINOS + NOTIFICAÇÃO TREINADOR =====================
  app.get('/api/historico', async (req, res) => {
    const clientKey = sanitize(req.query.clientKey, 64) || 'egym-aluno-local';
    try {
      const rows = await listHistoricoTreinos(clientKey, 40);
      res.json({ historico: rows, synced: true });
    } catch {
      res.json({ historico: [], synced: false });
    }
  });

  app.post('/api/historico', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-aluno-local';
    const alunoNome = sanitize(req.body?.alunoNome, 80) || 'Atleta EGYM';
    const alunoWhatsapp = sanitize(req.body?.alunoWhatsapp, 25).replace(/\D/g, '');
    const fichaCodigo = sanitize(req.body?.divisionCode, 8) || 'A';
    const fichaTitulo = sanitize(req.body?.divisionTitle, 120) || 'Treino EGYM';
    const dataIso = sanitize(req.body?.dateIso, 20) || new Date().toISOString().slice(0, 10);
    const duracaoSegundos = Math.max(60, Number(req.body?.durationSeconds) || 3000);
    const duracaoMin = Math.max(1, Math.round(duracaoSegundos / 60));
    const seriesConcluidas = Math.max(0, Number(req.body?.completedSets) || 0);
    const totalSeries = Math.max(seriesConcluidas, Number(req.body?.totalSets) || seriesConcluidas);
    const volumeTotalKg = Math.max(0, Number(req.body?.totalVolumeKg) || 0);
    const observacoes = sanitize(req.body?.notes, 400);
    const snapshots = Array.isArray(req.body?.exerciseSnapshots)
      ? req.body.exerciseSnapshots
      : [];

    const topLoads = snapshots
      .slice(0, 2)
      .map((s: Record<string, unknown>) => `${String(s.exerciseName || '').split(' ').slice(0, 2).join(' ')}: ${Number(s.maxLoadKg || 0)}kg`)
      .join(' · ');

    const notifMsg = `${alunoNome} finalizou o Treino ${fichaCodigo} em ${duracaoMin} min${topLoads ? ` — ${topLoads}` : ''}`;

    try {
      const saved = await saveHistoricoTreino({
        clientKey,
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

  // ===================== SOLICITAÇÕES DE TREINO AO EJ =====================
  app.get('/api/solicitacoes', async (_req, res) => {
    try {
      const rows = await listSolicitacoesTreino(40);
      res.json({ solicitacoes: rows, synced: true });
    } catch {
      res.json({ solicitacoes: [], synced: false });
    }
  });

  app.post('/api/solicitacoes', async (req, res) => {
    try {
      const saved = await saveSolicitacaoTreino({
        clientKey: sanitize(req.body?.clientKey, 64) || 'egym-aluno-local',
        alunoNome: sanitize(req.body?.alunoNome, 80) || 'Atleta EGYM',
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

  // ===================== NOTIFICAÇÕES DO TREINADOR =====================
  app.get('/api/notificacoes', async (_req, res) => {
    try {
      const rows = await listNotificacoesTreinador(40);
      res.json({ notificacoes: rows, synced: true });
    } catch {
      res.json({ notificacoes: [], synced: false });
    }
  });

  app.post('/api/notificacoes/:id/read', async (req, res) => {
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
  });

  // ===================== CURIOSIDADES & CIÊNCIA (GEMINI A CADA 3 DIAS) =====================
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

    // Fallback híbrido: ainda verifica janela de 3 dias em memória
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

  app.post('/api/curiosidades/generate', async (_req, res) => {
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
  });

  app.post('/api/curiosidades', async (req, res) => {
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
  });

  // ===================== LEADS & ROTEIROS (SITE EJC + APP EGYM) =====================
  app.get('/api/leads', async (_req, res) => {
    try {
      const rows = await listLeads(40);
      res.json({ leads: rows, synced: true });
    } catch {
      res.json({ leads: [], synced: false });
    }
  });

  app.post('/api/leads', async (req, res) => {
    const nome = sanitize(req.body?.clientName || req.body?.nome, 100) || 'Atleta EGYM';
    const mensagem = sanitize(req.body?.goalSummary || req.body?.mensagem, 600);
    const categoria = sanitize(req.body?.serviceCategory || req.body?.categoria, 64) || 'consultoria_treino';
    const origem = sanitize(req.body?.source || req.body?.origem, 48) || 'app_egym';
    const whatsapp = sanitize(req.body?.whatsapp, 32);
    const email = sanitize(req.body?.email, 120);

    if (!mensagem) {
      res.status(400).json({ error: 'Resumo do objetivo é obrigatório.' });
      return;
    }

    try {
      const saved = await createLead({ nome, whatsapp, email, categoria, origem, mensagem });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch {
      res.status(202).json({ synced: false, id: null });
    }
  });

  app.get('/api/roteiros', async (_req, res) => {
    try {
      const rows = await listRoteirosSalvos(40);
      res.json({ roteiros: rows, synced: true });
    } catch {
      res.json({ roteiros: [], synced: false });
    }
  });

  app.post('/api/roteiros', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-aluno-local';
    const titulo = sanitize(req.body?.titulo, 140) || 'Protocolo EGYM';
    const categoria = sanitize(req.body?.categoria, 48) || 'Periodização';
    const conteudo = sanitize(req.body?.conteudo, 3000);
    const origem = sanitize(req.body?.origem, 48) || 'app_egym';

    if (!conteudo) {
      res.status(400).json({ error: 'Conteúdo é obrigatório.' });
      return;
    }

    try {
      const saved = await saveRoteiro({ clientKey, titulo, categoria, conteudo, origem });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch {
      res.status(202).json({ synced: false, id: null });
    }
  });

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
    console.log(`[EGYM V2 by EJ Consultoria] running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
