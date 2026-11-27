import type {
  AiChatMessage,
  BodyWeightEntry,
  ConsultationLead,
  SavedRoteiro,
  UserProfile,
  WorkoutDivision,
  WorkoutSessionLog,
} from '../types/app.ts';

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getOffsetIso(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  id: 'egym-client-local',
  displayName: 'Atleta EGYM',
  role: 'ALUNO',
  goal: 'Hipertrofia & Recomposição Corporal',
  heightCm: 176,
  currentWeightKg: 78.4,
  targetWeightKg: 75.5,
  weeklyGoalDays: 5,
  activePlanName: 'Consultoria Performance & Periodização',
  activeProjectName: 'EGYM V1 · Ecossistema EJ Consultoria',
  activeProjectStage: 'App Mobile + Supabase + Hub IA',
  activeProjectProgress: 92,
  autoStartRestTimer: true,
  timerSoundEnabled: true,
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_WORKOUT_DIVISIONS: WorkoutDivision[] = [
  {
    id: 'div-a',
    code: 'A',
    title: 'Peito, Ombro & Tríceps',
    focus: 'Hipertrofia Miofibrilar · Push',
    estimatedMinutes: 55,
    prescribedBy: 'Esdras Oliveira · EJ Consultoria',
    exercises: [
      {
        id: 'ex-a1',
        name: 'Supino Inclinado com Halteres',
        muscleGroup: 'Peitoral Superior',
        restSeconds: 90,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Banco em 30°. Escápulas retraídas e deprimidas; cotovelos em 45° para proteger o ombro.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 26, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 28, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 30, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-a2',
        name: 'Supino Reto Articulado',
        muscleGroup: 'Peitoral Medial',
        restSeconds: 90,
        tempo: '3-0-1-0',
        biomechanicsCue:
          'Mantenha tensão contínua sem travar os cotovelos no topo. Controle 3s na excêntrica.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-a3',
        name: 'Elevação Lateral na Polia Baixa',
        muscleGroup: 'Deltoide Lateral',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Conduza pelo cotovelo no plano escapular (leve inclinação frontal). Evite elevar trapézio.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 10, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 10, completed: false },
          { setNumber: 3, targetReps: '12–15', loadKg: 12.5, completed: false },
          { setNumber: 4, targetReps: '12–15', loadKg: 12.5, completed: false },
        ],
      },
      {
        id: 'ex-a4',
        name: 'Tríceps Corda na Polia Alta',
        muscleGroup: 'Tríceps Lateral',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Úmero fixo ao lado do tronco. Abra a corda ao final da extensão com pico de 1 segundo.',
        sets: [
          { setNumber: 1, targetReps: '12–14', loadKg: 25, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 30, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-a5',
        name: 'Tríceps Francês Unilateral Cabo',
        muscleGroup: 'Tríceps Cabeça Longa',
        restSeconds: 60,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Alongamento máximo acima da cabeça com tronco estável. Foco em controle excêntrico.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 12.5, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 15, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 15, completed: false },
        ],
      },
    ],
  },
  {
    id: 'div-b',
    code: 'B',
    title: 'Costas, Posterior & Bíceps',
    focus: 'Densidade Dorsal & Força · Pull',
    estimatedMinutes: 60,
    prescribedBy: 'Esdras Oliveira · EJ Consultoria',
    exercises: [
      {
        id: 'ex-b1',
        name: 'Puxada Frontal Pegada Neutra',
        muscleGroup: 'Latíssimo do Dorso',
        restSeconds: 90,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Inicie deprimindo as escápulas e puxe os cotovelos em direção ao quadril sem balançar o tronco.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '8–10', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-b2',
        name: 'Remada Curvada Pronada',
        muscleGroup: 'Romboides & Trapézio Médio',
        restSeconds: 90,
        tempo: '2-1-1-0',
        biomechanicsCue:
          'Coluna neutra a ~45°, abdômen travado (bracing). Traga a barra na linha do umbigo.',
        sets: [
          { setNumber: 1, targetReps: '10', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '10', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-b3',
        name: 'Remada Unilateral Serrote',
        muscleGroup: 'Latíssimo Inferior',
        restSeconds: 60,
        tempo: '2-1-1-0',
        biomechanicsCue:
          'Trajetória em arco levando o halter em direção ao bolso lateral; alongue sem girar o quadril.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 26, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 28, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-b4',
        name: 'Crucifixo Inverso Máquina',
        muscleGroup: 'Deltoide Posterior',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Empurre os braços para fora pensando em afastar as mãos, sem esmagar demais as escápulas.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 30, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 35, completed: false },
          { setNumber: 3, targetReps: '12–15', loadKg: 35, completed: false },
        ],
      },
      {
        id: 'ex-b5',
        name: 'Rosca Direta Barra W + Martelo',
        muscleGroup: 'Bíceps & Braquial',
        restSeconds: 60,
        tempo: '3-0-1-1',
        biomechanicsCue:
          'Cotovelos levemente à frente do tronco, sem impulso lombar. Fase excêntrica em 3 segundos.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 24, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 28, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 30, completed: false },
        ],
      },
    ],
  },
  {
    id: 'div-c',
    code: 'C',
    title: 'Pernas & Core Completo',
    focus: 'Força Estrutural & Estabilidade · Lower',
    estimatedMinutes: 65,
    prescribedBy: 'Esdras Oliveira · EJ Consultoria',
    exercises: [
      {
        id: 'ex-c1',
        name: 'Agachamento Livre ou Hack',
        muscleGroup: 'Quadríceps & Glúteos',
        restSeconds: 120,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Pés firmes em tripé, joelhos acompanhando a ponta dos pés. Profundidade máxima sem retroversão.',
        sets: [
          { setNumber: 1, targetReps: '8–10', loadKg: 70, completed: false },
          { setNumber: 2, targetReps: '8–10', loadKg: 80, completed: false },
          { setNumber: 3, targetReps: '8', loadKg: 90, completed: false },
          { setNumber: 4, targetReps: '8', loadKg: 90, completed: false },
        ],
      },
      {
        id: 'ex-c2',
        name: 'Leg Press 45°',
        muscleGroup: 'Quadríceps',
        restSeconds: 90,
        tempo: '3-0-1-0',
        biomechanicsCue:
          'Lombar colada no encosto durante toda a descida. Não hiperestenda os joelhos no topo.',
        sets: [
          { setNumber: 1, targetReps: '12', loadKg: 140, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 160, completed: false },
          { setNumber: 3, targetReps: '10', loadKg: 180, completed: false },
        ],
      },
      {
        id: 'ex-c3',
        name: 'Mesa Flexora',
        muscleGroup: 'Isquiotibiais',
        restSeconds: 75,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Quadril pressionado contra o banco durante a flexão para isolar totalmente o posterior.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 40, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 45, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 45, completed: false },
          { setNumber: 4, targetReps: '10', loadKg: 50, completed: false },
        ],
      },
      {
        id: 'ex-c4',
        name: 'Cadeira Extensora (Pico Isométrico)',
        muscleGroup: 'Reto Femoral',
        restSeconds: 60,
        tempo: '2-1-1-2',
        biomechanicsCue:
          'Segure 1–2s no topo com extensão controlada e desça devagar sem bater as placas.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 55, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 60, completed: false },
          { setNumber: 3, targetReps: '12', loadKg: 65, completed: false },
        ],
      },
      {
        id: 'ex-c5',
        name: 'Panturrilha em Pé + Prancha Abdominal',
        muscleGroup: 'Tríceps Sural & Core',
        restSeconds: 45,
        tempo: '2-2-1-2',
        biomechanicsCue:
          'Pausa de 2s no alongamento máximo para anular o reflexo elástico do tendão de Aquiles.',
        sets: [
          { setNumber: 1, targetReps: '15 + 45s', loadKg: 45, completed: false },
          { setNumber: 2, targetReps: '15 + 45s', loadKg: 50, completed: false },
          { setNumber: 3, targetReps: '15 + 45s', loadKg: 50, completed: false },
        ],
      },
    ],
  },
];

