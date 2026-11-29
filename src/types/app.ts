import type { ConsultationCategoryId } from '../config/contact.ts';

export type TabId = 'home' | 'training' | 'evolution' | 'explore' | 'profile';

export type UserRole = 'ALUNO' | 'PROFISSIONAL';

export type AuthProviderType = 'phone' | 'email' | 'google';

export type CoreMuscleGroup =
  | 'Peito'
  | 'Costas'
  | 'Ombros'
  | 'Bíceps'
  | 'Tríceps'
  | 'Quadríceps'
  | 'Posteriores'
  | 'Glúteos'
  | 'Panturrilhas'
  | 'Abdômen';

export type MuscleGroup = CoreMuscleGroup | (string & {});

export type SexOption = 'masculino' | 'feminino';

export type ActivityLevel =
  | 'sedentario'
  | 'leve'
  | 'moderado'
  | 'intenso'
  | 'atleta';

export interface AuthSession {
  userId: string;
  provider: AuthProviderType;
  email?: string;
  whatsapp?: string;
  displayName: string;
  photoUrl?: string;
  role: UserRole;
  authenticatedAt: string;
  isSupabaseAuth: boolean;
}

export type ConsultancyStatus = 'ativo_ej' | 'plano_livre';

export interface DiagnosticOnboarding {
  frequenciaSemanal: number;
  tempoPorSessao: string;
  hidratacao: string;
  alimentacao: string;
  objetivoFisico: string;
  conscienciaCorpoMente: string;
  compromissoMudanca: string;
  completedAt: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  whatsapp: string;
  photoUrl?: string;
  role: UserRole;
  consultancyStatus: ConsultancyStatus;
  goal: string;
  sex: SexOption;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  activityLevel: ActivityLevel;
  weeklyGoalDays: number;
  activePlanName: string;
  // Diagnóstico de 6 perguntas (Onboarding Corpo & Mente)
  onboardingCompleted: boolean;
  diagnostic?: DiagnosticOnboarding | null;
  // Metas salvas das calculadoras fitness
  dailyProteinMinG?: number;
  dailyProteinMaxG?: number;
  dailyCreatineG?: number;
  dailyWaterMl?: number;
  dailyCaloriesTarget?: number;
  tmbCalories?: number;
  tdeeCalories?: number;
  // Preferências do treino
  autoStartRestTimer: boolean;
  timerSoundEnabled: boolean;
  updatedAt: string;
}

export interface ExerciseLibraryItem {
  id: string;
  nomePt: string;
  grupoMuscular: MuscleGroup;
  musculoPrimario: string;
  musculosSecundarios: string[];
  equipamento: string;
  gifUrl: string;
  mediaType?: 'gif' | 'video';
  explicacaoPratica: string;
  biomecanicaTecnica: string;
  instrucoesExecucao: string[];
  dicasPostura: string[];
  errosComuns: string[];
  createdBy?: 'seed' | 'treinador';
}

export interface ExerciseSetState {
  setNumber: number;
  targetReps: string;
  loadKg: number;
  completed: boolean;
}

export interface ExerciseItem {
  id: string;
  libraryId?: string;
  name: string;
  muscleGroup: MuscleGroup | string;
  sets: ExerciseSetState[];
  restSeconds: number;
  tempo: string;
  biomechanicsCue: string;
}

export type WorkoutOrigin = 'ej_consultoria' | 'proprio' | 'terceiros';

export interface WorkoutDivision {
  id: string;
  code: string;
  title: string;
  category?: string;
  focus: string;
  estimatedMinutes: number;
  prescribedBy: string;
  origin: WorkoutOrigin;
  exercises: ExerciseItem[];
}

export interface ExerciseHistorySnapshot {
  exerciseId: string;
  libraryId?: string;
  exerciseName: string;
  muscleGroup: string;
  maxLoadKg: number;
  completedSets: number;
  totalSets: number;
  setsDetail: Array<{ setNumber: number; targetReps: string; loadKg: number }>;
}

