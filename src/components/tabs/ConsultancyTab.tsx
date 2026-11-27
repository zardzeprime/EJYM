import { useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  CalendarPlus,
  CheckCircle2,
  Cloud,
  CloudOff,
  FileText,
  Inbox,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sliders,
  User,
} from 'lucide-react';
import { SpotlightCard } from '../SpotlightCard.tsx';
import {
  CONSULTATION_CHANNELS,
  WHATSAPP_PHONE,
  buildWhatsAppUrl,
  type ConsultationCategoryId,
} from '../../config/contact.ts';
import type { HealthStatus } from '../../lib/api.ts';
import type {
  ConsultationLead,
  SavedRoteiro,
  UserProfile,
  UserRole,
} from '../../types/app.ts';
import { downloadCalendarReminder, triggerHaptic } from '../../lib/integrations.ts';

interface ConsultancyTabProps {
  profile: UserProfile;
  health: HealthStatus;
  leads: ConsultationLead[];
  roteiros: SavedRoteiro[];
  pendingSyncCount: number;
  isSyncing: boolean;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onSaveRoteiro: (titulo: string, categoria: string, conteudo: string) => Promise<void>;
  onManualSync: () => Promise<void>;
  onContactWhatsApp: (category: ConsultationCategoryId, summary: string) => void;
}

function formatRelativeDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  } catch {
    return 'Hoje';
  }
}