export const DEFAULT_WORKOUT_LOGS: WorkoutSessionLog[] = [
  {
    id: 'log-seed-1',
    divisionId: 'div-c',
    divisionCode: 'C',
    divisionTitle: 'Pernas & Core Completo',
    dateIso: getOffsetIso(4),
    completedAt: new Date(Date.now() - 4 * 86400_000).toISOString(),
    durationMinutes: 64,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 11240,
    notes: 'Agachamento firme com 90kg na última série.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-c1',
        exerciseName: 'Agachamento Livre ou Hack',
        maxLoadKg: 90,
        completedSets: 4,
      },
      {
        exerciseId: 'ex-c2',
        exerciseName: 'Leg Press 45°',
        maxLoadKg: 180,
        completedSets: 3,
      },
    ],
    synced: true,
  },
  {
    id: 'log-seed-2',
    divisionId: 'div-b',
    divisionCode: 'B',
    divisionTitle: 'Costas, Posterior & Bíceps',
    dateIso: getOffsetIso(2),
    completedAt: new Date(Date.now() - 2 * 86400_000).toISOString(),
    durationMinutes: 58,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 7860,
    notes: 'Ótima conexão na puxada neutra.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-b1',
        exerciseName: 'Puxada Frontal Pegada Neutra',
        maxLoadKg: 60,
        completedSets: 4,
      },
      {
        exerciseId: 'ex-b2',
        exerciseName: 'Remada Curvada Pronada',
        maxLoadKg: 60,
        completedSets: 4,
      },
    ],
    synced: true,
  },
  {
    id: 'log-seed-3',
    divisionId: 'div-a',
    divisionCode: 'A',
    divisionTitle: 'Peito, Ombro & Tríceps',
    dateIso: getOffsetIso(1),
    completedAt: new Date(Date.now() - 1 * 86400_000).toISOString(),
    durationMinutes: 53,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 6420,
    notes: 'Progressão +2kg no supino inclinado com halteres.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-a1',
        exerciseName: 'Supino Inclinado com Halteres',
        maxLoadKg: 30,
        completedSets: 4,
      },
      {
        exerciseId: 'ex-a2',
        exerciseName: 'Supino Reto Articulado',
        maxLoadKg: 60,
        completedSets: 3,
      },
    ],
    synced: true,
  },
];

