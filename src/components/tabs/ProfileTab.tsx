import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  Bell,
  Bookmark,
  Brain,
  CalendarDays,
  CalendarPlus,
  Camera,
  Check,
  ChevronRight,
  ClipboardList,
  Cloud,
  CloudOff,
  Droplets,
  Flame,
  KeyRound,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Sliders,
  Target,
  TrendingUp,
  Trophy,
  User,
  Utensils,
  X,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import {
  CONSULTATION_CHANNELS,
  WHATSAPP_PHONE,
  buildWhatsAppUrl,
  formatBrazilianPhone,
  normalizeBrazilianPhoneDigits,
  type ConsultationCategoryId,
} from '../../config/contact.ts';
import type { HealthStatus } from '../../lib/api.ts';
import {
  SPRING_NATIVE,
  downloadCalendarReminder,
  triggerHaptic,
} from '../../lib/integrations.ts';
import type {
  ConsultationLead,
  SavedRoteiro,
  TrainerNotification,
  UserProfile,
  WorkoutHistoryEntry,
  WorkoutRequestPayload,
} from '../../types/app.ts';

export type ProfileSubView =
  | 'menu'
  | 'personal'
  | 'consultancy'
  | 'diagnostic'
  | 'history'
  | 'trainer';

interface ProfileTabProps {
  profile: UserProfile;
  subView: ProfileSubView;
  health: HealthStatus;
  history: WorkoutHistoryEntry[];
  notifications: TrainerNotification[];
  workoutRequests: WorkoutRequestPayload[];
  leads: ConsultationLead[];
  roteiros: SavedRoteiro[];
  pendingSyncCount: number;
  isSyncing: boolean;
  onChangeSubView: (view: ProfileSubView) => void;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onMarkNotificationRead: (id: string) => void;
  onManualSync: () => Promise<void>;
  onOpenRequestWorkout: () => void;
  onOpenResetPassword: () => void;
  onRedoDiagnostic: () => void;
  onTrackWhatsAppClick: (category: ConsultationCategoryId, summary: string) => void;
  onSignOut: () => void;
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recente';
  }
}

function SubScreenHeader({
  title,
  onBack,
  rightSlot,
}: {
  title: string;
  onBack: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 pt-1">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(8);
            onBack();
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#111115] px-3 text-xs font-semibold text-[#FAFAFA] transition-colors hover:border-white/20 active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar
        </button>
        <h1 className="truncate font-[family-name:var(--font-display)] text-base font-bold text-[#FAFAFA]">
          {title}
        </h1>
      </div>
      {rightSlot}
    </div>
  );
}