export function ConsultancyTab({
  profile,
  health,
  leads,
  roteiros,
  pendingSyncCount,
  isSyncing,
  onSaveProfile,
  onSaveRoteiro,
  onManualSync,
  onContactWhatsApp,
}: ConsultancyTabProps) {
  const [section, setSection] = useState<'leads' | 'perfil'>('leads');

  const [displayName, setDisplayName] = useState(profile.displayName);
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

  // Novo roteiro rápido
  const [showNewRoteiro, setShowNewRoteiro] = useState(false);
  const [rotTitulo, setRotTitulo] = useState('');
  const [rotCategoria, setRotCategoria] = useState('treino');
  const [rotConteudo, setRotConteudo] = useState('');

  const handleSave = async () => {
    setSaving(true);
    triggerHaptic(14);
    try {
      await onSaveProfile({
        ...profile,
        displayName: displayName.trim() || 'Atleta EGYM',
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

  const handleCreateRoteiro = async () => {
    if (!rotTitulo.trim() || !rotConteudo.trim()) return;
    triggerHaptic(12);
    await onSaveRoteiro(rotTitulo.trim(), rotCategoria, rotConteudo.trim());
    setRotTitulo('');
    setRotConteudo('');
    setShowNewRoteiro(false);
  };

  const isSupabaseLive = health.online && health.database === 'supabase-connected';

  return (
    <div className="space-y-4 pb-8">
      {/* Cabeçalho + Switcher Gestão/Leads vs Perfil/Suporte */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.18em] text-[#9CA3AF]">
            EGYM · Gestão EJC
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-xl font-bold text-white">
            Consultoria &amp; Leads
          </h1>
        </div>

        <div className="flex rounded-xl border border-[#26262E] bg-[#121216] p-1">
          <button
            type="button"
            onClick={() => setSection('leads')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              section === 'leads'
                ? 'border border-[#DC2626]/50 bg-[#991B1B]/30 text-white'
                : 'text-[#9CA3AF]'
            }`}
          >
            <Inbox className="h-3.5 w-3.5" />
            Leads
          </button>
          <button
            type="button"
            onClick={() => setSection('perfil')}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${
              section === 'perfil'
                ? 'border border-[#DC2626]/50 bg-[#991B1B]/30 text-white'
                : 'text-[#9CA3AF]'
            }`}
          >
            <User className="h-3.5 w-3.5" />
            Perfil
          </button>
        </div>
      </div>

      {section === 'leads' ? (
        <>
          {/* Barra de Status Supabase + Botão Atualizar */}
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {isSupabaseLive ? (
                  <Cloud className="h-4 w-4 text-[#DC2626]" />
                ) : (
                  <CloudOff className="h-4 w-4 text-[#9CA3AF]" />
                )}
                <div>
                  <p className="text-xs font-bold text-white">
                    {isSupabaseLive
                      ? 'Supabase Conectado · Site EJC + EGYM'
                      : 'Modo Offline-First (Cache Local)'}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF]">
                    {leads.length} lead(s) · {roteiros.length} roteiro(s) salvos
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void onManualSync()}
                className="btn-metallic-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`}
                />
                Sync
              </button>
            </div>
          </SpotlightCard>

          {/* Leads & Contatos vindos do site EJC (tabela `leads`) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                Contatos &amp; Leads · Site EJC ({leads.length})
              </p>
              <span className="font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#DC2626]">
                tabela: leads
              </span>
            </div>

            <div className="space-y-2">
              {leads.map((lead) => {
                const replyPhone = lead.whatsapp?.replace(/\D/g, '') || WHATSAPP_PHONE;
                const replyUrl = `https://wa.me/${replyPhone}?text=${encodeURIComponent(
                  `Olá ${lead.nome}! Aqui é Esdras da EJ Consultoria (EGYM). Recebi seu contato sobre "${lead.categoria}" e vamos dar andamento!`
                )}`;

                return (
                  <div
                    key={lead.id}
                    className="glass-surface rounded-2xl p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                            {lead.nome}
                          </span>
                          <span className="rounded-md border border-[#DC2626]/45 bg-[#991B1B]/20 px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#D1D5DB]">
                            {lead.status}
                          </span>
                        </div>
                        <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]">
                          {lead.categoria} · {lead.origem} · {formatRelativeDate(lead.createdAt)}
                        </p>
                      </div>

                      <a
                        href={replyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Responder ${lead.nome} no WhatsApp`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#26262E] bg-[#0A0A0C] text-[#D1D5DB] hover:border-[#DC2626]/70 hover:text-white active:scale-95"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    </div>

                    {lead.mensagem && (
                      <p className="mt-2 rounded-xl border border-[#26262E] bg-[#0A0A0C]/80 px-3 py-2 text-xs leading-relaxed text-[#D1D5DB]">
                        {lead.mensagem}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Roteiros Salvos (tabela `roteiros_salvos`) */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
                Roteiros Salvos ({roteiros.length})
              </p>
              <button
                type="button"
                onClick={() => setShowNewRoteiro((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#26262E] bg-[#121216] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#D1D5DB] hover:border-[#DC2626]/60"
              >
                <Plus className="h-3 w-3 text-[#DC2626]" />
                Novo Roteiro
              </button>
            </div>

            {showNewRoteiro && (
              <div className="glass-surface space-y-2.5 rounded-2xl border-[#DC2626]/45 p-3.5">
                <input
                  type="text"
                  value={rotTitulo}
                  onChange={(e) => setRotTitulo(e.target.value)}
                  placeholder="Título do roteiro ou protocolo"
                  className="w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-sm text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
                />
                <select
                  value={rotCategoria}
                  onChange={(e) => setRotCategoria(e.target.value)}
                  className="w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                >
                  <option value="treino">Treino &amp; Periodização</option>
                  <option value="biomecanica">Biomecânica</option>
                  <option value="ia_web">Engenharia IA &amp; Web</option>
                </select>
                <textarea
                  rows={3}
                  value={rotConteudo}
                  onChange={(e) => setRotConteudo(e.target.value)}
                  placeholder="Anote o protocolo, dicas ou escopo..."
                  className="w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] p-2.5 text-xs text-white placeholder:text-[#9CA3AF]/60 focus:border-[#DC2626]/70 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => void handleCreateRoteiro()}
                  className="btn-metallic-primary w-full rounded-xl py-2 text-xs font-bold"
                >
                  Salvar em roteiros_salvos
                </button>
              </div>
            )}

            <div className="space-y-2">
              {roteiros.map((rot) => (
                <div key={rot.id} className="glass-surface rounded-2xl p-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Bookmark className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" />
                      <h3 className="truncate font-[family-name:var(--font-display)] text-sm font-bold text-white">
                        {rot.titulo}
                      </h3>
                    </div>
                    <span className="shrink-0 font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#9CA3AF]">
                      {formatRelativeDate(rot.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-[10px] text-[#9CA3AF]">
                    {rot.categoria} · {rot.origem}
                  </p>
                  <p className="mt-2 whitespace-pre-line rounded-xl border border-[#26262E] bg-[#0A0A0C]/80 px-3 py-2 text-xs leading-relaxed text-[#D1D5DB]">
                    {rot.conteudo}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Atalho Direto WhatsApp Consultoria */}
          <section className="space-y-2">
            <p className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.16em] text-[#9CA3AF]">
              Suporte &amp; Atendimento Direto · WhatsApp
            </p>
            <div className="space-y-2">
              {CONSULTATION_CHANNELS.slice(0, 3).map((channel) => {
                const url = buildWhatsAppUrl(channel.defaultMessage(profile.displayName));
                return (
                  <a
                    key={channel.id}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      triggerHaptic(12);
                      onContactWhatsApp(
                        channel.id,
                        `${channel.title} · ${channel.pillar}`
                      );
                    }}
                    className="glass-surface group flex items-center justify-between gap-3 rounded-2xl p-3.5 transition-all hover:border-[#DC2626]/65 active:scale-[0.985]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#DC2626]">
                          {channel.code}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {channel.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#9CA3AF]">
                        {channel.subtitle}
                      </p>
                    </div>
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />
                  </a>
                );
              })}
            </div>
          </section>
        </>
      ) : (
        /* Sub-visão Perfil, Plano Ativo & Configurações */
        <>
          <SpotlightCard accent="crimson" className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#DC2626]/60 bg-[#991B1B]/25 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
                  <ShieldCheck className="h-3 w-3" />
                  Plano Ativo · EGYM
                </span>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-base font-bold text-white">
                  {profile.activePlanName}
                </h2>
                <p className="mt-0.5 text-xs text-[#9CA3AF]">
                  Acompanhamento integrado · by EJ Consultoria
                </p>
              </div>
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#DC2626]" />
            </div>
          </SpotlightCard>

          <SpotlightCard className="space-y-3 p-4">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#DC2626]" />
              <h2 className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                Dados do Aluno &amp; Parâmetros Biométricos
              </h2>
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
                      : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
                  }`}
                >
                  {itemRole === 'ALUNO' ? 'Sou Aluno / Cliente' : 'Modo Profissional'}
                </button>
              ))}
            </div>

            <div>
              <label
                htmlFor="profile-name"
                className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]"
              >
                Nome
              </label>
              <input
                id="profile-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="profile-goal"
                className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]"
              >
                Objetivo Principal
              </label>
              <input
                id="profile-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-3 py-2 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label
                  htmlFor="profile-weight"
                  className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#9CA3AF]"
                >
                  Peso (kg)
                </label>
                <input
                  id="profile-weight"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={currentWeightKg}
                  onChange={(e) => setCurrentWeightKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-height"
                  className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#9CA3AF]"
                >
                  Altura (cm)
                </label>
                <input
                  id="profile-height"
                  type="number"
                  inputMode="numeric"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="profile-target"
                  className="block font-[family-name:var(--font-mono)] text-[9px] uppercase text-[#9CA3AF]"
                >
                  Meta (kg)
                </label>
                <input
                  id="profile-target"
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#26262E] bg-[#0A0A0C] px-2.5 py-2 font-[family-name:var(--font-mono)] text-xs text-white focus:border-[#DC2626]/70 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <span className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#9CA3AF]">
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
                        : 'border-[#26262E] bg-[#0A0A0C] text-[#9CA3AF]'
                    }`}
                  >
                    {days}x
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-[#26262E] pt-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sliders className="h-3.5 w-3.5 text-[#DC2626]" />
                Preferências do Treino
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-[#26262E] bg-[#0A0A0C]/80 px-3 py-2.5 text-xs text-[#D1D5DB]">
                <span>Iniciar descanso ao marcar série</span>
                <input
                  type="checkbox"
                  checked={autoTimer}
                  onChange={(e) => setAutoTimer(e.target.checked)}
                  className="h-4 w-4 accent-[#DC2626]"
                />
              </label>

              <label className="flex items-center justify-between gap-3 rounded-xl border border-[#26262E] bg-[#0A0A0C]/80 px-3 py-2.5 text-xs text-[#D1D5DB]">
                <span>Alerta sonoro ao zerar cronômetro</span>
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

          <div className="glass-surface space-y-3 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[#9CA3AF]">
                {pendingSyncCount > 0
                  ? `${pendingSyncCount} pendência(s) offline`
                  : 'Dados sincronizados localmente'}
              </span>
              <button
                type="button"
                disabled={isSyncing}
                onClick={() => void onManualSync()}
                className="font-[family-name:var(--font-mono)] text-[11px] text-[#DC2626]"
              >
                Sincronizar
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  downloadCalendarReminder({
                    title: `EGYM · Check-in EJ Consultoria (${profile.displayName})`,
                    description: `Revisão de evolução e treinos no aplicativo EGYM by EJ Consultoria.`,
                  });
                }}
                className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[11px] font-medium"
              >
                <CalendarPlus className="h-3.5 w-3.5 text-[#DC2626]" />
                Agenda (.ics)
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Olá Esdras! Aqui é ${profile.displayName} falando pelo app EGYM (by EJ Consultoria).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  onContactWhatsApp('suporte_rotina', 'Atalho rápido de suporte EGYM')
                }
                className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[11px] font-medium"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                Suporte WhatsApp
              </a>
            </div>

            <p className="pt-1 text-center font-[family-name:var(--font-mono)] text-[9px] tracking-[0.14em] uppercase text-[#9CA3AF]/70">
              EGYM V1 · by EJ Consultoria · br.com.ejconsultoria.app
            </p>
          </div>
        </>
      )}
    </div>
  );
}