export const DEFAULT_WEIGHT_ENTRIES: BodyWeightEntry[] = [
  { id: 'w-1', dateIso: getOffsetIso(21), weightKg: 79.8, note: 'Avaliação inicial' },
  { id: 'w-2', dateIso: getOffsetIso(14), weightKg: 79.2, note: 'Ajuste de cardio' },
  { id: 'w-3', dateIso: getOffsetIso(7), weightKg: 78.7, note: 'Constância 5x/sem' },
  { id: 'w-4', dateIso: getOffsetIso(1), weightKg: 78.4, note: 'Evolução de força' },
];

export const DEFAULT_AI_MESSAGES: AiChatMessage[] = [
  {
    id: 'ai-welcome-1',
    role: 'assistant',
    mode: 'treino',
    provider: 'gemini',
    timestamp: new Date().toISOString(),
    content:
      'Olá! Sou o **Hub IA do EGYM (by EJ Consultoria)** conectado ao Google Gemini.\n\nPosso ajudar você agora mesmo com:\n• **Treino & Biomecânica** — ajustes de execução, substituição de exercícios, carga e periodização.\n• **Engenharia de IA & Web** — arquitetura de apps, automações com IA e simulação de escopo técnico.\n\nToque em qualquer atalho abaixo ou salve uma resposta como **Roteiro** na aba Consultoria.',
  },
];

export const DEFAULT_LEADS: ConsultationLead[] = [
  {
    id: 'lead-seed-1',
    nome: 'Lucas Mendes',
    whatsapp: '5575999123456',
    categoria: 'consultoria_treino',
    origem: 'site_ejc · diagnostico',
    mensagem:
      'Busco hipertrofia com 4 treinos na semana e revisão biomecânica do agachamento e supino.',
    status: 'novo',
    createdAt: new Date(Date.now() - 3 * 3600_000).toISOString(),
    synced: true,
  },
  {
    id: 'lead-seed-2',
    nome: 'Mariana Costa',
    whatsapp: '5575998765432',
    categoria: 'personal_trainer',
    origem: 'site_ejc · card_servico',
    mensagem:
      'Quero acompanhamento presencial/híbrido focado em emagrecimento preservando força articular.',
    status: 'em_contato',
    createdAt: new Date(Date.now() - 18 * 3600_000).toISOString(),
    synced: true,
  },
  {
    id: 'lead-seed-3',
    nome: 'Rafael Nogueira',
    whatsapp: '5511997778899',
    categoria: 'engenharia_ia_web',
    origem: 'site_ejc · hub_tech',
    mensagem:
      'Interesse em plataforma web + automação de atendimento com Gemini e painel Supabase.',
    status: 'novo',
    createdAt: new Date(Date.now() - 36 * 3600_000).toISOString(),
    synced: true,
  },
];

export const DEFAULT_ROTEIROS: SavedRoteiro[] = [
  {
    id: 'rot-seed-1',
    titulo: 'Protocolo Progressão Dupla · Mesociclo Hipertrofia',
    categoria: 'treino',
    origem: 'site_ejc · consultoria',
    conteudo:
      '1. Manter RIR 1–2 nas séries preparatórias.\n2. Subir +2kg a +2.5kg ao atingir o teto de repetições em todas as séries com cadência 3-1-1-0.\n3. Deload programado na Semana 6 reduzindo 30% do volume.',
    createdAt: new Date(Date.now() - 12 * 3600_000).toISOString(),
    synced: true,
  },
  {
    id: 'rot-seed-2',
    titulo: 'Roteiro Correção Biomecânica · Supino & Ombros',
    categoria: 'biomecanica',
    origem: 'egym_hub_ia',
    conteudo:
      '• Retração e depressão escapular antes de retirar a carga.\n• Cotovelos em ~40° (plano escapular) evitando abdução excessiva.\n• Controle excêntrico de 3 segundos até leve toque controlado.',
    createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(),
    synced: true,
  },
];
