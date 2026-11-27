import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { checkDatabaseConnection } from './src/db/index.ts';
import {
  createLead,
  getAlunoByKey,
  listFichasTreino,
  listLeads,
  listLogsTreino,
  listRoteirosSalvos,
  saveFichaTreino,
  saveLogTreino,
  saveRoteiro,
  upsertAluno,
} from './src/db/repository.ts';

// Carrega .env da raiz e complementa com .env.local se presente
dotenv.config({ path: '.env' });
dotenv.config({ path: '.env.local' });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_CATEGORIES = new Set([
  'personal_trainer',
  'consultoria_treino',
  'educacao_corporal',
  'engenharia_ia_web',
  'suporte_rotina',
  'geral',
]);

function sanitize(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function buildFallbackAdvisorReply(
  mode: string,
  prompt: string,
  workoutContext?: string
): string {
  const lower = prompt.toLowerCase();

  if (mode === 'engenharia_ia' || mode === 'escopo') {
    const isApp = lower.includes('app') || lower.includes('android') || lower.includes('mobile');
    const isAi =
      lower.includes('ia') ||
      lower.includes('gemini') ||
      lower.includes('automação') ||
      lower.includes('agente');

    return [
      '**Diagnóstico Técnico · EGYM / EJ Consultoria**',
      `• **Foco identificado:** ${isApp ? 'Aplicativo Mobile-First (Web + Android Capacitor)' : isAi ? 'Solução de Engenharia de IA & Automação' : 'Aplicação Web de Alta Performance'}.`,
      '• **Arquitetura recomendada:** React + TypeScript + Tailwind CSS, backend Express conectado ao Supabase PostgreSQL e camada de IA via Google Gemini.',
      '• **Entregáveis da Sprint 1 (7–14 dias):** Design System exclusivo, fluxo principal interativo, banco estruturado com fallback offline e deploy contínuo.',
      '• **Próximo passo:** Salve este roteiro ou toque em **Enviar ao WhatsApp** para alinharmos prazo e orçamento com Esdras Oliveira.',
    ].join('\n');
  }

  if (lower.includes('ombro') || lower.includes('dor') || lower.includes('desconforto')) {
    return [
      '**Ajuste Biomecânico Rápido · EGYM by EJ Consultoria**',
      '• **Reduza o ângulo de abdução:** Em supinos e desenvolvimentos, mantenha os cotovelos a ~35°–45° em relação ao tronco (plano escapular).',
      '• **Controle a excêntrica (3 segundos):** Evite quicar a carga no alongamento máximo para preservar o tendão do supraespinhal.',
      '• **Substituição segura imediata:** Troque barra reta por halteres em pegada neutra até eliminar o desconforto.',
      'Se a dor persistir, envie um vídeo curto pela aba **Consultoria** para análise individual.',
    ].join('\n');
  }

  if (lower.includes('carga') || lower.includes('progress') || lower.includes('estagn')) {
    return [
      '**Protocolo de Progressão de Cargas · EGYM**',
      '• **Progressão Dupla:** Só suba o peso (+2kg a +5%) quando completar todas as séries no topo da faixa de repetições com técnica limpa (RIR 1–2).',
      '• **Descanso estratégico:** Compostos pesados pedem 90s–120s no cronômetro; isoladores rendem melhor entre 60s–75s.',
      '• **Deload inteligente:** Se o desempenho cair por 2 sessões seguidas, reduza 30% do volume por 1 semana mantendo a qualidade técnica.',
      workoutContext ? `• **Contexto atual detectado:** ${workoutContext}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    '**Orientação Prática · EGYM (by EJ Consultoria)**',
    '• **Intenção em cada repetição:** Estabilize a base antes de iniciar a série, controle 2–3s na descida e mantenha postura firme.',
    '• **Registro real:** Atualize suas cargas direto na aba **Treinos** e conclua a sessão para registrar na tabela `logs_treino` do Supabase.',
    workoutContext ? `• **Ficha ativa considerada:** ${workoutContext}` : '',
    'Quer ajustar um exercício específico, salvar um roteiro ou simular um escopo digital? Me diga o detalhe exato!',
  ]
    .filter(Boolean)
    .join('\n');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const HOST = '0.0.0.0';
  const isProduction = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));

  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // Healthcheck com validação real de conexão ao Supabase
  app.get('/api/health', async (_req, res) => {
    const dbStatus = await checkDatabaseConnection();
    res.json({
      ok: true,
      app: 'EGYM by EJ Consultoria',
      database: dbStatus.connected ? 'supabase-connected' : 'local-fallback',
      databaseTables: [
        'alunos',
        'fichas_treino',
        'logs_treino',
        'leads',
        'roteiros_salvos',
      ],
      gemini: Boolean(process.env.GEMINI_API_KEY?.trim()),
      timestamp: new Date().toISOString(),
    });
  });

  // 1. Tabela `alunos` (+ alias /api/profile)
  const handleGetAluno = async (req: express.Request, res: express.Response) => {
    const clientKey = sanitize(req.params.clientKey, 64) || 'egym-client-local';
    try {
      const aluno = await getAlunoByKey(clientKey);
      res.json({ aluno, profile: aluno });
    } catch (error) {
      console.error('[API] GET aluno failed:', error);
      res.status(200).json({ aluno: null, profile: null });
    }
  };

  const handleSaveAluno = async (req: express.Request, res: express.Response) => {
    const clientKey =
      sanitize(req.body?.id || req.body?.clientKey, 64) || 'egym-client-local';
    const nome = sanitize(req.body?.displayName || req.body?.nome, 80) || 'Atleta EGYM';
    const role = req.body?.role === 'PROFISSIONAL' ? 'PROFISSIONAL' : 'ALUNO';
    const objetivo =
      sanitize(req.body?.goal || req.body?.objetivo, 140) ||
      'Hipertrofia & Recomposição Corporal';
    const alturaCm = Number(req.body?.heightCm ?? req.body?.alturaCm) || 176;
    const pesoAtualKg =
      Number(req.body?.currentWeightKg ?? req.body?.pesoAtualKg) || 78.4;
    const pesoMetaKg =
      Number(req.body?.targetWeightKg ?? req.body?.pesoMetaKg) || 75.5;
    const metaSemanalDias = Math.min(
      7,
      Math.max(1, Number(req.body?.weeklyGoalDays ?? req.body?.metaSemanalDias) || 5)
    );
    const planoAtivo =
      sanitize(req.body?.activePlanName || req.body?.planoAtivo, 120) ||
      'Consultoria Performance & Periodização';

    try {
      const saved = await upsertAluno({
        clientKey,
        nome,
        role,
        objetivo,
        alturaCm,
        pesoAtualKg,
        pesoMetaKg,
        metaSemanalDias,
        planoAtivo,
      });
      res.status(201).json({ synced: Boolean(saved), aluno: saved });
    } catch (error) {
      console.error('[API] POST aluno failed:', error);
      res.status(202).json({ synced: false, aluno: null });
    }
  };

  app.get('/api/alunos/:clientKey', handleGetAluno);
  app.post('/api/alunos', handleSaveAluno);
  app.get('/api/profile/:clientKey', handleGetAluno);
  app.post('/api/profile', handleSaveAluno);

  // 2. Tabela `fichas_treino`
  app.get('/api/fichas', async (req, res) => {
    const clientKey = sanitize(req.query.clientKey, 64) || 'egym-client-local';
    try {
      const fichas = await listFichasTreino(clientKey);
      res.json({ fichas });
    } catch (error) {
      console.error('[API] GET /api/fichas failed:', error);
      res.status(200).json({ fichas: [] });
    }
  });

  app.post('/api/fichas', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-client-local';
    const codigo = sanitize(req.body?.code || req.body?.codigo, 8) || 'D';
    const titulo = sanitize(req.body?.title || req.body?.titulo, 120) || 'Nova Ficha EGYM';
    const foco = sanitize(req.body?.focus || req.body?.foco, 120) || 'Hipertrofia';
    const duracaoMin = Math.max(15, Number(req.body?.estimatedMinutes ?? req.body?.duracaoMin) || 55);
    const prescritoPor =
      sanitize(req.body?.prescribedBy || req.body?.prescritoPor, 120) ||
      'Esdras Oliveira · EJ Consultoria';
    const exerciciosJson = JSON.stringify(
      Array.isArray(req.body?.exercises) ? req.body.exercises : []
    );

    try {
      const saved = await saveFichaTreino({
        clientKey,
        codigo,
        titulo,
        foco,
        duracaoMin,
        prescritoPor,
        exerciciosJson,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/fichas failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // 3. Tabela `logs_treino`
  app.get('/api/workouts/logs', async (req, res) => {
    const clientKey = sanitize(req.query.clientKey, 64) || 'egym-client-local';
    try {
      const logs = await listLogsTreino(clientKey, 30);
      res.json({ logs });
    } catch (error) {
      console.error('[API] GET /api/workouts/logs failed:', error);
      res.status(200).json({ logs: [] });
    }
  });

  app.post('/api/workouts/logs', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-client-local';
    const fichaCodigo = sanitize(req.body?.divisionCode || req.body?.fichaCodigo, 8) || 'A';
    const fichaTitulo =
      sanitize(req.body?.divisionTitle || req.body?.fichaTitulo, 120) || 'Sessão EGYM';
    const dataIso =
      sanitize(req.body?.dateIso || req.body?.dataIso, 20) ||
      new Date().toISOString().slice(0, 10);
    const duracaoMin = Math.max(1, Number(req.body?.durationMinutes ?? req.body?.duracaoMin) || 55);
    const seriesConcluidas = Math.max(
      0,
      Number(req.body?.completedSets ?? req.body?.seriesConcluidas) || 0
    );
    const totalSeries = Math.max(
      seriesConcluidas,
      Number(req.body?.totalSets ?? req.body?.totalSeries) || seriesConcluidas
    );
    const volumeTotalKg = Math.max(
      0,
      Number(req.body?.totalVolumeKg ?? req.body?.volumeTotalKg) || 0
    );
    const observacoes = sanitize(req.body?.notes || req.body?.observacoes, 400);
    const exerciciosSnapshot = Array.isArray(req.body?.exerciseSnapshots)
      ? req.body.exerciseSnapshots.slice(0, 30).map((item: Record<string, unknown>) => ({
          exerciseId: sanitize(item.exerciseId, 48) || 'ex',
          exerciseName: sanitize(item.exerciseName, 120) || 'Exercício',
          maxLoadKg: Math.max(0, Number(item.maxLoadKg) || 0),
          completedSets: Math.max(0, Number(item.completedSets) || 0),
        }))
      : [];

    try {
      const saved = await saveLogTreino({
        clientKey,
        fichaCodigo,
        fichaTitulo,
        dataIso,
        duracaoMin,
        seriesConcluidas,
        totalSeries,
        volumeTotalKg,
        observacoes,
        exerciciosSnapshot,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/workouts/logs failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // 4. Tabela `leads` (+ alias /api/consultations)
  app.get('/api/leads', async (_req, res) => {
    try {
      const rows = await listLeads(40);
      res.json({ leads: rows, synced: true });
    } catch (error) {
      console.error('[API] GET /api/leads failed:', error);
      res.status(200).json({ leads: [], synced: false });
    }
  });

  const handleCreateLead = async (req: express.Request, res: express.Response) => {
    const rawCat = sanitize(req.body?.serviceCategory || req.body?.categoria, 64);
    const categoria = ALLOWED_CATEGORIES.has(rawCat) ? rawCat : 'geral';
    const nome = sanitize(req.body?.clientName || req.body?.nome, 100) || 'Atleta EGYM';
    const mensagem = sanitize(req.body?.goalSummary || req.body?.mensagem, 600);
    const origem = sanitize(req.body?.source || req.body?.origem, 48) || 'app_egym';
    const whatsapp = sanitize(req.body?.whatsapp, 32);
    const email = sanitize(req.body?.email, 120);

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
    } catch (error) {
      console.error('[API] POST lead failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  };

  app.post('/api/leads', handleCreateLead);
  app.post('/api/consultations', handleCreateLead);

  // 5. Tabela `roteiros_salvos`
  app.get('/api/roteiros', async (_req, res) => {
    try {
      const rows = await listRoteirosSalvos(40);
      res.json({ roteiros: rows, synced: true });
    } catch (error) {
      console.error('[API] GET /api/roteiros failed:', error);
      res.status(200).json({ roteiros: [], synced: false });
    }
  });

  app.post('/api/roteiros', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-client-local';
    const titulo = sanitize(req.body?.titulo || req.body?.title, 140) || 'Roteiro EGYM';
    const categoria = sanitize(req.body?.categoria || req.body?.category, 48) || 'treino';
    const conteudo = sanitize(req.body?.conteudo || req.body?.content, 3000);
    const origem = sanitize(req.body?.origem || req.body?.source, 48) || 'hub_ia';

    if (!conteudo) {
      res.status(400).json({ error: 'Conteúdo do roteiro é obrigatório.' });
      return;
    }

    try {
      const saved = await saveRoteiro({
        clientKey,
        titulo,
        categoria,
        conteudo,
        origem,
      });
      res.status(201).json({ synced: Boolean(saved), id: saved?.id ?? null });
    } catch (error) {
      console.error('[API] POST /api/roteiros failed:', error);
      res.status(202).json({ synced: false, id: null });
    }
  });

  // Hub IA (Google Gemini com fallback resiliente + gravação opcional em roteiros_salvos)
  app.post('/api/ai/chat', async (req, res) => {
    const clientKey = sanitize(req.body?.clientKey, 64) || 'egym-client-local';
    const mode = sanitize(req.body?.mode, 32) || 'treino';
    const prompt = sanitize(req.body?.prompt, 1200);
    const workoutContext = sanitize(req.body?.workoutContext, 600);
    const clientName = sanitize(req.body?.clientName, 80) || 'Atleta';

    if (!prompt) {
      res.status(400).json({ error: 'Escreva sua dúvida ou objetivo para continuar.' });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    let reply = '';
    let provider: 'gemini' | 'offline-advisor' = 'offline-advisor';

    if (apiKey) {
      const preferredModel = process.env.GEMINI_MODEL?.trim() || 'gemini-3.8-flash';
      const candidateModels = Array.from(
        new Set([preferredModel, 'gemini-flash-latest', 'gemini-flash-lite-latest'])
      );
      const systemInstruction =
        mode === 'engenharia_ia' || mode === 'escopo'
          ? `Você é o Arquiteto de Engenharia de IA e Desenvolvimento Web da EJ Consultoria dentro do aplicativo EGYM.
Responda em Português do Brasil de forma técnica, executiva, objetiva e mobile-friendly (parágrafos curtos e bullets claros com negrito).
Ajude o cliente (${clientName}) a estruturar escopos de apps mobile/Capacitor, sistemas web, integrações com banco Supabase PostgreSQL e automações com IA Gemini.`
          : `Você é o Especialista em Treinamento, Biomecânica e Periodização do aplicativo EGYM (by EJ Consultoria, liderada por Esdras Oliveira).
Responda em Português do Brasil de forma clara, científica porém acessível, concisa para tela de celular (bullets diretos com negrito).
Contexto do aluno (${clientName}): ${workoutContext || 'Ficha ABC ativa'}.
Priorize segurança articular, técnica limpa, progressão sustentável e consciência corporal.`;

      const ai = new GoogleGenAI({ apiKey });

      for (const model of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              systemInstruction,
              temperature: 0.65,
              maxOutputTokens: 700,
            },
          });

          const text = response.text?.trim();
          if (text) {
            reply = text;
            provider = 'gemini';
            break;
          }
        } catch (error) {
          console.warn(`[Gemini] Model ${model} failed, trying fallback:`, error);
        }
      }
    }

    if (!reply) {
      reply = buildFallbackAdvisorReply(mode, prompt, workoutContext);
      provider = 'offline-advisor';
    }

    // Se for escopo estruturado, registra automaticamente em `roteiros_salvos` no Supabase (não-bloqueante)
    if (mode === 'escopo') {
      void saveRoteiro({
        clientKey,
        titulo: `Escopo IA · ${prompt.slice(0, 48)}`,
        categoria: 'escopo_ia',
        conteudo: reply,
        origem: 'egym_hub_ia',
      }).catch(() => {});
    }

    res.json({
      reply,
      provider,
      timestamp: new Date().toISOString(),
    });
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
    console.log(`[EGYM by EJ Consultoria] running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
