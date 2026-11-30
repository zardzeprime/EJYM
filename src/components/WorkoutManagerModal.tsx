import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Dumbbell,
  Eye,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  EXERCISE_LIBRARY,
  MUSCLE_GROUPS,
  findLibraryExercise,
} from '../data/exerciseLibrary.ts';
import { buildWhatsAppUrl } from '../config/contact.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { SPRING_SHEET } from '../lib/motion.ts';
import type {
  ExerciseItem,
  ExerciseLibraryItem,
  MuscleGroup,
  UserProfile,
  WorkoutDivision,
} from '../types/app.ts';

export type WorkoutManagerInitialMode = 'menu' | 'request_ej' | 'build' | 'import';

interface WorkoutManagerModalProps {
  isOpen: boolean;
  initialMode?: WorkoutManagerInitialMode;
  profile: UserProfile;
  exerciseLibrary: ExerciseLibraryItem[];
  nextCodeSuggestion: string;
  onClose: () => void;
  onInspectExercise: (ex: ExerciseLibraryItem) => void;
  onOpenAddExercise?: () => void;
  onCreateDivision: (division: WorkoutDivision) => void;
  onSubmitWorkoutRequest: (payload: {
    objetivo: string;
    nivel: string;
    diasSemana: number;
    localTreino: string;
    lesoes: string;
    observacoes: string;
  }) => Promise<void>;
}

const CATEGORY_PRESETS = [
  'Hipertrofia',
  'Upper / Lower',
  'Glúteo Isolado',
  'Cardio & Core',
  'Reabilitação',
  'Treino de Viagem',
  'Força',
  'Full Body',
];

interface BuilderDraftExercise {
  libraryItem: ExerciseLibraryItem;
  setsCount: number;
  targetReps: string;
  restSeconds: number;
  loadKg: number;
}

