import type {
  BioimpedanceAssessment,
  BodyWeightEntry,
  ConsultationLead,
  SavedRoteiro,
  TrainerNotification,
  TrainingCuriosity,
  UserProfile,
  WorkoutDivision,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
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
  id: 'egym-aluno-local',
  displayName: 'Atleta EJYM',
  email: '',
  whatsapp: '',
  role: 'ALUNO',
  consultancyStatus: 'plano_livre',
  goal: 'Hipertrofia',
  sex: 'masculino',
  age: 26,
  heightCm: 176,
  currentWeightKg: 78.4,
  targetWeightKg: 75.5,
  activityLevel: 'moderado',
  weeklyGoalDays: 5,
  activePlanName: 'Plano Livre',
  onboardingCompleted: false,
  diagnostic: null,
  dailyProteinMinG: 141,
  dailyProteinMaxG: 172,
  dailyCreatineG: 5.5,
  dailyWaterMl: 3530,
  dailyCaloriesTarget: 2680,
  tmbCalories: 1785,
  tdeeCalories: 2767,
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
    origin: 'ej_consultoria',
    exercises: [
      {
        id: 'ex-a1',
        libraryId: 'supino-inclinado-halteres',
        name: 'Supino Inclinado com Halteres',
        muscleGroup: 'Peito',
        restSeconds: 90,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Banco em 30°. Escápulas retraídas e cotovelos a ~45° do tronco.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 26, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 28, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 30, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-a2',
        libraryId: 'supino-maquina-articulado',
        name: 'Supino Reto Articulado (Máquina)',
        muscleGroup: 'Peito',
        restSeconds: 90,
        tempo: '3-0-1-0',
        biomechanicsCue:
          'Tensão contínua sem travar os cotovelos no topo. Excêntrica em 3s.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-a3',
        libraryId: 'elevacao-lateral-cabo',
        name: 'Elevação Lateral na Polia Baixa',
        muscleGroup: 'Ombros',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Conduza pelo cotovelo no plano escapular sem encolher o trapézio.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 10, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 10, completed: false },
          { setNumber: 3, targetReps: '12–15', loadKg: 12.5, completed: false },
          { setNumber: 4, targetReps: '12–15', loadKg: 12.5, completed: false },
        ],
      },
      {
        id: 'ex-a4',
        libraryId: 'triceps-corda-polia',
        name: 'Tríceps Corda na Polia Alta',
        muscleGroup: 'Tríceps',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Úmero fixo ao lado das costelas. Abra a corda ao final com pico de 1s.',
        sets: [
          { setNumber: 1, targetReps: '12–14', loadKg: 25, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 30, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-a5',
        libraryId: 'triceps-frances-cabo',
        name: 'Tríceps Francês na Polia (Corda Acima da Cabeça)',
        muscleGroup: 'Tríceps',
        restSeconds: 60,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Alongamento máximo da cabeça longa acima da cabeça com core firme.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 20, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 22.5, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 22.5, completed: false },
        ],
      },
    ],
  },
  {
    id: 'div-b',
    code: 'B',
    title: 'Costas, Posterior de Ombro & Bíceps',
    focus: 'Densidade Dorsal & Força · Pull',
    estimatedMinutes: 60,
    prescribedBy: 'Esdras Oliveira · EJ Consultoria',
    origin: 'ej_consultoria',
    exercises: [
      {
        id: 'ex-b1',
        libraryId: 'puxada-alta-frontal',
        name: 'Puxada Alta Frontal na Polia',
        muscleGroup: 'Costas',
        restSeconds: 90,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Deprima as escápulas primeiro e puxe os cotovelos em direção às costelas.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '8–10', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-b2',
        libraryId: 'remada-curvada-barra',
        name: 'Remada Curvada com Barra',
        muscleGroup: 'Costas',
        restSeconds: 90,
        tempo: '2-1-1-0',
        biomechanicsCue:
          'Coluna neutra a ~45° com bracing firme. Traga a barra na linha do umbigo.',
        sets: [
          { setNumber: 1, targetReps: '10', loadKg: 50, completed: false },
          { setNumber: 2, targetReps: '10', loadKg: 55, completed: false },
          { setNumber: 3, targetReps: '8–10', loadKg: 60, completed: false },
          { setNumber: 4, targetReps: '8–10', loadKg: 60, completed: false },
        ],
      },
      {
        id: 'ex-b3',
        libraryId: 'remada-unilateral-serrote',
        name: 'Remada Unilateral com Halter (Serrote)',
        muscleGroup: 'Costas',
        restSeconds: 60,
        tempo: '2-1-1-0',
        biomechanicsCue:
          'Trajetória em arco levando o halter em direção ao bolso lateral.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 26, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 28, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 30, completed: false },
        ],
      },
      {
        id: 'ex-b4',
        libraryId: 'crucifixo-inverso-maquina',
        name: 'Crucifixo Inverso na Máquina (Peck Deck)',
        muscleGroup: 'Ombros',
        restSeconds: 60,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Empurre os braços para fora mantendo os ombros abaixados.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 30, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 35, completed: false },
          { setNumber: 3, targetReps: '12–15', loadKg: 35, completed: false },
        ],
      },
      {
        id: 'ex-b5',
        libraryId: 'rosca-direta-barra-w',
        name: 'Rosca Direta com Barra W',
        muscleGroup: 'Bíceps',
        restSeconds: 60,
        tempo: '3-0-1-1',
        biomechanicsCue:
          'Cotovelos estáveis ao lado do tronco. Controle excêntrico em 3 segundos.',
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
    title: 'Pernas, Glúteos & Core Completo',
    focus: 'Força Estrutural & Estabilidade · Lower',
    estimatedMinutes: 65,
    prescribedBy: 'Esdras Oliveira · EJ Consultoria',
    origin: 'ej_consultoria',
    exercises: [
      {
        id: 'ex-c1',
        libraryId: 'agachamento-livre-barra',
        name: 'Agachamento Livre com Barra',
        muscleGroup: 'Quadríceps',
        restSeconds: 120,
        tempo: '3-1-1-0',
        biomechanicsCue:
          'Pés firmes em tripé, joelhos acompanhando a ponta dos pés e lombar neutra.',
        sets: [
          { setNumber: 1, targetReps: '8–10', loadKg: 70, completed: false },
          { setNumber: 2, targetReps: '8–10', loadKg: 80, completed: false },
          { setNumber: 3, targetReps: '8', loadKg: 90, completed: false },
          { setNumber: 4, targetReps: '8', loadKg: 90, completed: false },
        ],
      },
      {
        id: 'ex-c2',
        libraryId: 'leg-press-45',
        name: 'Leg Press 45°',
        muscleGroup: 'Quadríceps',
        restSeconds: 90,
        tempo: '3-0-1-0',
        biomechanicsCue:
          'Lombar colada no encosto durante toda a descida sem travar os joelhos.',
        sets: [
          { setNumber: 1, targetReps: '12', loadKg: 140, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 160, completed: false },
          { setNumber: 3, targetReps: '10', loadKg: 180, completed: false },
        ],
      },
      {
        id: 'ex-c3',
        libraryId: 'mesa-flexora',
        name: 'Mesa Flexora (Deitado)',
        muscleGroup: 'Posteriores',
        restSeconds: 75,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Quadril pressionado contra o banco durante toda a flexão dos joelhos.',
        sets: [
          { setNumber: 1, targetReps: '10–12', loadKg: 40, completed: false },
          { setNumber: 2, targetReps: '10–12', loadKg: 45, completed: false },
          { setNumber: 3, targetReps: '10–12', loadKg: 45, completed: false },
          { setNumber: 4, targetReps: '10', loadKg: 50, completed: false },
        ],
      },
      {
        id: 'ex-c4',
        libraryId: 'cadeira-extensora',
        name: 'Cadeira Extensora',
        muscleGroup: 'Quadríceps',
        restSeconds: 60,
        tempo: '2-1-1-2',
        biomechanicsCue:
          'Pico isométrico de 1–2s no topo com descida controlada.',
        sets: [
          { setNumber: 1, targetReps: '12–15', loadKg: 55, completed: false },
          { setNumber: 2, targetReps: '12–15', loadKg: 60, completed: false },
          { setNumber: 3, targetReps: '12', loadKg: 65, completed: false },
        ],
      },
      {
        id: 'ex-c5',
        libraryId: 'panturrilha-em-pe',
        name: 'Panturrilha em Pé (Gêmeos)',
        muscleGroup: 'Panturrilhas',
        restSeconds: 45,
        tempo: '2-2-1-2',
        biomechanicsCue:
          'Pausa de 2s no alongamento máximo para anular o efeito elástico do tendão.',
        sets: [
          { setNumber: 1, targetReps: '15', loadKg: 45, completed: false },
          { setNumber: 2, targetReps: '15', loadKg: 50, completed: false },
          { setNumber: 3, targetReps: '15', loadKg: 50, completed: false },
        ],
      },
      {
        id: 'ex-c6',
        libraryId: 'abdominal-cabo-ajoelhado',
        name: 'Abdominal na Polia Alta (Crunch Cabo)',
        muscleGroup: 'Abdômen',
        restSeconds: 45,
        tempo: '2-1-1-1',
        biomechanicsCue:
          'Flexione a coluna aproximando as costelas do quadril sem sentar nos calcanhares.',
        sets: [
          { setNumber: 1, targetReps: '15', loadKg: 30, completed: false },
          { setNumber: 2, targetReps: '15', loadKg: 35, completed: false },
          { setNumber: 3, targetReps: '15', loadKg: 35, completed: false },
        ],
      },
    ],
  },
];

