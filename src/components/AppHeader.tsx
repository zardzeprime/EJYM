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
  const initials = profile.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'EJ';

  const isSupabaseLive = health.online && health.database === 'supabase-connected';

  return (
    <header
      className="glass-bar sticky top-0 z-40 w-full border-b border-[#26262E]"
      style={{
        paddingTop: 'max(var(--sat), 0.55rem)',
      }}
    >
      <div className="mx-auto flex h-14 w-full max-w-md items-center justify-between gap-2 px-4">
        <LogoEJ variant="header" animated />

        <div className="flex items-center gap-2 shrink-0">
          {/* Status de Banco Supabase / Offline Sync */}
          <button
            type="button"
            onClick={onSyncClick}
            title={
              isSupabaseLive
                ? 'Supabase PostgreSQL conectado'
                : health.online
                  ? 'Armazenamento local ativo (configure DATABASE_URL para Supabase)'
                  : 'Modo offline — dados salvos localmente'
            }
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#26262E] bg-[#0A0A0C]/85 px-2.5 text-[10px] font-[family-name:var(--font-mono)] tracking-wider text-[#D1D5DB] transition-colors active:scale-95"
          >
            {isSyncing ? (
              <RefreshCw className="h-3 w-3 animate-spin text-[#DC2626]" />
            ) : isSupabaseLive ? (
              <Cloud className="h-3 w-3 text-[#D1D5DB]" />
            ) : (
              <CloudOff className="h-3 w-3 text-[#9CA3AF]" />
            )}
            <span className="uppercase">
              {pendingSyncCount > 0
                ? `${pendingSyncCount} pend.`
                : isSupabaseLive
                  ? 'Supabase'
                  : 'Local'}
            </span>
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isSupabaseLive
                  ? 'bg-[#DC2626] shadow-[0_0_8px_rgba(220,38,38,0.85)]'
                  : 'bg-[#9CA3AF]/70'
              }`}
            />
          </button>

          {/* Avatar / Perfil */}
          <button
            type="button"
            onClick={onProfileClick}
            aria-label="Abrir perfil e consultoria"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#26262E] bg-gradient-to-br from-[#1C1C24] to-[#0A0A0C] text-xs font-bold tracking-wider text-white transition-all hover:border-[#DC2626]/70 active:scale-95"
          >
            <span>{initials}</span>
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -bottom-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#121216] bg-[#DC2626]"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