export function WorkoutManagerModal({
  isOpen,
  initialMode = 'menu',
  profile,
  exerciseLibrary,
  nextCodeSuggestion,
  onClose,
  onInspectExercise,
  onOpenAddExercise,
  onCreateDivision,
  onSubmitWorkoutRequest,
}: WorkoutManagerModalProps) {
  const [mode, setMode] = useState<WorkoutManagerInitialMode>(initialMode);

  // ===== PATH 1: Solicitar Treino ao EJ Consultoria =====
  const [reqObjetivo, setReqObjetivo] = useState('Hipertrofia');
  const [reqNivel, setReqNivel] = useState('Intermediário');
  const [reqDias, setReqDias] = useState(4);
  const [reqLocal, setReqLocal] = useState('Academia completa');
  const [reqLesoes, setReqLesoes] = useState('');
  const [reqObs, setReqObs] = useState('');
  const [reqSubmitted, setReqSubmitted] = useState(false);
  const [reqSaving, setReqSaving] = useState(false);

  // ===== PATH 2: Montar Meu Próprio Treino (Ilimitado) =====
  const [buildCode, setBuildCode] = useState(nextCodeSuggestion);
  const [buildTitle, setBuildTitle] = useState('');
  const [buildCategory, setBuildCategory] = useState('Hipertrofia');
  const [buildFocus, setBuildFocus] = useState('Hipertrofia Personalizada');
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'Todos'>('Todos');
  const [draftExercises, setDraftExercises] = useState<BuilderDraftExercise[]>([]);

  // ===== PATH 3: Importar Treino de Terceiros (Ilimitado) =====
  const [impCode, setImpCode] = useState(nextCodeSuggestion);
  const [impTitle, setImpTitle] = useState('');
  const [impCategory, setImpCategory] = useState('Importado');
  const [impRawText, setImpRawText] = useState(
    'Supino Inclinado com Halteres 4x10 26kg\nCrucifixo no Cabo 3x12 15kg\nElevação Lateral com Halteres 4x15 10kg\nTríceps Corda na Polia 3x12 25kg'
  );

  // Sincroniza modo e sugestão de código de ficha ao abrir o modal (sem setState durante render)
  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setReqSubmitted(false);
    setBuildCode(nextCodeSuggestion);
    setImpCode(nextCodeSuggestion);
  }, [isOpen, initialMode, nextCodeSuggestion]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activeLibrary = exerciseLibrary.length > 0 ? exerciseLibrary : EXERCISE_LIBRARY;

  const availableMuscleGroups = useMemo(() => {
    const dynamic = activeLibrary.map((ex) => ex.grupoMuscular).filter(Boolean);
    return Array.from(new Set<string>([...MUSCLE_GROUPS, ...dynamic]));
  }, [activeLibrary]);

  const filteredLibrary = useMemo(() => {
    const q = searchQuery
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return activeLibrary.filter((ex) => {
      if (muscleFilter !== 'Todos' && ex.grupoMuscular !== muscleFilter) {
        return false;
      }
      if (!q) return true;
      const hay = `${ex.nomePt} ${ex.grupoMuscular} ${ex.musculoPrimario} ${ex.equipamento}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return hay.includes(q);
    });
  }, [activeLibrary, searchQuery, muscleFilter]);

  const parsedImportPreview = useMemo(() => {
    return impRawText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const setsRepsMatch = line.match(/(\d+)\s*[xX×]\s*(\d+(?:[-–]\d+)?)/);
        const loadMatch = line.match(/(\d+(?:[.,]\d+)?)\s*kg/i);
        const cleanName = line
          .replace(/^\d+[.)]\s*/, '')
          .replace(/(\d+)\s*[xX×]\s*(\d+(?:[-–]\d+)?)/, '')
          .replace(/(\d+(?:[.,]\d+)?)\s*kg/i, '')
          .replace(/[—–\-|]+$/, '')
          .trim();

        const matchedLib = findLibraryExercise(cleanName);
        return {
          idx,
          name: cleanName || matchedLib?.nomePt || `Exercício ${idx + 1}`,
          setsCount: setsRepsMatch
            ? Math.min(8, Math.max(1, Number(setsRepsMatch[1])))
            : 3,
          targetReps: setsRepsMatch ? setsRepsMatch[2] : '10–12',
          loadKg: loadMatch ? parseFloat(loadMatch[1].replace(',', '.')) : 20,
          matchedLib,
        };
      });
  }, [impRawText]);

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setReqSaving(true);
    triggerHaptic(16);
    try {
      await onSubmitWorkoutRequest({
        objetivo: reqObjetivo,
        nivel: reqNivel,
        diasSemana: reqDias,
        localTreino: reqLocal,
        lesoes: reqLesoes.trim(),
        observacoes: reqObs.trim(),
      });
      setReqSubmitted(true);
    } finally {
      setReqSaving(false);
    }
  };

  const handleToggleDraftExercise = (item: ExerciseLibraryItem) => {
    triggerHaptic(10);
    setDraftExercises((prev) => {
      if (prev.some((d) => d.libraryItem.id === item.id)) {
        return prev.filter((d) => d.libraryItem.id !== item.id);
      }
      return [
        ...prev,
        {
          libraryItem: item,
          setsCount: 4,
          targetReps: '10–12',
          restSeconds: 90,
          loadKg: 20,
        },
      ];
    });
  };

  const handleSaveBuiltWorkout = () => {
    if (draftExercises.length === 0) return;
    triggerHaptic(18);

    const exercises: ExerciseItem[] = draftExercises.map((d, idx) => ({
      id: `custom-${Date.now()}-${idx}`,
      libraryId: d.libraryItem.id,
      name: d.libraryItem.nomePt,
      muscleGroup: d.libraryItem.grupoMuscular,
      restSeconds: d.restSeconds,
      tempo: '3-0-1-0',
      biomechanicsCue:
        d.libraryItem.dicasPostura[0] ||
        d.libraryItem.instrucoesExecucao[0] ||
        'Execute com amplitude controlada.',
      sets: Array.from({ length: d.setsCount }, (_, sIdx) => ({
        setNumber: sIdx + 1,
        targetReps: d.targetReps,
        loadKg: d.loadKg,
        completed: false,
      })),
    }));

    const cleanCode = (buildCode.trim().slice(0, 24) || nextCodeSuggestion);
    onCreateDivision({
      id: `div-own-${Date.now()}`,
      code: cleanCode,
      title: buildTitle.trim() || `${cleanCode} · Personalizado`,
      category: buildCategory.trim() || 'Personalizado',
      focus: buildFocus.trim() || buildCategory.trim() || 'Ficha Própria · EJYM',
      estimatedMinutes: Math.max(20, exercises.length * 9),
      prescribedBy: `Montado por ${profile.displayName}`,
      origin: 'proprio',
      exercises,
    });

    setDraftExercises([]);
    setBuildTitle('');
    onClose();
  };

  const handleSaveImportedWorkout = () => {
    if (parsedImportPreview.length === 0) return;
    triggerHaptic(18);

    const exercises: ExerciseItem[] = parsedImportPreview.map((item, idx) => ({
      id: `imp-${Date.now()}-${idx}`,
      libraryId: item.matchedLib?.id,
      name: item.matchedLib?.nomePt ?? item.name,
      muscleGroup: item.matchedLib?.grupoMuscular ?? 'Geral',
      restSeconds: 75,
      tempo: '2-1-1-0',
      biomechanicsCue:
        item.matchedLib?.dicasPostura[0] ||
        'Toque no nome do exercício para ver o guia anatômico e biomecânica.',
      sets: Array.from({ length: item.setsCount }, (_, sIdx) => ({
        setNumber: sIdx + 1,
        targetReps: item.targetReps,
        loadKg: item.loadKg,
        completed: false,
      })),
    }));

    const cleanCode = (impCode.trim().slice(0, 24) || nextCodeSuggestion);
    onCreateDivision({
      id: `div-imp-${Date.now()}`,
      code: cleanCode,
      title: impTitle.trim() || `${cleanCode} · Importado`,
      category: impCategory.trim() || 'Importado',
      focus: 'Treino Externo Importado',
      estimatedMinutes: Math.max(20, exercises.length * 9),
      prescribedBy: 'Importado pelo Aluno · EJYM',
      origin: 'terceiros',
      exercises,
    });

    setImpTitle('');
    onClose();
  };

  const requestWhatsAppMsg = `Olá Esdras! Acabei de solicitar um treino personalizado pelo app EJYM.\n• Nome: ${profile.displayName}\n• Objetivo: ${reqObjetivo}\n• Nível: ${reqNivel}\n• Frequência: ${reqDias}x/semana (${reqLocal})${reqLesoes ? `\n• Restrições/Lesões: ${reqLesoes}` : ''}${reqObs ? `\n• Obs: ${reqObs}` : ''}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex items-end justify-center bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SPRING_SHEET}
            onClick={(e) => e.stopPropagation()}
            className="native-scroll relative max-h-[92dvh] w-full max-w-[460px] overflow-y-auto rounded-t-3xl border-t border-white/[0.08] bg-[#141417]"
            style={{ paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 1.5rem) + 0.75rem)' }}
          >
            {/* Header sticky */}
            <div className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#141417]/95 px-5 pt-2.5 pb-3.5 backdrop-blur-md">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
              <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {mode !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('menu');
                      setReqSubmitted(false);
                    }}
                    aria-label="Voltar"
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-[#1C1C21] text-[#FAFAFA] active:scale-95"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.18em] text-[#DC2626]">
                    Gestão de Treinos · EJYM
                  </span>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-[#FAFAFA]">
                    {mode === 'menu'
                      ? 'Adicionar / Gerenciar Treino'
                      : mode === 'request_ej'
                        ? 'Solicitar Treino ao EJ'
                        : mode === 'build'
                          ? 'Montar Meu Próprio Treino'
                          : 'Importar Treino de Terceiros'}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar gestão de treinos"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.07] bg-[#1C1C21] text-[#A1A1AA] active:scale-95 active:text-white"
              >
                <X className="h-4 w-4" />
              </button>
              </div>
            </div>

            <div className="p-5">
              {/* MENU PRINCIPAL — 3 CAMINHOS COMPLETOS */}
              {mode === 'menu' && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setReqSubmitted(false);
                      setMode('request_ej');
                    }}
                    className="group relative flex w-full items-start gap-3.5 overflow-hidden rounded-2xl border border-[#DC2626]/45 bg-gradient-to-br from-[#991B1B]/20 to-[#111115] p-4 text-left transition-transform active:scale-[0.98]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/30 text-white">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#DC2626]">
                        01 · Recomendado
                      </span>
                      <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        Solicitar Treino ao Profissional (EJ Consultoria)
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                        Preencha seu objetivo, rotina e restrições para Esdras Oliveira
                        prescrever sua periodização sob medida.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setMode('build');
                    }}
                    className="flex w-full items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-[#18181E]/75 p-4 text-left transition-all hover:border-white/20 active:scale-[0.98]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
                      <Dumbbell className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                        02 · Construtor Visual
                      </span>
                      <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        Montar Meu Próprio Treino
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                        Pesquise na Biblioteca de Exercícios com guia prático e biomecânica,
                        defina séries, repetições e descanso.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setMode('import');
                    }}
                    className="flex w-full items-start gap-3.5 rounded-2xl border border-white/[0.08] bg-[#18181E]/75 p-4 text-left transition-all hover:border-white/20 active:scale-[0.98]"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
                      <ClipboardPaste className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-wider text-[#A1A1AA]">
                        03 · Treino Externo
                      </span>
                      <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        Importar / Adicionar Treino de Terceiros
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                        Cole sua ficha atual linha por linha e vincule automaticamente à
                        Biblioteca de Exercícios e ao cronômetro do EJYM.
                      </p>
                    </div>
                  </button>
                </div>
              )}

              {/* CAMINHO 1: FORMULÁRIO GUIADO PARA SOLICITAR AO EJ */}
              {mode === 'request_ej' &&
                (reqSubmitted ? (
                  <div className="space-y-4 py-3 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#DC2626]/60 bg-[#991B1B]/25">
                      <CheckCircle2 className="h-7 w-7 text-[#DC2626]" />
                    </div>
                    <div>
                      <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-white">
                        Solicitação Enviada ao EJ!
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                        Seu pedido foi registrado com status{' '}
                        <strong className="text-white">Pendente</strong> no banco da EJ
                        Consultoria. Toque abaixo para agilizar o atendimento direto no
                        WhatsApp.
                      </p>
                    </div>

                    <a
                      href={buildWhatsAppUrl(requestWhatsAppMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold"
                    >
                      Notificar Treinador no WhatsApp
                      <ArrowUpRight className="h-4 w-4" />
                    </a>

                    <button
                      type="button"
                      onClick={onClose}
                      className="btn-metallic-secondary w-full rounded-xl py-2.5 text-xs font-semibold"
                    >
                      Voltar aos Treinos
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitRequest} className="space-y-3.5">
                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        1. Objetivo Principal
                      </label>
                      <div className="mt-1.5 grid grid-cols-2 gap-2">
                        {['Hipertrofia', 'Emagrecimento', 'Força', 'Condicionamento'].map(
                          (obj) => (
                            <button
                              key={obj}
                              type="button"
                              onClick={() => setReqObjetivo(obj)}
                              className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                                reqObjetivo === obj
                                  ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                                  : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                              }`}
                            >
                              {obj}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        2. Nível Atual
                      </label>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {['Iniciante', 'Intermediário', 'Avançado'].map((niv) => (
                          <button
                            key={niv}
                            type="button"
                            onClick={() => setReqNivel(niv)}
                            className={`rounded-xl border py-2 text-[11px] font-semibold ${
                              reqNivel === niv
                                ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                                : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                            }`}
                          >
                            {niv}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        3. Dias disponíveis na semana: {reqDias}x
                      </label>
                      <div className="mt-1.5 grid grid-cols-6 gap-1.5">
                        {[2, 3, 4, 5, 6, 7].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setReqDias(d)}
                            className={`rounded-xl border py-2 font-[family-name:var(--font-mono)] text-xs font-semibold ${
                              reqDias === d
                                ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                                : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                            }`}
                          >
                            {d}x
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        4. Local de Treino
                      </label>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {['Academia completa', 'Condomínio', 'Casa'].map((loc) => (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => setReqLocal(loc)}
                            className={`rounded-xl border px-2 py-2 text-[11px] font-semibold ${
                              reqLocal === loc
                                ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                                : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                            }`}
                          >
                            {loc}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        5. Lesões ou dores articulares (se houver)
                      </label>
                      <input
                        type="text"
                        value={reqLesoes}
                        onChange={(e) => setReqLesoes(e.target.value)}
                        placeholder="Ex.: Desconforto no ombro direito ou joelho"
                        className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                        6. Observações livres
                      </label>
                      <textarea
                        rows={2}
                        value={reqObs}
                        onChange={(e) => setReqObs(e.target.value)}
                        placeholder="Tempo disponível por sessão, prioridades musculares..."
                        className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-sm text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={reqSaving}
                      className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                      {reqSaving ? 'Enviando solicitação...' : 'Enviar Solicitação ao EJ Consultoria'}
                    </button>
                  </form>
                ))}

              {/* CAMINHO 2: CONSTRUTOR VISUAL ILIMITADO */}
              {mode === 'build' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-[106px_1fr] gap-2">
                    <input
                      type="text"
                      maxLength={24}
                      value={buildCode}
                      onChange={(e) => setBuildCode(e.target.value)}
                      placeholder="Ex.: Lower 1"
                      className="font-numeric rounded-xl border border-white/[0.08] bg-[#09090B] px-2.5 py-2.5 text-center text-xs font-bold text-white focus:border-[#DC2626]/70 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={buildTitle}
                      onChange={(e) => setBuildTitle(e.target.value)}
                      placeholder="Nome livre (ex.: Glúteo Isolado, Upper 2...)"
                      className="rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                    />
                  </div>

                  {/* Categoria Livre Ilimitada + Atalhos Rápidos */}
                  <div className="space-y-1.5">
                    <input
                      type="text"
                      maxLength={60}
                      value={buildCategory}
                      onChange={(e) => setBuildCategory(e.target.value)}
                      placeholder="Categoria personalizada (ex.: Reabilitação, Treino de Viagem...)"
                      className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                    />
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                      {CATEGORY_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setBuildCategory(preset)}
                          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-medium transition-colors ${
                            buildCategory === preset
                              ? 'border-[#DC2626]/65 bg-[#991B1B]/25 text-white'
                              : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                          }`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={buildFocus}
                    onChange={(e) => setBuildFocus(e.target.value)}
                    placeholder="Foco do ciclo (ex.: Hipertrofia / Força / Mobilidade)"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                  />

                  {/* Exercícios já selecionados na ficha */}
                  {draftExercises.length > 0 && (
                    <div className="space-y-2 rounded-2xl border border-[#DC2626]/35 bg-[#09090B] p-3">
                      <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#DC2626]">
                        Selecionados na Ficha ({draftExercises.length})
                      </p>
                      {draftExercises.map((draft, idx) => (
                        <div
                          key={draft.libraryItem.id}
                          className="rounded-xl border border-white/[0.08] bg-[#111115] p-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-bold text-white">
                              {idx + 1}. {draft.libraryItem.nomePt}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftExercises((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="text-[#A1A1AA] hover:text-[#DC2626]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 grid grid-cols-3 gap-1.5">
                            <label className="text-[9px] text-[#A1A1AA]">
                              Séries
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={draft.setsCount}
                                onChange={(e) => {
                                  const val = Math.min(20, Math.max(1, Number(e.target.value) || 3));
                                  setDraftExercises((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, setsCount: val } : item
                                    )
                                  );
                                }}
                                className="mt-0.5 w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-white"
                              />
                            </label>
                            <label className="text-[9px] text-[#A1A1AA]">
                              Reps
                              <input
                                type="text"
                                value={draft.targetReps}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setDraftExercises((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, targetReps: val } : item
                                    )
                                  );
                                }}
                                className="mt-0.5 w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-white"
                              />
                            </label>
                            <label className="text-[9px] text-[#A1A1AA]">
                              Descanso (s)
                              <input
                                type="number"
                                min={30}
                                max={240}
                                step={15}
                                value={draft.restSeconds}
                                onChange={(e) => {
                                  const val = Math.max(30, Number(e.target.value) || 60);
                                  setDraftExercises((prev) =>
                                    prev.map((item, i) =>
                                      i === idx ? { ...item, restSeconds: val } : item
                                    )
                                  );
                                }}
                                className="mt-0.5 w-full rounded-lg border border-white/[0.08] bg-[#09090B] px-2 py-1 font-[family-name:var(--font-mono)] text-xs text-white"
                              />
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Busca na Biblioteca Anatômica */}
                  <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2">
                    <Search className="h-4 w-4 text-[#A1A1AA]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar na Biblioteca Anatômica..."
                      className="w-full bg-transparent text-xs text-white placeholder:text-[#A1A1AA]/60 focus:outline-none"
                    />
                  </div>

                  {/* Filtro de Grupo Muscular (inclui categorias customizadas) */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto pb-1">
                      {(['Todos', ...availableMuscleGroups] as const).map((group) => (
                        <button
                          key={group}
                          type="button"
                          onClick={() => setMuscleFilter(group)}
                          className={`shrink-0 rounded-lg border px-2.5 py-1 text-[10px] font-semibold ${
                            muscleFilter === group
                              ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                              : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                          }`}
                        >
                          {group}
                        </button>
                      ))}
                    </div>
                    {profile.role === 'PROFISSIONAL' && onOpenAddExercise && (
                      <button
                        type="button"
                        onClick={onOpenAddExercise}
                        className="shrink-0 rounded-lg border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 py-1 text-[10px] font-semibold text-white"
                      >
                        + Exercício
                      </button>
                    )}
                  </div>

                  {/* Lista com prévia do GIF anatômico */}
                  <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
                    {filteredLibrary.map((item) => {
                      const added = draftExercises.some(
                        (d) => d.libraryItem.id === item.id
                      );
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center gap-2.5 rounded-xl border p-2 transition-colors ${
                            added
                              ? 'border-[#DC2626]/65 bg-[#991B1B]/15'
                              : 'border-white/[0.08] bg-[#09090B]/90'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onInspectExercise(item)}
                            className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white"
                            title="Ver GIF completo"
                          >
                            <img
                              src={item.gifUrl}
                              alt={item.nomePt}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          </button>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-bold text-white">
                              {item.nomePt}
                            </p>
                            <p className="truncate text-[10px] text-[#A1A1AA]">
                              {item.grupoMuscular} · {item.equipamento}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onInspectExercise(item)}
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:text-white"
                            aria-label={`Visualizar ${item.nomePt}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleDraftExercise(item)}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                              added
                                ? 'border-[#DC2626] bg-[#DC2626] text-white'
                                : 'border-white/[0.08] bg-[#18181E] text-white'
                            }`}
                            aria-label={added ? 'Remover exercício' : 'Adicionar exercício'}
                          >
                            {added ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={draftExercises.length === 0}
                    onClick={handleSaveBuiltWorkout}
                    className="btn-metallic-primary w-full rounded-xl py-3 text-xs font-bold disabled:opacity-45"
                  >
                    Salvar Minha Ficha ({draftExercises.length} exercício
                    {draftExercises.length === 1 ? '' : 's'})
                  </button>
                </div>
              )}

              {/* CAMINHO 3: IMPORTAR TREINO DE TERCEIROS (ILIMITADO) */}
              {mode === 'import' && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-[106px_1fr] gap-2">
                    <input
                      type="text"
                      maxLength={24}
                      value={impCode}
                      onChange={(e) => setImpCode(e.target.value)}
                      placeholder="Ex.: Upper 2"
                      className="font-numeric rounded-xl border border-white/[0.08] bg-[#09090B] px-2.5 py-2.5 text-center text-xs font-bold text-white focus:border-[#DC2626]/70 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={impTitle}
                      onChange={(e) => setImpTitle(e.target.value)}
                      placeholder="Nome (ex.: Meu Treino Anterior)"
                      className="rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                    />
                  </div>

                  <input
                    type="text"
                    maxLength={60}
                    value={impCategory}
                    onChange={(e) => setImpCategory(e.target.value)}
                    placeholder="Categoria (ex.: Hipertrofia, Cardio & Core, Viagem...)"
                    className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/55 focus:border-[#DC2626]/70 focus:outline-none"
                  />

                  <div>
                    <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Cole sua lista de exercícios (1 por linha)
                    </label>
                    <textarea
                      rows={5}
                      value={impRawText}
                      onChange={(e) => setImpRawText(e.target.value)}
                      placeholder="Ex.: Supino Reto Barra 4x10 60kg"
                      className="mt-1.5 w-full rounded-xl border border-white/[0.08] bg-[#09090B] p-3 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                    />
                  </div>

                  {/* Pré-visualização com vínculo automático à Biblioteca de Exercícios */}
                  <div className="space-y-1.5 rounded-2xl border border-white/[0.08] bg-[#09090B] p-3">
                    <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                      Vínculo Automático · Biblioteca de Exercícios ({parsedImportPreview.length})
                    </p>
                    {parsedImportPreview.map((row) => (
                      <div
                        key={row.idx}
                        className="flex items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#111115] px-2.5 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-white">
                            {row.matchedLib ? row.matchedLib.nomePt : row.name}
                          </p>
                          <p className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                            {row.setsCount}x{row.targetReps} · {row.loadKg}kg
                          </p>
                        </div>
                        {row.matchedLib ? (
                          <button
                            type="button"
                            onClick={() => onInspectExercise(row.matchedLib!)}
                            className="shrink-0 rounded-md border border-[#DC2626]/55 bg-[#991B1B]/25 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-semibold text-white"
                          >
                            Guia Vinculado
                          </button>
                        ) : (
                          <span className="shrink-0 rounded-md border border-white/[0.08] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] text-[#A1A1AA]">
                            Manual
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={parsedImportPreview.length === 0}
                    onClick={handleSaveImportedWorkout}
                    className="btn-metallic-primary w-full rounded-xl py-3 text-xs font-bold disabled:opacity-45"
                  >
                    Importar e Ativar Ficha no EJYM
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