export const DEFAULT_WORKOUT_HISTORY: WorkoutHistoryEntry[] = [
  {
    id: 'hist-seed-1',
    divisionId: 'div-a',
    divisionCode: 'A',
    divisionTitle: 'Peito, Ombro & Tríceps',
    dateIso: getOffsetIso(1),
    completedAt: new Date(Date.now() - 1 * 86400_000).toISOString(),
    durationSeconds: 3180,
    durationMinutes: 53,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 6420,
    notes: 'Progressão +2kg no supino inclinado com halteres, ombro 100% firme.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-a1',
        libraryId: 'supino-inclinado-halteres',
        exerciseName: 'Supino Inclinado com Halteres',
        muscleGroup: 'Peito',
        maxLoadKg: 30,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 26 },
          { setNumber: 2, targetReps: '10–12', loadKg: 28 },
          { setNumber: 3, targetReps: '8–10', loadKg: 30 },
          { setNumber: 4, targetReps: '8–10', loadKg: 30 },
        ],
      },
      {
        exerciseId: 'ex-a2',
        libraryId: 'supino-maquina-articulado',
        exerciseName: 'Supino Reto Articulado (Máquina)',
        muscleGroup: 'Peito',
        maxLoadKg: 60,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50 },
          { setNumber: 2, targetReps: '10–12', loadKg: 55 },
          { setNumber: 3, targetReps: '8–10', loadKg: 60 },
        ],
      },
      {
        exerciseId: 'ex-a4',
        libraryId: 'triceps-corda-polia',
        exerciseName: 'Tríceps Corda na Polia Alta',
        muscleGroup: 'Tríceps',
        maxLoadKg: 30,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '12–14', loadKg: 25 },
          { setNumber: 2, targetReps: '10–12', loadKg: 30 },
          { setNumber: 3, targetReps: '10–12', loadKg: 30 },
        ],
      },
    ],
    synced: true,
  },
  {
    id: 'hist-seed-2',
    divisionId: 'div-b',
    divisionCode: 'B',
    divisionTitle: 'Costas, Posterior de Ombro & Bíceps',
    dateIso: getOffsetIso(3),
    completedAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    durationSeconds: 3480,
    durationMinutes: 58,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 7860,
    notes: 'Excelente conexão mente-músculo na puxada frontal.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-b1',
        libraryId: 'puxada-alta-frontal',
        exerciseName: 'Puxada Alta Frontal na Polia',
        muscleGroup: 'Costas',
        maxLoadKg: 60,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 50 },
          { setNumber: 2, targetReps: '8–10', loadKg: 55 },
          { setNumber: 3, targetReps: '8–10', loadKg: 60 },
          { setNumber: 4, targetReps: '8–10', loadKg: 60 },
        ],
      },
      {
        exerciseId: 'ex-b2',
        libraryId: 'remada-curvada-barra',
        exerciseName: 'Remada Curvada com Barra',
        muscleGroup: 'Costas',
        maxLoadKg: 60,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10', loadKg: 50 },
          { setNumber: 2, targetReps: '10', loadKg: 55 },
          { setNumber: 3, targetReps: '8–10', loadKg: 60 },
          { setNumber: 4, targetReps: '8–10', loadKg: 60 },
        ],
      },
    ],
    synced: true,
  },
  {
    id: 'hist-seed-3',
    divisionId: 'div-a',
    divisionCode: 'A',
    divisionTitle: 'Peito, Ombro & Tríceps',
    dateIso: getOffsetIso(8),
    completedAt: new Date(Date.now() - 8 * 86400_000).toISOString(),
    durationSeconds: 3060,
    durationMinutes: 51,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 5840,
    notes: 'Semana 1 do mesociclo — calibragem técnica.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-a1',
        libraryId: 'supino-inclinado-halteres',
        exerciseName: 'Supino Inclinado com Halteres',
        muscleGroup: 'Peito',
        maxLoadKg: 26,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 24 },
          { setNumber: 2, targetReps: '10–12', loadKg: 24 },
          { setNumber: 3, targetReps: '8–10', loadKg: 26 },
          { setNumber: 4, targetReps: '8–10', loadKg: 26 },
        ],
      },
      {
        exerciseId: 'ex-a2',
        libraryId: 'supino-maquina-articulado',
        exerciseName: 'Supino Reto Articulado (Máquina)',
        muscleGroup: 'Peito',
        maxLoadKg: 55,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 45 },
          { setNumber: 2, targetReps: '10–12', loadKg: 50 },
          { setNumber: 3, targetReps: '8–10', loadKg: 55 },
        ],
      },
    ],
    synced: true,
  },
  {
    id: 'hist-seed-4',
    divisionId: 'div-c',
    divisionCode: 'C',
    divisionTitle: 'Pernas, Glúteos & Core Completo',
    dateIso: getOffsetIso(5),
    completedAt: new Date(Date.now() - 5 * 86400_000).toISOString(),
    durationSeconds: 3840,
    durationMinutes: 64,
    completedSets: 20,
    totalSets: 20,
    totalVolumeKg: 11240,
    notes: 'Agachamento sólido com 90kg e pausa de 2s na panturrilha.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-c1',
        libraryId: 'agachamento-livre-barra',
        exerciseName: 'Agachamento Livre com Barra',
        muscleGroup: 'Quadríceps',
        maxLoadKg: 90,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '8–10', loadKg: 70 },
          { setNumber: 2, targetReps: '8–10', loadKg: 80 },
          { setNumber: 3, targetReps: '8', loadKg: 90 },
          { setNumber: 4, targetReps: '8', loadKg: 90 },
        ],
      },
      {
        exerciseId: 'ex-c2',
        libraryId: 'leg-press-45',
        exerciseName: 'Leg Press 45°',
        muscleGroup: 'Quadríceps',
        maxLoadKg: 180,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '12', loadKg: 140 },
          { setNumber: 2, targetReps: '10–12', loadKg: 160 },
          { setNumber: 3, targetReps: '10', loadKg: 180 },
        ],
      },
    ],
    synced: true,
  },
  // Sessões do mês anterior para comparativo real Mês Passado vs Mês Atual
  {
    id: 'hist-seed-5',
    divisionId: 'div-a',
    divisionCode: 'A',
    divisionTitle: 'Peito, Ombro & Tríceps',
    dateIso: getOffsetIso(33),
    completedAt: new Date(Date.now() - 33 * 86400_000).toISOString(),
    durationSeconds: 3000,
    durationMinutes: 50,
    completedSets: 16,
    totalSets: 17,
    totalVolumeKg: 5420,
    notes: 'Base do mês anterior — foco em controle escapular.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-a1',
        libraryId: 'supino-inclinado-halteres',
        exerciseName: 'Supino Inclinado com Halteres',
        muscleGroup: 'Peito',
        maxLoadKg: 24,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 22 },
          { setNumber: 2, targetReps: '10–12', loadKg: 22 },
          { setNumber: 3, targetReps: '8–10', loadKg: 24 },
          { setNumber: 4, targetReps: '8–10', loadKg: 24 },
        ],
      },
      {
        exerciseId: 'ex-a2',
        libraryId: 'supino-maquina-articulado',
        exerciseName: 'Supino Reto Articulado (Máquina)',
        muscleGroup: 'Peito',
        maxLoadKg: 50,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 45 },
          { setNumber: 2, targetReps: '10–12', loadKg: 45 },
          { setNumber: 3, targetReps: '8–10', loadKg: 50 },
        ],
      },
    ],
    synced: true,
  },
  {
    id: 'hist-seed-6',
    divisionId: 'div-b',
    divisionCode: 'B',
    divisionTitle: 'Costas, Posterior de Ombro & Bíceps',
    dateIso: getOffsetIso(36),
    completedAt: new Date(Date.now() - 36 * 86400_000).toISOString(),
    durationSeconds: 3300,
    durationMinutes: 55,
    completedSets: 17,
    totalSets: 17,
    totalVolumeKg: 6820,
    notes: 'Mês passado — ajuste de pegada na puxada frontal.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-b1',
        libraryId: 'puxada-alta-frontal',
        exerciseName: 'Puxada Alta Frontal na Polia',
        muscleGroup: 'Costas',
        maxLoadKg: 52.5,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10–12', loadKg: 45 },
          { setNumber: 2, targetReps: '8–10', loadKg: 50 },
          { setNumber: 3, targetReps: '8–10', loadKg: 52.5 },
          { setNumber: 4, targetReps: '8–10', loadKg: 52.5 },
        ],
      },
      {
        exerciseId: 'ex-b2',
        libraryId: 'remada-curvada-barra',
        exerciseName: 'Remada Curvada com Barra',
        muscleGroup: 'Costas',
        maxLoadKg: 52,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '10', loadKg: 45 },
          { setNumber: 2, targetReps: '10', loadKg: 50 },
          { setNumber: 3, targetReps: '8–10', loadKg: 52 },
          { setNumber: 4, targetReps: '8–10', loadKg: 52 },
        ],
      },
    ],
    synced: true,
  },
  {
    id: 'hist-seed-7',
    divisionId: 'div-c',
    divisionCode: 'C',
    divisionTitle: 'Pernas, Glúteos & Core Completo',
    dateIso: getOffsetIso(39),
    completedAt: new Date(Date.now() - 39 * 86400_000).toISOString(),
    durationSeconds: 3600,
    durationMinutes: 60,
    completedSets: 19,
    totalSets: 20,
    totalVolumeKg: 9650,
    notes: 'Mês anterior — base técnica de agachamento e Leg 45°.',
    exerciseSnapshots: [
      {
        exerciseId: 'ex-c1',
        libraryId: 'agachamento-livre-barra',
        exerciseName: 'Agachamento Livre com Barra',
        muscleGroup: 'Quadríceps',
        maxLoadKg: 80,
        completedSets: 4,
        totalSets: 4,
        setsDetail: [
          { setNumber: 1, targetReps: '8–10', loadKg: 65 },
          { setNumber: 2, targetReps: '8–10', loadKg: 75 },
          { setNumber: 3, targetReps: '8', loadKg: 80 },
          { setNumber: 4, targetReps: '8', loadKg: 80 },
        ],
      },
      {
        exerciseId: 'ex-c2',
        libraryId: 'leg-press-45',
        exerciseName: 'Leg Press 45°',
        muscleGroup: 'Quadríceps',
        maxLoadKg: 155,
        completedSets: 3,
        totalSets: 3,
        setsDetail: [
          { setNumber: 1, targetReps: '12', loadKg: 130 },
          { setNumber: 2, targetReps: '10–12', loadKg: 145 },
          { setNumber: 3, targetReps: '10', loadKg: 155 },
        ],
      },
    ],
    synced: true,
  },
];

