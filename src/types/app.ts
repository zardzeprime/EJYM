import type { ConsultationCategoryId } from '../config/contact.ts';

export type TabId = 'home' | 'training' | 'ai' | 'consultancy';

export type UserRole = 'ALUNO' | 'PROFISSIONAL';

export interface UserProfile {
  id: string;
  displayName: string;
  role: UserRole;
  goal: string;
  heightCm: number;
  currentWeightKg: number;
  targetWeightKg: number;
  weeklyGoalDays: number;
  activePlanName: string;
  activeProjectName: string;
  activeProjectStage: string;
  activeProjectProgress: number;
  autoStartRestTimer: boolean;
  timerSoundEnabled: boolean;
  updatedAt: string;
}

export interface ExerciseSetState {
  setNumber: number;
  targetReps: string;
  loadKg: number;
  completed: boolean;
}

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: string;
  sets: ExerciseSetState[];
  restSeconds: number;
  tempo: string;
  biomechanicsCue: string;
}

export interface WorkoutDivision {
  id: string;
  code: string; // 'A', 'B', 'C', 'D'...
  title: string;
  focus: string;
  estimatedMinutes: number;
  prescribedBy: string;
  exercises: ExerciseItem[];
}

export interface WorkoutSessionLog {
  id: string;
  divisionId: string;
  divisionCode: string;
  divisionTitle: string;
  dateIso: string; // YYYY-MM-DD
  completedAt: string;
  durationMinutes: number;
  completedSets: number;
  totalSets: number;
  totalVolumeKg: number;
  notes?: string;
  exerciseSnapshots: Array<{
    exerciseId: string;
    exerciseName: string;
    maxLoadKg: number;
    completedSets: number;
  }>;
  synced: boolean;
}

export interface BodyWeightEntry {
  id: string;
  dateIso: string;
  weightKg: number;
  note?: string;
}

export type AiAssistantMode = 'treino' | 'engenharia_ia' | 'escopo';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  mode: AiAssistantMode;
  content: string;
  timestamp: string;
  provider?: 'gemini' | 'offline-advisor';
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
    | '/api/workouts/logs'
    | '/api/profile'
    | '/api/alunos'
    | '/api/fichas'
    | '/api/leads'
    | '/api/consultations'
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
