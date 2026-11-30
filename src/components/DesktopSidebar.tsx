import { motion } from 'framer-motion';
import {
  Camera,
  Cloud,
  CloudOff,
  Compass,
  Download,
  Dumbbell,
  Home,
  LogOut,
  RefreshCw,
  Smartphone,
  User,
  type LucideIcon,
} from 'lucide-react';
import { LogoEJ } from './LogoEJ.tsx';
import { EJYM_APK_DOWNLOAD_URL, EJYM_APK_FILENAME } from '../config/contact.ts';
import { APP_BUILD_NUMBER, APP_VERSION } from '../config/version.ts';
import type { HealthStatus } from '../lib/api.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { SPRING_PILL } from '../lib/motion.ts';
import type { TabId, UserProfile } from '../types/app.ts';

interface DesktopSidebarProps {
  activeTab: TabId;
  profile: UserProfile;
  health: HealthStatus;
  pendingSyncCount: number;
  isSyncing: boolean;
  unreadNotificationsCount: number;
  photosCount: number;
  onSelectTab: (tab: TabId) => void;
  onSyncClick: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{
  id: TabId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'training', label: 'Meus Treinos', icon: Dumbbell },
  { id: 'evolution', label: 'Evolução & Fotos', icon: Camera },
  { id: 'explore', label: 'Explorar', icon: Compass },
  { id: 'profile', label: 'Perfil & Consultoria', icon: User },
];

/**
 * Sidebar lateral esquerda fixa para Navegador Desktop (viewport >= 768px).
 * No mobile/app Android (< 768px), permanece oculta (`hidden md:flex`) dando espaço
 * à navegação inferior nativa (BottomTabBar).
 */
export function DesktopSidebar({
  activeTab,
  profile,
  health,
  pendingSyncCount,
  isSyncing,
  unreadNotificationsCount,
  photosCount,
  onSelectTab,
  onSyncClick,
  onSignOut,
}: DesktopSidebarProps) {
  const isSupabaseLive = health.online && health.database === 'supabase-connected';
  const initials =
    profile.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'EJ';

  return (
    <aside
      aria-label="Menu principal desktop"
      className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col border-r border-white/[0.06] bg-[#0B0B0F]/95 backdrop-blur-xl md:flex"
    >
      {/* Topo: Identidade Oficial EJYM */}
      <div className="flex h-[74px] items-center justify-between border-b border-white/[0.06] px-5">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="text-left focus-visible:outline-none"
        >
          <LogoEJ variant="header" animated />
        </button>

        <button
          type="button"
          onClick={onSyncClick}
          title={
            isSupabaseLive
              ? 'Supabase PostgreSQL conectado'
              : 'Cache local ativo — sincronização automática ao reconectar'
          }
          className="inline-flex h-7 items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B] px-2.5 font-numeric text-[10px] tracking-wider text-[#FAFAFA] transition-colors hover:border-white/20"
        >
          {isSyncing ? (
            <RefreshCw className="h-3 w-3 animate-spin text-[#DC2626]" />
          ) : isSupabaseLive ? (
            <Cloud className="h-3 w-3 text-[#FAFAFA]" />
          ) : (
            <CloudOff className="h-3 w-3 text-[#A1A1AA]" />
          )}
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isSupabaseLive
                ? 'bg-[#DC2626] shadow-[0_0_8px_rgba(220,38,38,0.9)]'
                : 'bg-[#A1A1AA]/70'
            }`}
          />
        </button>
      </div>

      {/* Links de Navegação */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                triggerHaptic(8);
                onSelectTab(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="relative flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors focus-visible:outline-none"
            >
              {active && (
                <>
                  <motion.span
                    layoutId="desktop-sidebar-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/20 shadow-[0_0_24px_rgba(153,27,27,0.16)]"
                  />
                  <motion.span
                    layoutId="desktop-sidebar-bar"
                    transition={SPRING_PILL}
                    className="absolute top-2.5 bottom-2.5 left-0 w-[3px] rounded-r-full bg-[#DC2626]"
                  />
                </>
              )}

              <span
                className={`relative z-10 flex items-center gap-3 text-[13px] transition-colors ${
                  active
                    ? 'font-semibold text-white'
                    : 'font-medium text-[#A1A1AA] hover:text-[#FAFAFA]'
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    active ? 'text-[#DC2626]' : 'text-[#A1A1AA]'
                  }`}
                  strokeWidth={active ? 2.1 : 1.75}
                />
                <span>{item.label}</span>
              </span>

              {item.id === 'evolution' && photosCount > 0 && (
                <span className="font-numeric relative z-10 rounded-md border border-white/[0.08] bg-[#09090B]/80 px-1.5 py-0.5 text-[10px] text-[#A1A1AA]">
                  {photosCount}
                </span>
              )}

              {item.id === 'profile' && unreadNotificationsCount > 0 && (
                <span className="font-numeric relative z-10 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#DC2626] px-1.5 text-[10px] font-bold text-white">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Card App Android (EJYM.apk) + Rodapé do Usuário */}
      <div className="space-y-3 border-t border-white/[0.06] p-4">
        <div className="rounded-2xl border border-[#DC2626]/25 bg-gradient-to-br from-[#18181E] via-[#111115] to-[#09090B] p-3.5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DC2626]/40 bg-[#991B1B]/25 text-[#DC2626]">
              <Smartphone className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#FAFAFA]">
                App Android
              </p>
              <p className="font-numeric truncate text-[10px] text-[#A1A1AA]">
                {EJYM_APK_FILENAME}
              </p>
            </div>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-[#A1A1AA]">
            Use no celular na academia para cronometrar séries e descanso em tempo real.
          </p>
          <a
            href={EJYM_APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-crimson-accent mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            Baixar {EJYM_APK_FILENAME}
          </a>
        </div>

        {/* Mini Perfil + Status Sync + Sair */}
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/[0.06] bg-[#111115]/80 p-2.5">
          <button
            type="button"
            onClick={() => onSelectTab('profile')}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#18181E] text-xs font-semibold text-[#FAFAFA]">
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
              <p className="truncate text-xs font-semibold text-[#FAFAFA]">
                {profile.displayName}
              </p>
              <p className="font-numeric truncate text-[10px] text-[#A1A1AA]">
                {pendingSyncCount > 0
                  ? `${pendingSyncCount} pend.`
                  : profile.role === 'PROFISSIONAL'
                    ? 'Treinador EJ'
                    : isSupabaseLive
                      ? 'Supabase Online'
                      : 'Cache Local'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sair da conta"
            title="Sair da conta"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B] text-[#A1A1AA] transition-colors hover:border-[#DC2626]/45 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="font-numeric text-center text-[10px] font-medium text-[#A1A1AA]/50">
          EJYM v{APP_VERSION}
          {APP_BUILD_NUMBER > 0 ? ` · build #${APP_BUILD_NUMBER}` : ''}
        </p>
      </div>
    </aside>
  );
}