export const DEFAULT_WEIGHT_ENTRIES: BodyWeightEntry[] = [
  { id: 'w-0', dateIso: getOffsetIso(42), weightKg: 80.8, note: 'Avaliação mês passado', synced: true },
  { id: 'w-1', dateIso: getOffsetIso(32), weightKg: 80.1, note: 'Fechamento mês anterior', synced: true },
  { id: 'w-2', dateIso: getOffsetIso(14), weightKg: 79.2, note: 'Ajuste de rotina', synced: true },
  { id: 'w-3', dateIso: getOffsetIso(7), weightKg: 78.7, note: 'Constância 5x/sem', synced: true },
  { id: 'w-4', dateIso: getOffsetIso(1), weightKg: 78.4, note: 'Progressão de força', synced: true },
];

export const DEFAULT_BIOIMPEDANCE_ASSESSMENTS: BioimpedanceAssessment[] = [
  {
    id: 'bio-seed-2',
    clientKey: 'egym-aluno-local',
    alunoNome: 'Atleta EJYM',
    dateIso: getOffsetIso(3),
    weightKg: 78.4,
    bodyFatPct: 15.8,
    fatMassKg: 12.4,
    leanMassKg: 66.0,
    skeletalMuscleKg: 37.9,
    bodyWaterPct: 60.4,
    visceralFat: 4,
    bmrKcal: 1848,
    trainerNotes:
      'Excelente recomposição corporal: +1,5 kg de massa muscular esquelética com redução de 2,8% de gordura corporal.',
    recordedBy: 'treinador',
    createdAt: new Date(Date.now() - 3 * 86400_000).toISOString(),
    synced: true,
  },
  {
    id: 'bio-seed-1',
    clientKey: 'egym-aluno-local',
    alunoNome: 'Atleta EJYM',
    dateIso: getOffsetIso(45),
    weightKg: 80.8,
    bodyFatPct: 18.6,
    fatMassKg: 15.0,
    leanMassKg: 65.8,
    skeletalMuscleKg: 36.4,
    bodyWaterPct: 58.2,
    visceralFat: 6,
    bmrKcal: 1810,
    trainerNotes:
      'Avaliação inicial de entrada na periodização EJ Consultoria.',
    recordedBy: 'treinador',
    createdAt: new Date(Date.now() - 45 * 86400_000).toISOString(),
    synced: true,
  },
];

