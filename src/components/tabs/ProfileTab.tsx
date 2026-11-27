import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  CalendarPlus,
  Check,
  Cloud,
  CloudOff,
  ClipboardList,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Sliders,
  User,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import { ConsultancyCtaCard } from '../ConsultancyCtaCard.tsx';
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
  UserRole,
  WorkoutRequestPayload,
} from '../../types/app.ts';

interface ProfileTabProps {
  profile: UserProfile;
  health: HealthStatus;
  notifications: TrainerNotification[];
  workoutRequests: WorkoutRequestPayload[];
  leads: ConsultationLead[];
  roteiros: SavedRoteiro[];
  pendingSyncCount: number;
  isSyncing: boolean;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onMarkNotificationRead: (id: string) => void;
  onManualSync: () => Promise<void>;
  onOpenRequestWorkout: () => void;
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

export function ProfileTab({
  profile,
  health,
  notifications,
  workoutRequests,
  leads,
  roteiros,
  pendingSyncCount,
  isSyncing,
  onSaveProfile,
  onMarkNotificationRead,
  onManualSync,
  onOpenRequestWorkout,
  onTrackWhatsAppClick,
  onSignOut,
}: ProfileTabProps) {
  const [section, setSection] = useState<'conta' | 'treinador'>(
    profile.role === 'PROFISSIONAL' ? 'treinador' : 'conta'
  );

  const [displayName, setDisplayName] = useState(profile.displayName);
  const [whatsappFormatted, setWhatsappFormatted] = useState(
    formatBrazilianPhone(profile.whatsapp)
  );
  const [role, setRole] = useState<UserRole>(profile.role);
  const [goal, setGoal] = useState(profile.goal);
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

  const unreadCount = notifications.filter((n) => !n.lida).length;
  const isSupabaseLive = health.online && health.database === 'supabase-connected';

  const handleSave = async () => {
    setSaving(true);
    triggerHaptic(14);
    try {
      const normalizedPhone = normalizeBrazilianPhoneDigits(whatsappFormatted);
      await onSaveProfile({
        ...profile,
        displayName: displayName.trim() || 'Atleta EGYM',
        whatsapp: normalizedPhone || profile.whatsapp,
        role,
        goal: goal.trim() || 'Hipertrofia & Recomposição Corporal',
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

  return (
    <div className="space-y-4 pb-8">
      {/* Header + Sub-abas Minha Conta vs Painel Treinador */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#A1A1AA]">
            EGYM · by EJ Consultoria
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#FAFAFA]">
            Perfil &amp; Consultoria
          </h1>
        </div>

        <div className="relative flex rounded-xl border border-white/[0.08] bg-[#111115] p-1">
          {(['conta', 'treinador'] as const).map((tab) => {
            const active = section === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setSection(tab);
                }}
                className="relative flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
              >
                {active && (
                  <motion.span
                    layoutId="profile-section-pill"
                    transition={SPRING_NATIVE}
                    className="absolute inset-0 rounded-lg border border-[#DC2626]/55 bg-[#991B1B]/25"
                  />
                )}
                <span
                  className={`relative z-10 flex items-center gap-1 ${
                    active ? 'text-white' : 'text-[#A1A1AA]'
                  }`}
                >
                  {tab === 'conta' ? (
                    <>
                      <User className="h-3.5 w-3.5" />
                      Conta
                    </>
                  ) : (
                    <>
                      <Bell className="h-3.5 w-3.5" />
                      Treinador
                      {unreadCount > 0 && (
                        <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#DC2626] px-1 font-[family-name:var(--font-mono)] text-[9px] text-white">
                          {unreadCount}
                        </span>
                      )}
                    </>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {section === 'treinador' ? (
        /* ===================== PAINEL DO TREINADOR / ADMINISTRADOR ===================== */
        <div className="space-y-4">
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-[#DC2626]" />
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                    Central do Treinador · Esdras Oliveira
                  </h2>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {unreadCount} alerta(s) novo(s) · {workoutRequests.length} solicitação(ões)
                    · {leads.length} lead(s)
                  </p>
                </div>
              </div>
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
            </div>
          </SpotlightCard>

          {/* 1. Notificações de Treinos Finalizados pelos Alunos */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
                Treinos Finalizados ({notifications.length})
              </p>
              <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#DC2626]">
                notificacoes_treinador
              </span>
            </div>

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
                Solicitações de Treino ({workoutRequests.length})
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
                      {req.objetivo} · {req.nivel} · {req.diasSemana}x/sem ({req.localTreino})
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
                    {req.observacoes && <span className="block mt-0.5">{req.observacoes}</span>}
                  </p>
                )}
              </div>
            ))}
          </section>

          {/* 3. Leads vindos do Site EJC + Roteiros Salvos */}
          <section className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Leads do Site EJC ({leads.length}) &amp; Roteiros ({roteiros.length})
            </p>
            {leads.slice(0, 4).map((lead) => (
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
        </div>
      ) : (
        /* ===================== MINHA CONTA, WHATSAPP & CONSULTORIA ===================== */
        <>
          <ConsultancyCtaCard
            studentName={profile.displayName}
            studentGoal={profile.goal}
            onRequestPersonalizedWorkout={onOpenRequestWorkout}
            onTrackWhatsAppClick={onTrackWhatsAppClick}
          />

          {/* 4 Frentes Oficiais da EJ Consultoria */}
          <section className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#A1A1AA]">
              Frentes de Atuação · EJ Consultoria (WhatsApp Direto)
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
                  onTrackWhatsAppClick(channel.id, `${channel.title} (${channel.pillar})`);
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

          {/* Dados do Aluno & WhatsApp */}
          <SpotlightCard className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#DC2626]" />
                <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
                  Dados do Perfil &amp; Biometria
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['ALUNO', 'PROFISSIONAL'] as const).map((itemRole) => (
                <button
                  key={itemRole}
                  type="button"
                  onClick={() => setRole(itemRole)}
                  className={`rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    role === itemRole
                      ? 'border-[#DC2626]/70 bg-[#991B1B]/25 text-white'
                      : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                  }`}
                >
                  {itemRole === 'ALUNO' ? 'Modo Aluno' : 'Treinador / Admin'}
                </button>
              ))}
            </div>

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Nome
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                WhatsApp Vinculado
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 focus-within:border-[#DC2626]/70">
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

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Objetivo Principal
              </label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                />
              </div>
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Altura (cm)
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                />
              </div>
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#A1A1AA]">
                  Meta (kg)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white"
                />
              </div>
            </div>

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

            <div className="space-y-2 border-t border-white/[0.08] pt-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sliders className="h-3.5 w-3.5 text-[#DC2626]" />
                Preferências da Sessão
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
                <span>Alerta sonoro metálico ao zerar descanso</span>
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
              onClick={() => void handleSave()}
              className="btn-metallic-primary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Salvando...' : 'Salvar Perfil & Preferências'}
            </button>
          </SpotlightCard>

          {/* Status Supabase + Agenda + Logout */}
          <div className="glass-surface space-y-3 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {isSupabaseLive ? (
                  <Cloud className="h-4 w-4 text-[#DC2626]" />
                ) : (
                  <CloudOff className="h-4 w-4 text-[#A1A1AA]" />
                )}
                <div>
                  <p className="text-xs font-semibold text-white">
                    {isSupabaseLive
                      ? 'Supabase PostgreSQL Conectado'
                      : 'Modo Offline-First (Cache Sincronizável)'}
                  </p>
                  <p className="text-[11px] text-[#A1A1AA]">
                    {pendingSyncCount > 0
                      ? `${pendingSyncCount} pendência(s) na fila de sincronização`
                      : 'Seus treinos nunca se perdem mesmo sem sinal na academia'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void onManualSync()}
                className="btn-metallic-secondary rounded-xl px-3 py-2 text-[11px] font-semibold"
              >
                Sync
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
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
                className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[11px] font-medium"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[#DC2626]" />
                Agenda (.ics)
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  onSignOut();
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-[#DC2626]/40 bg-[#991B1B]/15 py-2.5 text-[11px] font-semibold text-[#FAFAFA] active:scale-[0.98]"
              >
                <LogOut className="h-3.5 w-3.5 text-[#DC2626]" />
                Sair da Conta
              </button>
            </div>

            <p className="pt-1 text-center font-[family-name:var(--font-mono)] text-[9px] tracking-[0.14em] uppercase text-[#A1A1AA]/70">
              EGYM V2 · by EJ Consultoria · Esdras Oliveira
            </p>
          </div>
        </>
      )}
    </div>
  );
}