export interface WorkoutHistoryEntry {
  id: string;
  divisionId: string;
  divisionCode: string;
  divisionTitle: string;
  dateIso: string; // YYYY-MM-DD
  completedAt: string;
  durationSeconds: number;
  durationMinutes: number;
  completedSets: number;
  totalSets: number;
  totalVolumeKg: number;
  notes?: string;
  exerciseSnapshots: ExerciseHistorySnapshot[];
  synced: boolean;
}

export interface BodyWeightEntry {
  id: string;
  dateIso: string;
  weightKg: number;
  note?: string;
  synced?: boolean;
}

export interface BioimpedanceAssessment {
  id: string;
  clientKey?: string;
  alunoNome?: string;
  dateIso: string; // YYYY-MM-DD
  weightKg: number;
  bodyFatPct: number;
  fatMassKg: number;
  leanMassKg: number;
  skeletalMuscleKg: number;
  bodyWaterPct: number;
  visceralFat: number;
  bmrKcal: number;
  trainerNotes?: string;
  recordedBy: 'aluno' | 'treinador';
  createdAt: string;
  synced?: boolean;
}

export type EvolutionPhotoAngle = 'Frente' | 'Costas' | 'Perfil';

export interface EvolutionPhotoEntry {
  id: string;
  alunoId?: string;
  fotoUrl: string;
  angulo: EvolutionPhotoAngle;
  pesoKg: number;
  observacao?: string;
  dataRegistro: string; // YYYY-MM-DD
  createdAt: string;
  synced?: boolean;
}

export interface StudentSummary {
  clientKey: string;
  nome: string;
  whatsapp: string;
  email?: string;
  objetivo?: string;
}

export interface WorkoutRequestPayload {
  id: string;
  clientKey: string;
  alunoNome: string;
  whatsapp: string;
  objetivo: string;
  nivel: string;
  diasSemana: number;
  localTreino: string;
  lesoes: string;
  observacoes: string;
  status: 'Pendente' | 'Em Análise' | 'Entregue';
  createdAt: string;
  synced: boolean;
}

export interface TrainerNotification {
  id: string;
  alunoNome: string;
  alunoWhatsapp: string;
  fichaCodigo: string;
  fichaTitulo: string;
  duracaoMin: number;
  volumeTotalKg: number;
  resumoCargas: string;
  mensagem: string;
  lida: boolean;
  createdAt: string;
}

export type CuriosityCategory =
  | 'Hipertrofia'
  | 'Nutrição'
  | 'Biomecânica'
  | 'Recuperação'
  | 'Suplementação';

export interface TrainingCuriosity {
  id: string;
  titulo: string;
  categoria: CuriosityCategory | string;
  resumo: string;
  conteudoCompleto: string;
  fonteCientifica: string;
  criadoEm: string;
  geradoPor: 'gemini' | 'treinador' | 'curadoria_ej';
}

export interface ConsultationLead {
  id: string;
  nome: string;
  whatsapp?: string;
  email?: string;
  categoria: ConsultationCategoryId | string;
  origem: string;
  mensagem: string;
  status: string;
  createdAt: string;
  synced: boolean;
}

export interface SavedRoteiro {
  id: string;
  titulo: string;
  categoria: string;
  conteudo: string;
  origem: string;
  createdAt: string;
  synced: boolean;
}

export interface SyncQueueItem {
  id: string;
  endpoint:
    | '/api/alunos'
    | '/api/fichas'
    | '/api/historico'
    | '/api/peso'
    | '/api/bioimpedancia'
    | '/api/fotos-evolucao'
    | '/api/solicitacoes'
    | '/api/notificacoes'
    | '/api/leads'
    | '/api/roteiros';
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface RestTimerState {
  isOpen: boolean;
  isRunning: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  label: string;
}