export const DEFAULT_CURIOSITIES: TrainingCuriosity[] = [
  {
    id: 'cur-seed-1',
    titulo: 'Por que controlar 2–3s na descida acelera a hipertrofia?',
    categoria: 'Biomecânica',
    resumo:
      'A fase excêntrica gera maior tensão mecânica por fibra recrutada e protege tendões e articulações.',
    conteudoCompleto:
      'Muitos praticantes concentram toda a atenção em "subir o peso" e deixam a carga despencar na volta. Na fisiologia muscular, porém, a fase excêntrica (alongamento sob carga) é capaz de sustentar maior tensão mecânica com menor gasto energético, estimulando fortemente a sinalização hipertrófica e o fortalecimento tendíneo.\n\nNa prática da EJ Consultoria: adote uma cadência controlada de 2 a 3 segundos na descida, pause brevemente sem quicar a carga e execute a subida com intenção firme. Você vai sentir o músculo-alvo trabalhar com menos desgaste articular.',
    fonteCientifica: 'Schoenfeld et al., Journal of Strength & Conditioning Research',
    criadoEm: new Date(Date.now() - 86400_000).toISOString(),
    geradoPor: 'curadoria_ej',
  },
  {
    id: 'cur-seed-2',
    titulo: 'Descanso de 90s a 120s constrói mais músculo que descansar 30s',
    categoria: 'Hipertrofia',
    resumo:
      'Recuperar melhor entre séries preserva o volume de carga e a qualidade das repetições estimulantes.',
    conteudoCompleto:
      'A sensação de queimação causada por descansos curtíssimos (30 segundos) frequentemente engana: ela aumenta a fadiga metabólica aguda, mas reduz drasticamente o número de repetições e a carga que você consegue mover nas séries seguintes.\n\nEvidências consistentes mostram que intervalos de 90 a 120 segundos em exercícios multiarticulares (como supino, agachamento e remada) e 60 a 90 segundos em isoladores permitem maior volume total efetivo e superior ganho de massa muscular. Use o cronômetro do EJYM para manter seu descanso consistente.',
    fonteCientifica: 'Grgic et al., Sports Medicine — Rest Interval Duration & Hypertrophy',
    criadoEm: new Date(Date.now() - 2 * 86400_000).toISOString(),
    geradoPor: 'curadoria_ej',
  },
  {
    id: 'cur-seed-3',
    titulo: 'Creatina funciona por saturação crônica — horário importa menos que constância',
    categoria: 'Suplementação',
    resumo:
      'A dose diária de 0,07g/kg tomada todos os dias — inclusive nos dias de descanso — mantém estoques cheios.',
    conteudoCompleto:
      'A creatina monohidratada não atua como um estimulante agudo igual à cafeína. Seu efeito vem do aumento gradual dos estoques intramusculares de fosfocreatina, permitindo regenerar ATP mais rápido em esforços intensos e sustentar 1 a 2 repetições extras nas séries pesadas.\n\nUse a Calculadora de Creatina na aba Explorar (0,07g × seu peso corporal) e tome no horário em que for mais fácil lembrar todos os dias, junto a uma refeição.',
    fonteCientifica: 'ISSN Position Stand: Safety and Efficacy of Creatine Supplementation',
    criadoEm: new Date(Date.now() - 2 * 86400_000).toISOString(),
    geradoPor: 'curadoria_ej',
  },
  {
    id: 'cur-seed-4',
    titulo: 'Dormir menos de 6h reduz a síntese proteica e aumenta a percepção de esforço',
    categoria: 'Recuperação',
    resumo:
      'O treino dá o estímulo, mas a reconstrução real das fibras e a regulação hormonal ocorrem no sono profundo.',
    conteudoCompleto:
      'Estudos controlados mostram que a privação parcial de sono (5h a 5h30 por noite) eleva o cortisol, reduz a sensibilidade à insulina e prejudica a taxa de síntese proteica miofibrilar — além de derrubar a coordenação motora em exercícios compostos.\n\nPriorize de 7h a 8h de sono consistente, reduza telas 40 minutos antes de deitar e ajuste o volume semanal quando estiver em semanas de alta demanda de trabalho ou estudo.',
    fonteCientifica: 'Lamon et al., Physiological Reports — Sleep Deprivation & Muscle Protein Synthesis',
    criadoEm: new Date(Date.now() - 2 * 86400_000).toISOString(),
    geradoPor: 'curadoria_ej',
  },
];