export function ProfileTab({
  profile,
  subView,
  health,
  history,
  notifications,
  workoutRequests,
  leads,
  roteiros,
  pendingSyncCount,
  isSyncing,
  onChangeSubView,
  onSaveProfile,
  onMarkNotificationRead,
  onManualSync,
  onOpenRequestWorkout,
  onOpenResetPassword,
  onRedoDiagnostic,
  onTrackWhatsAppClick,
  onSignOut,
}: ProfileTabProps) {
  const isTrainer = profile.role === 'PROFISSIONAL';
  const activeView: ProfileSubView =
    subView === 'trainer' && !isTrainer ? 'menu' : subView;

  // Formulário da sub-tela "Meu Perfil & Dados Pessoais"
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [photoUrl, setPhotoUrl] = useState(profile.photoUrl ?? '');
  const [whatsappFormatted, setWhatsappFormatted] = useState(
    formatBrazilianPhone(profile.whatsapp)
  );
  const [age, setAge] = useState(String(profile.age));
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [currentWeightKg, setCurrentWeightKg] = useState(
    profile.currentWeightKg.toFixed(1)
  );
  const [targetWeightKg, setTargetWeightKg] = useState(
    profile.targetWeightKg.toFixed(1)
  );
  const [weeklyGoalDays, setWeeklyGoalDays] = useState(profile.weeklyGoalDays);
  const [autoTimer, setAutoTimer] = useState(profile.autoStartRestTimer);
  const [timerSound, setTimerSound] = useState(profile.timerSoundEnabled);
  const [saving, setSaving] = useState(false);

  // Modal de detalhe de sessão na sub-tela "Histórico & Evolução"
  const [selectedHistoryEntry, setSelectedHistoryEntry] =
    useState<WorkoutHistoryEntry | null>(null);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setPhotoUrl(profile.photoUrl ?? '');
    setWhatsappFormatted(formatBrazilianPhone(profile.whatsapp));
    setAge(String(profile.age));
    setHeightCm(String(profile.heightCm));
    setCurrentWeightKg(profile.currentWeightKg.toFixed(1));
    setTargetWeightKg(profile.targetWeightKg.toFixed(1));
    setWeeklyGoalDays(profile.weeklyGoalDays);
    setAutoTimer(profile.autoStartRestTimer);
    setTimerSound(profile.timerSoundEnabled);
  }, [profile]);

  const unreadCount = isTrainer ? notifications.filter((n) => !n.lida).length : 0;
  const isSupabaseLive = health.online && health.database === 'supabase-connected';
  const isConsultancyActive = profile.consultancyStatus === 'ativo_ej';

  const initials =
    profile.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'EJ';

  // Calendário mensal & progressão para a sub-tela Histórico & Evolução
  const monthCalendar = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const trainedSet = new Set(history.map((h) => h.dateIso));
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    const label = now.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric',
    });

    const days = Array.from({ length: daysInMonth }, (_, i) => {
      const dayNum = i + 1;
      const iso = `${prefix}-${String(dayNum).padStart(2, '0')}`;
      return {
        dayNum,
        iso,
        trained: trainedSet.has(iso),
        isToday: dayNum === now.getDate(),
      };
    });

    return {
      label,
      days,
      trainedCount: days.filter((d) => d.trained).length,
    };
  }, [history]);

  const loadProgressions = useMemo(() => {
    const byExercise = new Map<
      string,
      Array<{ dateIso: string; maxLoadKg: number; name: string }>
    >();
    const chronological = [...history].sort((a, b) =>
      a.dateIso.localeCompare(b.dateIso)
    );

    for (const entry of chronological) {
      for (const snap of entry.exerciseSnapshots) {
        if (snap.maxLoadKg <= 0) continue;
        const key = snap.exerciseName.toLowerCase();
        const list = byExercise.get(key) ?? [];
        list.push({
          dateIso: entry.dateIso,
          maxLoadKg: snap.maxLoadKg,
          name: snap.exerciseName,
        });
        byExercise.set(key, list);
      }
    }

    const out: Array<{
      name: string;
      firstLoad: number;
      latestLoad: number;
      deltaKg: number;
    }> = [];
    for (const [, list] of byExercise) {
      const first = list[0];
      const latest = list[list.length - 1];
      out.push({
        name: latest.name,
        firstLoad: first.maxLoadKg,
        latestLoad: latest.maxLoadKg,
        deltaKg: Number((latest.maxLoadKg - first.maxLoadKg).toFixed(1)),
      });
    }
    return out
      .sort((a, b) => b.deltaKg - a.deltaKg || b.latestLoad - a.latestLoad)
      .slice(0, 6);
  }, [history]);

  const handleSavePersonal = async () => {
    setSaving(true);
    triggerHaptic(14);
    try {
      const normalizedPhone = normalizeBrazilianPhoneDigits(whatsappFormatted);
      await onSaveProfile({
        ...profile,
        displayName: displayName.trim() || 'Atleta EGYM',
        photoUrl: photoUrl.trim() || undefined,
        whatsapp: normalizedPhone || profile.whatsapp,
        role: profile.role,
        age: Math.max(14, Math.min(90, parseInt(age, 10) || profile.age)),
        heightCm: Math.max(120, Math.min(230, Number(heightCm) || profile.heightCm)),
        currentWeightKg: Math.max(
          30,
          Math.min(
            250,
            parseFloat(currentWeightKg.replace(',', '.')) || profile.currentWeightKg
          )
        ),
        targetWeightKg: Math.max(
          30,
          Math.min(
            250,
            parseFloat(targetWeightKg.replace(',', '.')) || profile.targetWeightKg
          )
        ),
        weeklyGoalDays,
        autoStartRestTimer: autoTimer,
        timerSoundEnabled: timerSound,
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  const consultancyDirectUrl = buildWhatsAppUrl(
    `Olá Esdras! Sou ${profile.displayName} no app EGYM. Meu foco atual é ${profile.goal} (${profile.weeklyGoalDays}x/sem) e quero saber como funciona o acompanhamento individual da EJ Consultoria.`
  );

  return (
    <div className="pb-8">
      <AnimatePresence mode="wait" initial={false}>
        {/* ===================== MENU MODULAR PRINCIPAL DO PERFIL ===================== */}
        {activeView === 'menu' && (
          <motion.div
            key="profile-menu"
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={SPRING_NATIVE}
            className="space-y-4 pt-1"
          >
            {/* Topo da Tela: Cartão Resumo Limpo (Avatar, Nome, WhatsApp e Selo Discreto) */}
            <SpotlightCard accent={isConsultancyActive ? 'crimson' : 'silver'} className="p-4">
              <div className="flex items-center gap-3.5">
                <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.12] bg-[#18181E] text-lg font-bold tracking-wider text-[#FAFAFA]">
                  {profile.photoUrl ? (
                    <img
                      src={profile.photoUrl}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h1 className="truncate font-[family-name:var(--font-display)] text-lg font-bold text-[#FAFAFA]">
                    {profile.displayName}
                  </h1>
                  <p className="mt-0.5 flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-xs text-[#A1A1AA]">
                    <Phone className="h-3 w-3 text-[#DC2626]" />
                    <span className="truncate">
                      {profile.whatsapp
                        ? formatBrazilianPhone(profile.whatsapp)
                        : 'WhatsApp não informado'}
                    </span>
                  </p>
                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold ${
                        isConsultancyActive
                          ? 'border-[#DC2626]/55 bg-[#991B1B]/25 text-white'
                          : 'border-white/[0.1] bg-[#09090B] text-[#A1A1AA]'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isConsultancyActive ? 'bg-[#DC2626]' : 'bg-[#A1A1AA]'
                        }`}
                      />
                      {isConsultancyActive
                        ? 'Aluno Ativo EJ Consultoria'
                        : 'Plano Livre'}
                    </span>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            {/* Lista de Navegação em Seções Isoladas */}
            <nav aria-label="Seções do Perfil" className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onChangeSubView('personal');
                }}
                className="glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all hover:border-white/20 active:scale-[0.985]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
                    <User className="h-4 w-4 text-[#DC2626]" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      Meu Perfil &amp; Dados Pessoais
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                      Nome, foto, WhatsApp, senha e medidas
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onChangeSubView('consultancy');
                }}
                className="glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl border-[#DC2626]/30 p-4 text-left transition-all hover:border-[#DC2626]/65 active:scale-[0.985]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/40 bg-[#991B1B]/20 text-white">
                    <Trophy className="h-4 w-4 text-[#DC2626]" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      Quero Acompanhamento
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                      Consultoria EJ ·{' '}
                      {isConsultancyActive
                        ? 'Acompanhamento ativo'
                        : 'Plano personalizado e WhatsApp'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#DC2626] transition-transform group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onChangeSubView('diagnostic');
                }}
                className="glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all hover:border-white/20 active:scale-[0.985]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
                    <Brain className="h-4 w-4 text-[#DC2626]" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      Meu Diagnóstico
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                      {profile.diagnostic
                        ? `Questionário de 6 perguntas · ${profile.diagnostic.objetivoFisico}`
                        : 'Responder questionário de 6 perguntas'}
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  onChangeSubView('history');
                }}
                className="glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl p-4 text-left transition-all hover:border-white/20 active:scale-[0.985]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]">
                    <BarChart3 className="h-4 w-4 text-[#DC2626]" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      Histórico &amp; Evolução
                    </p>
                    <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                      {history.length} sessão(ões) · Calendário e progressão de cargas
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#A1A1AA] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </button>

              {isTrainer && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    onChangeSubView('trainer');
                  }}
                  className="glass-surface group flex w-full items-center justify-between gap-3 rounded-2xl border-[#DC2626]/40 p-4 text-left transition-all hover:border-[#DC2626] active:scale-[0.985]"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/50 bg-[#991B1B]/25 text-white">
                      <Bell className="h-4 w-4 text-[#DC2626]" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 font-[family-name:var(--font-mono)] text-[9px] font-bold text-white">
                          {unreadCount}
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      <p className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                        Painel do Treinador
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#A1A1AA]">
                        {unreadCount} alerta(s) · {workoutRequests.length} solicitação(ões) ·{' '}
                        {leads.length} lead(s)
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#DC2626] transition-transform group-hover:translate-x-0.5" />
                </button>
              )}
            </nav>

            {/* Ação limpa de encerramento de sessão */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  onSignOut();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.08] bg-[#111115] py-3 text-xs font-semibold text-[#A1A1AA] transition-colors hover:border-[#DC2626]/50 hover:text-white active:scale-[0.98]"
              >
                <LogOut className="h-4 w-4 text-[#DC2626]" />
                Sair da Conta
              </button>
              <p className="mt-3 text-center font-[family-name:var(--font-mono)] text-[9px] uppercase tracking-[0.14em] text-[#A1A1AA]/65">
                EGYM · by EJ Consultoria
              </p>
            </div>
          </motion.div>
        )}

        {/* ===================== SUB-TELA 1: MEU PERFIL & DADOS PESSOAIS ===================== */}
        {activeView === 'personal' && (
          <motion.div
            key="profile-personal"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={SPRING_NATIVE}
            className="space-y-4"
          >
            <SubScreenHeader
              title="Dados Pessoais"
              onBack={() => onChangeSubView('menu')}
            />

            <SpotlightCard className="space-y-3.5 p-4">
              {/* Foto / Avatar */}
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.12] bg-[#09090B] text-base font-bold text-white">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <label className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    <Camera className="h-3 w-3 text-[#DC2626]" />
                    URL da Foto de Perfil
                  </label>
                  <input
                    type="url"
                    value={photoUrl}
                    onChange={(e) => setPhotoUrl(e.target.value)}
                    placeholder="https://... (opcional)"
                    className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-xs text-white placeholder:text-[#A1A1AA]/50 focus:border-[#DC2626]/70 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Nome Completo
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  WhatsApp (com DDD)
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                  <Phone className="h-4 w-4 text-[#DC2626]" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={whatsappFormatted}
                    onChange={(e) =>
                      setWhatsappFormatted(formatBrazilianPhone(e.target.value))
                    }
                    placeholder="+55 (75) 99999-9999"
                    className="w-full bg-transparent font-[family-name:var(--font-mono)] text-sm text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* E-mail + Alterar Senha */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2 text-xs text-[#A1A1AA]">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                  <span className="truncate text-[#FAFAFA]">
                    {profile.email || 'Acesso por telefone'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenResetPassword}
                  className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:underline"
                >
                  <KeyRound className="h-3 w-3" />
                  Alterar senha
                </button>
              </div>

              {/* Medidas Corporais Básicas */}
              <div className="border-t border-white/[0.08] pt-3">
                <span className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Medidas Corporais
                </span>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] text-[#A1A1AA]">Peso (kg)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      value={currentWeightKg}
                      onChange={(e) => setCurrentWeightKg(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#A1A1AA]">Altura (cm)</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={heightCm}
                      onChange={(e) => setHeightCm(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#A1A1AA]">Idade (anos)</label>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-[#A1A1AA]">Meta de Peso (kg)</label>
                    <input
                      type="number"
                      inputMode="decimal"
                      step="0.1"
                      value={targetWeightKg}
                      onChange={(e) => setTargetWeightKg(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Meta Semanal */}
              <div>
                <span className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Meta Semanal: {weeklyGoalDays} dias/semana
                </span>
                <div className="mt-1.5 grid grid-cols-5 gap-1.5">
                  {[3, 4, 5, 6, 7].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setWeeklyGoalDays(days)}
                      className={`rounded-xl border py-1.5 font-[family-name:var(--font-mono)] text-xs font-semibold ${
                        weeklyGoalDays === days
                          ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                          : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                      }`}
                    >
                      {days}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferências do Cronômetro */}
              <div className="space-y-2 border-t border-white/[0.08] pt-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <Sliders className="h-3.5 w-3.5 text-[#DC2626]" />
                  Preferências do Treino
                </div>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs text-[#FAFAFA]">
                  <span>Iniciar descanso ao marcar série</span>
                  <input
                    type="checkbox"
                    checked={autoTimer}
                    onChange={(e) => setAutoTimer(e.target.checked)}
                    className="h-4 w-4 accent-[#DC2626]"
                  />
                </label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-xs text-[#FAFAFA]">
                  <span>Alerta sonoro ao finalizar descanso</span>
                  <input
                    type="checkbox"
                    checked={timerSound}
                    onChange={(e) => setTimerSound(e.target.checked)}
                    className="h-4 w-4 accent-[#DC2626]"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePersonal()}
                className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Salvando...' : 'Salvar Dados Pessoais'}
              </button>
            </SpotlightCard>

            {/* Sincronização & Agenda */}
            <div className="glass-surface flex items-center justify-between gap-2 rounded-2xl p-3.5">
              <div className="flex items-center gap-2.5">
                {isSupabaseLive ? (
                  <Cloud className="h-4 w-4 text-[#DC2626]" />
                ) : (
                  <CloudOff className="h-4 w-4 text-[#A1A1AA]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-white">
                    {isSupabaseLive ? 'Supabase Conectado' : 'Modo Offline-First'}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {pendingSyncCount > 0
                      ? `${pendingSyncCount} pendência(s) na fila`
                      : 'Dados protegidos localmente e na nuvem'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    downloadCalendarReminder({
                      title: `EGYM · Check-in EJ Consultoria (${profile.displayName})`,
                      description:
                        'Revisão de evolução, cargas e periodização com Esdras Oliveira.',
                    });
                  }}
                  aria-label="Exportar lembrete na agenda"
                  className="btn-metallic-secondary flex h-8 w-8 items-center justify-center rounded-lg"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#DC2626]" />
                </button>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => void onManualSync()}
                  className="btn-metallic-secondary rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  Sync
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ===================== SUB-TELA 2: QUERO ACOMPANHAMENTO (CONSULTORIA EJ) ===================== */}
        {activeView === 'consultancy' && (
          <motion.div
            key="profile-consultancy"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={SPRING_NATIVE}
            className="space-y-4"
          >
            <SubScreenHeader
              title="Consultoria EJ"
              onBack={() => onChangeSubView('menu')}
            />

            {/* Status Atual do Atendimento */}
            <SpotlightCard accent="crimson" className="space-y-3.5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/50 bg-[#991B1B]/25 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-white">
                    <Trophy className="h-3 w-3 text-[#DC2626]" />
                    {isConsultancyActive
                      ? 'Aluno Ativo EJ Consultoria'
                      : 'Modo Autônomo · Plano Livre'}
                  </span>
                  <h2 className="mt-2.5 font-[family-name:var(--font-display)] text-lg font-bold leading-snug text-white">
                    {isConsultancyActive
                      ? 'Seu acompanhamento individual está ativo'
                      : 'Treine com método, periodização e correção biomecânica'}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    A consultoria da <strong className="text-white">EJ Consultoria</strong>{' '}
                    (Esdras Oliveira) alinha sua ficha de treino, progressão de cargas,
                    execução técnica e rotina real — integrando Mente e Corpo sem protocolos
                    genéricos.
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-xs text-[#FAFAFA]/90">
                {[
                  'Ficha 100% personalizada conforme sua rotina, nível e possíveis lesões',
                  'Controle científico de volume, intensidade e progressão de cargas',
                  'Análise de execução, biomecânica aplicada e suporte direto no WhatsApp',
                ].map((benefit) => (
                  <div key={benefit} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(14);
                    onOpenRequestWorkout();
                  }}
                  className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold"
                >
                  <ClipboardList className="h-4 w-4" />
                  Solicitar Acompanhamento / Ficha Personalizada
                </button>

                <a
                  href={consultancyDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    triggerHaptic(12);
                    onTrackWhatsAppClick(
                      'consultoria_treino',
                      `Solicitação direta de acompanhamento (${profile.goal})`
                    );
                  }}
                  className="btn-metallic-primary flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold"
                >
                  <MessageCircle className="h-4 w-4" />
                  Falar com o Treinador no WhatsApp
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </SpotlightCard>

            {/* 4 Frentes Oficiais da EJ Consultoria */}
            <section className="space-y-2">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Frentes de Atuação · Escolha um canal
              </p>
              {CONSULTATION_CHANNELS.map((channel) => (
                <a
                  key={channel.id}
                  href={buildWhatsAppUrl(
                    channel.defaultMessage(profile.displayName, profile.goal)
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    triggerHaptic(12);
                    onTrackWhatsAppClick(
                      channel.id,
                      `${channel.title} (${channel.pillar})`
                    );
                  }}
                  className="glass-surface group flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-all hover:border-[#DC2626]/60 active:scale-[0.985]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#DC2626]">
                        {channel.code}
                      </span>
                      <span className="rounded-md border border-white/[0.08] bg-[#09090B] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#FAFAFA]">
                        {channel.badge}
                      </span>
                    </div>
                    <h3 className="mt-1 font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      {channel.title}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#A1A1AA]">
                      {channel.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#A1A1AA] group-hover:text-[#DC2626]" />
                </a>
              ))}
            </section>
          </motion.div>
        )}

        {/* ===================== SUB-TELA 3: MEU DIAGNÓSTICO (6 PERGUNTAS) ===================== */}
        {activeView === 'diagnostic' && (
          <motion.div
            key="profile-diagnostic"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={SPRING_NATIVE}
            className="space-y-4"
          >
            <SubScreenHeader
              title="Meu Diagnóstico"
              onBack={() => onChangeSubView('menu')}
            />

            {profile.diagnostic ? (
              <>
                <SpotlightCard accent="crimson" className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Brain className="h-4 w-4 text-[#DC2626]" />
                      <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        Mapa Corpo &amp; Mente (6 Perguntas)
                      </h2>
                    </div>
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                      {formatShortDate(profile.diagnostic.completedAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                    Suas respostas orientam suas metas semanais e o foco do seu treino.
                    Se a sua rotina mudou, você pode refazer o diagnóstico a qualquer momento.
                  </p>
                </SpotlightCard>

                <div className="space-y-2.5">
                  {[
                    {
                      num: '01',
                      label: 'Frequência Semanal & Duração',
                      value: `${profile.diagnostic.frequenciaSemanal}x por semana · ${profile.diagnostic.tempoPorSessao}`,
                      icon: CalendarDays,
                    },
                    {
                      num: '02',
                      label: 'Hidratação Diária',
                      value: profile.diagnostic.hidratacao,
                      icon: Droplets,
                    },
                    {
                      num: '03',
                      label: 'Qualidade da Alimentação',
                      value: profile.diagnostic.alimentacao,
                      icon: Utensils,
                    },
                    {
                      num: '04',
                      label: 'Objetivo Físico Principal',
                      value: profile.diagnostic.objetivoFisico,
                      icon: Target,
                    },
                    {
                      num: '05',
                      label: 'Consciência Corpo & Mente',
                      value: profile.diagnostic.conscienciaCorpoMente,
                      icon: Brain,
                    },
                    {
                      num: '06',
                      label: 'Compromisso de Mudança',
                      value: profile.diagnostic.compromissoMudanca,
                      icon: Flame,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.num}
                        className="glass-surface rounded-2xl p-3.5"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-[family-name:var(--font-mono)] text-[10px] font-bold text-[#DC2626]">
                            {item.num}
                          </span>
                          <Icon className="h-3.5 w-3.5 text-[#A1A1AA]" />
                          <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                            {item.label}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm font-semibold text-[#FAFAFA]">
                          {item.value || 'Não informado'}
                        </p>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    onRedoDiagnostic();
                  }}
                  className="btn-metallic-primary flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-xs font-bold"
                >
                  <RotateCcw className="h-4 w-4" />
                  Refazer Questionário de 6 Perguntas
                </button>
              </>
            ) : (
              <SpotlightCard accent="crimson" className="space-y-4 p-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DC2626]/45 bg-[#991B1B]/20">
                  <Brain className="h-6 w-6 text-[#DC2626]" />
                </div>
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                    Diagnóstico ainda não preenchido
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                    Responda às 6 perguntas rápidas de rotina, hidratação, alimentação,
                    objetivo e mentalidade para personalizar o seu EGYM.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(12);
                    onRedoDiagnostic();
                  }}
                  className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold"
                >
                  Iniciar Diagnóstico de 6 Perguntas
                </button>
              </SpotlightCard>
            )}
          </motion.div>
        )}

        {/* ===================== SUB-TELA 4: HISTÓRICO & EVOLUÇÃO ===================== */}
        {activeView === 'history' && (
          <motion.div
            key="profile-history"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={SPRING_NATIVE}
            className="space-y-4"
          >
            <SubScreenHeader
              title="Histórico & Evolução"
              onBack={() => onChangeSubView('menu')}
            />

            {/* Resumo Rápido */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="glass-surface rounded-2xl p-3.5">
                <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#A1A1AA]">
                  <Award className="h-3.5 w-3.5 text-[#DC2626]" />
                  Sessões Registradas
                </span>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-white">
                  {history.length}
                </p>
              </div>
              <div className="glass-surface rounded-2xl p-3.5">
                <span className="flex items-center gap-1.5 font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#A1A1AA]">
                  <CalendarDays className="h-3.5 w-3.5 text-[#DC2626]" />
                  Dias no Mês
                </span>
                <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-white">
                  {monthCalendar.trainedCount}
                </p>
              </div>
            </div>

            {/* Calendário Mensal de Dias Treinados */}
            <SpotlightCard className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#DC2626]" />
                  <h2 className="font-[family-name:var(--font-display)] text-sm font-bold capitalize text-[#FAFAFA]">
                    {monthCalendar.label}
                  </h2>
                </div>
                <span className="rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-2.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold text-white">
                  {monthCalendar.trainedCount} treino(s)
                </span>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-1.5">
                {monthCalendar.days.map((day) => (
                  <div
                    key={day.iso}
                    className={`flex h-8 items-center justify-center rounded-lg border font-[family-name:var(--font-mono)] text-[11px] font-semibold ${
                      day.trained
                        ? 'border-[#DC2626] bg-[#991B1B]/35 text-white shadow-[0_0_10px_rgba(220,38,38,0.28)]'
                        : day.isToday
                          ? 'border-white/40 bg-[#18181E] text-white'
                          : 'border-white/[0.06] bg-[#09090B] text-[#A1A1AA]'
                    }`}
                  >
                    {day.dayNum}
                  </div>
                ))}
              </div>
            </SpotlightCard>

            {/* Progressão de Cargas */}
            {loadProgressions.length > 0 && (
              <SpotlightCard className="space-y-2.5 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#DC2626]" />
                    <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                      Evolução de Cargas
                    </h2>
                  </div>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                    Máxima
                  </span>
                </div>

                <div className="space-y-2">
                  {loadProgressions.map((item) => {
                    const pct =
                      item.firstLoad > 0
                        ? Math.round((item.deltaKg / item.firstLoad) * 100)
                        : 0;
                    return (
                      <div
                        key={item.name}
                        className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-semibold text-[#FAFAFA]">
                            {item.name}
                          </span>
                          <span
                            className={`shrink-0 rounded-md px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold ${
                              item.deltaKg > 0
                                ? 'border border-[#DC2626]/55 bg-[#991B1B]/30 text-white'
                                : 'bg-[#18181E] text-[#A1A1AA]'
                            }`}
                          >
                            {item.deltaKg > 0
                              ? `+${item.deltaKg}kg (+${pct}%)`
                              : `${item.latestLoad}kg`}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                          <span>Inicial: {item.firstLoad} kg</span>
                          <span className="text-[#FAFAFA]">Atual: {item.latestLoad} kg</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>
            )}

            {/* Sessões Registradas */}
            <div className="space-y-2.5">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Treinos Registrados · Toque para detalhes
              </p>
              {history.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setSelectedHistoryEntry(entry);
                  }}
                  className="glass-surface flex w-full flex-col rounded-2xl p-3.5 text-left transition-all hover:border-[#DC2626]/50 active:scale-[0.985]"
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-[#DC2626]/50 bg-[#991B1B]/25 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-bold text-white">
                          TREINO {entry.divisionCode}
                        </span>
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                          {entry.dateIso}
                        </span>
                      </div>
                      <h3 className="mt-1.5 truncate font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                        {entry.divisionTitle}
                      </h3>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block font-[family-name:var(--font-mono)] text-xs font-bold tabular-nums text-[#FAFAFA]">
                        {entry.totalVolumeKg.toLocaleString('pt-BR')} kg
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                        {entry.durationMinutes} min
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* ===================== SUB-TELA 5: PAINEL DO TREINADOR (PROFISSIONAL) ===================== */}
        {activeView === 'trainer' && isTrainer && (
          <motion.div
            key="profile-trainer"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={SPRING_NATIVE}
            className="space-y-4"
          >
            <SubScreenHeader
              title="Painel do Treinador"
              onBack={() => onChangeSubView('menu')}
              rightSlot={
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => void onManualSync()}
                  className="btn-metallic-secondary inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-semibold"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                  />
                  Sync
                </button>
              }
            />

            <SpotlightCard accent="crimson" className="p-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#DC2626]" />
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    Central do Treinador · Esdras Oliveira
                  </h2>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {unreadCount} alerta(s) novo(s) · {workoutRequests.length}{' '}
                    solicitação(ões) · {leads.length} lead(s)
                  </p>
                </div>
              </div>
            </SpotlightCard>

            {/* 1. Notificações de Treinos Finalizados */}
            <section className="space-y-2.5">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Treinos Finalizados ({notifications.length})
              </p>

              <div className="space-y-2">
                {notifications.map((notif) => {
                  const studentPhone = notif.alunoWhatsapp || WHATSAPP_PHONE;
                  const feedbackUrl = buildWhatsAppUrl(
                    `Fala ${notif.alunoNome}! Vi aqui no EGYM que você finalizou o Treino ${notif.fichaCodigo} (${notif.fichaTitulo}) em ${notif.duracaoMin} min${notif.resumoCargas ? ` (${notif.resumoCargas})` : ''}. Parabéns pela constância! Como sentiu a execução hoje?`,
                    studentPhone
                  );

                  return (
                    <div
                      key={notif.id}
                      className={`glass-surface rounded-2xl p-3.5 ${
                        !notif.lida ? 'border-[#DC2626]/50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {!notif.lida && (
                              <span className="h-2 w-2 rounded-full bg-[#DC2626]" />
                            )}
                            <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                              {notif.alunoNome}
                            </span>
                            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                              · {formatShortDate(notif.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#FAFAFA]/90">
                            {notif.mensagem}
                          </p>
                        </div>

                        {!notif.lida && (
                          <button
                            type="button"
                            onClick={() => onMarkNotificationRead(notif.id)}
                            aria-label="Marcar notificação como lida"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181E] text-[#A1A1AA] hover:text-white"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                          Vol: {notif.volumeTotalKg.toLocaleString('pt-BR')} kg
                        </span>
                        <a
                          href={feedbackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => onMarkNotificationRead(notif.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#DC2626]/55 bg-[#991B1B]/25 px-2.5 py-1.5 text-[11px] font-semibold text-white active:scale-95"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          Feedback no WhatsApp
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. Solicitações de Treino Personalizado */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Solicitações de Consultoria ({workoutRequests.length})
                </p>
                <ClipboardList className="h-3.5 w-3.5 text-[#DC2626]" />
              </div>

              {workoutRequests.map((req) => (
                <div key={req.id} className="glass-surface rounded-2xl p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                          {req.alunoNome}
                        </span>
                        <span className="rounded-md border border-[#DC2626]/50 bg-[#991B1B]/25 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase text-white">
                          {req.status}
                        </span>
                      </div>
                      <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                        {req.objetivo} · {req.nivel} · {req.diasSemana}x/sem (
                        {req.localTreino})
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl(
                        `Olá ${req.alunoNome}! Recebi sua solicitação de treino personalizado no EGYM (${req.objetivo}, ${req.diasSemana}x/sem). Vamos iniciar sua avaliação!`,
                        req.whatsapp || WHATSAPP_PHONE
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-white hover:border-[#DC2626]/70"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>

                  {(req.lesoes || req.observacoes) && (
                    <p className="mt-2 rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5 text-xs text-[#A1A1AA]">
                      {req.lesoes && (
                        <span className="block text-[#FAFAFA]">
                          <strong>Restrições:</strong> {req.lesoes}
                        </span>
                      )}
                      {req.observacoes && (
                        <span className="mt-0.5 block">{req.observacoes}</span>
                      )}
                    </p>
                  )}
                </div>
              ))}
            </section>

            {/* 3. Leads do Site EJC & Roteiros Salvos */}
            <section className="space-y-2">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Leads ({leads.length}) &amp; Roteiros ({roteiros.length})
              </p>
              {leads.slice(0, 6).map((lead) => (
                <div
                  key={lead.id}
                  className="glass-surface flex items-start justify-between gap-2 rounded-2xl p-3.5"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white">{lead.nome}</span>
                    <p className="font-[family-name:var(--font-mono)] text-[10px] text-[#A1A1AA]">
                      {lead.categoria} · {lead.origem}
                    </p>
                    <p className="mt-1 text-xs text-[#FAFAFA]/85">{lead.mensagem}</p>
                  </div>
                  <a
                    href={buildWhatsAppUrl(
                      `Olá ${lead.nome}! Aqui é Esdras Oliveira da EJ Consultoria. Vi seu contato pelo site/EGYM!`,
                      lead.whatsapp || WHATSAPP_PHONE
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-[#09090B] text-[#FAFAFA]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              ))}

              {roteiros.slice(0, 3).map((rot) => (
                <div key={rot.id} className="glass-surface rounded-2xl p-3.5">
                  <div className="flex items-center gap-2">
                    <Bookmark className="h-3.5 w-3.5 text-[#DC2626]" />
                    <span className="truncate text-xs font-bold text-white">
                      {rot.titulo}
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-xs text-[#A1A1AA]">
                    {rot.conteudo}
                  </p>
                </div>
              ))}
            </section>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet de Detalhes de Uma Sessão Passada */}
      <AnimatePresence>
        {selectedHistoryEntry && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setSelectedHistoryEntry(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              className="native-scroll max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-white/[0.08] bg-[#111115] p-4 sm:rounded-3xl"
              style={{ paddingBottom: 'calc(max(var(--sab), 1rem) + 0.5rem)' }}
            >
              <div className="flex items-start justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase text-[#DC2626]">
                    {selectedHistoryEntry.dateIso} · {selectedHistoryEntry.durationMinutes}{' '}
                    min
                  </span>
                  <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                    Treino {selectedHistoryEntry.divisionCode} ·{' '}
                    {selectedHistoryEntry.divisionTitle}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHistoryEntry(null)}
                  aria-label="Fechar detalhes da sessão"
                  className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-[#18181E] text-[#A1A1AA]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5">
                  <span className="text-[10px] text-[#A1A1AA]">Volume Total</span>
                  <p className="font-[family-name:var(--font-mono)] text-sm font-bold text-white">
                    {selectedHistoryEntry.totalVolumeKg.toLocaleString('pt-BR')} kg
                  </p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#09090B] p-2.5">
                  <span className="text-[10px] text-[#A1A1AA]">Séries Concluídas</span>
                  <p className="font-[family-name:var(--font-mono)] text-sm font-bold text-white">
                    {selectedHistoryEntry.completedSets}/{selectedHistoryEntry.totalSets}
                  </p>
                </div>
              </div>

              {selectedHistoryEntry.notes && (
                <p className="mt-3 rounded-xl border border-white/[0.08] bg-[#09090B] p-3 text-xs text-[#A1A1AA]">
                  <strong className="text-white">Observação: </strong>
                  {selectedHistoryEntry.notes}
                </p>
              )}

              <div className="mt-3 space-y-2">
                <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Cargas Utilizadas na Sessão
                </p>
                {selectedHistoryEntry.exerciseSnapshots.map((snap) => (
                  <div
                    key={snap.exerciseId}
                    className="rounded-xl border border-white/[0.08] bg-[#09090B] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">
                        {snap.exerciseName}
                      </span>
                      <span className="font-[family-name:var(--font-mono)] text-xs font-bold text-[#DC2626]">
                        Máx: {snap.maxLoadKg} kg
                      </span>
                    </div>
                    {snap.setsDetail && snap.setsDetail.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {snap.setsDetail.map((s) => (
                          <span
                            key={s.setNumber}
                            className="rounded-md border border-white/[0.08] bg-[#18181E] px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#FAFAFA]"
                          >
                            S{s.setNumber}: {s.loadKg}kg ({s.targetReps})
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
