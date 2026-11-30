import { Cloud, CloudOff, RefreshCw } from 'lucide-react';
import { LogoEJ } from './LogoEJ.tsx';
import type { HealthStatus } from '../lib/api.ts';
import type { UserProfile } from '../types/app.ts';

interface AppHeaderProps {
  profile: UserProfile;
  health: HealthStatus;
  pendingSyncCount: number;
  isSyncing: boolean;
  onSyncClick: () => void;
  onProfileClick: () => void;
}

export function AppHeader({
  profile,
  health,
  pendingSyncCount,
  isSyncing,
  onSyncClick,
  onProfileClick,
}: AppHeaderProps) {
  const initials =
    profile.displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'EJ';

  const isSupabaseLive = health.online && health.database === 'supabase-connected';

  return (
    <header
      className="glass-bar sticky top-0 z-40 w-full border-b border-white/[0.06]"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 0.5rem)' }}
    >
      <div className="mx-auto flex h-14 w-full max-w-[460px] items-center justify-between gap-2 px-4">
        <LogoEJ variant="header" animated />

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onSyncClick}
            aria-label={
              isSupabaseLive
                ? 'Supabase conectado — tocar para sincronizar'
                : 'Modo offline — tocar para tentar reconectar'
            }
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/90 px-3 font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.96]"
          >
            {isSyncing ? (
              <RefreshCw className="h-3 w-3 animate-spin text-[#DC2626]" />
            ) : isSupabaseLive ? (
              <Cloud className="h-3 w-3 text-[#FAFAFA]" />
            ) : (
              <CloudOff className="h-3 w-3 text-[#A1A1AA]" />
            )}
            <span className="uppercase">
              {pendingSyncCount > 0
                ? `${pendingSyncCount} pend.`
                : isSupabaseLive
                  ? 'Online'
                  : 'Offline'}
            </span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isSupabaseLive
                  ? 'bg-[#DC2626] shadow-[0_0_8px_rgba(220,38,38,0.9)]'
                  : 'bg-[#A1A1AA]/70'
              }`}
            />
          </button>

          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Abrir perfil e consultoria"
            className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-white/[0.1] bg-[#1C1C21] text-xs font-bold tracking-wider text-[#FAFAFA] transition-all duration-200 ease-out active:scale-[0.95] active:border-[#DC2626]/70"
          >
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
            <span
              aria-hidden="true"
              className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-[#111115] bg-[#DC2626]"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