export const DEFAULT_TRAINER_NOTIFICATIONS: TrainerNotification[] = [
  {
    id: 'notif-seed-1',
    alunoNome: 'João Silva',
    alunoWhatsapp: '5575999123456',
    fichaCodigo: 'A',
    fichaTitulo: 'Peito, Ombro & Tríceps',
    duracaoMin: 52,
    volumeTotalKg: 6380,
    resumoCargas: 'Supino Inclinado: 28kg · Supino Máquina: 55kg',
    mensagem:
      'João Silva finalizou o Treino A em 52 min — Supino Inclinado: 28kg',
    lida: false,
    createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
  },
  {
    id: 'notif-seed-2',
    alunoNome: 'Mariana Costa',
    alunoWhatsapp: '5575998765432',
    fichaCodigo: 'C',
    fichaTitulo: 'Pernas, Glúteos & Core Completo',
    duracaoMin: 61,
    volumeTotalKg: 9420,
    resumoCargas: 'Agachamento Livre: 70kg · Elevação Pélvica: 90kg',
    mensagem:
      'Mariana Costa finalizou o Treino C em 61 min — Agachamento Livre: 70kg',
    lida: false,
    createdAt: new Date(Date.now() - 6 * 3600_000).toISOString(),
  },
];

export const DEFAULT_WORKOUT_REQUESTS: WorkoutRequestPayload[] = [
  {
    id: 'req-seed-1',
    clientKey: 'egym-aluno-2',
    alunoNome: 'Lucas Mendes',
    whatsapp: '5575999123456',
    objetivo: 'Hipertrofia',
    nivel: 'Intermediário',
    diasSemana: 4,
    localTreino: 'Academia completa',
    lesoes: 'Leve sensibilidade no ombro direito ao abrir demais no supino',
    observacoes: 'Treino no horário do almoço (50–55 min disponíveis).',
    status: 'Pendente',
    createdAt: new Date(Date.now() - 4 * 3600_000).toISOString(),
    synced: true,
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
      'Busco hipertrofia com 4 treinos na semana e correção biomecânica do agachamento e supino.',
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
      'Quero acompanhamento presencial/híbrido focado em emagrecimento sustentável e força.',
    status: 'em_contato',
    createdAt: new Date(Date.now() - 18 * 3600_000).toISOString(),
    synced: true,
  },
  {
    id: 'lead-seed-3',
    nome: 'Pedro Almeida',
    whatsapp: '5575997112233',
    categoria: 'educacao_corporal',
    origem: 'site_ejc · biomecanica',
    mensagem:
      'Quero aprender a executar melhor dorsais e posteriores para evoluir com autonomia.',
    status: 'novo',
    createdAt: new Date(Date.now() - 28 * 3600_000).toISOString(),
    synced: true,
  },
];

export const DEFAULT_ROTEIROS: SavedRoteiro[] = [
  {
    id: 'rot-seed-1',
    titulo: 'Protocolo Progressão Dupla · Mesociclo Hipertrofia',
    categoria: 'Periodização',
    origem: 'site_ejc · consultoria',
    conteudo:
      '1. Manter 1 a 2 repetições na reserva (RIR 1–2) nas séries preparatórias.\n2. Subir +2kg a +2.5kg ao atingir o topo da faixa de repetições com cadência 3-1-1-0.\n3. Deload programado na Semana 6 reduzindo 30% do volume.',
    createdAt: new Date(Date.now() - 12 * 3600_000).toISOString(),
    synced: true,
  },
  {
    id: 'rot-seed-2',
    titulo: 'Checklist Biomecânico · Supino & Proteção de Ombro',
    categoria: 'Biomecânica',
    origem: 'ej_consultoria',
    conteudo:
      '• Retração e depressão escapular antes de iniciar a série.\n• Cotovelos no plano escapular (~40°–45°) evitando pinçamento subacromial.\n• Excêntrica em 3 segundos sem quicar a carga.',
    createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(),
    synced: true,
  },
];
