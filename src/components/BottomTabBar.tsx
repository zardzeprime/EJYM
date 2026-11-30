import { motion } from 'framer-motion';
import {
  Compass,
  Dumbbell,
  Home,
  TrendingUp,
  User,
  type LucideIcon,
} from 'lucide-react';
import type { TabId } from '../types/app.ts';
import { triggerHaptic } from '../lib/integrations.ts';
import { SPRING_PILL } from '../lib/motion.ts';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  completedSetsToday: number;
  unreadNotificationsCount: number;
}

const TABS: Array<{
  id: TabId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'training', label: 'Treinos', icon: Dumbbell },
  { id: 'evolution', label: 'Evolução', icon: TrendingUp },
  { id: 'explore', label: 'Explorar', icon: Compass },
  { id: 'profile', label: 'Perfil', icon: User },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  completedSetsToday,
  unreadNotificationsCount,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="glass-bar fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07]"
      style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 0.5rem)' }}
    >
      <div className="mx-auto grid h-16 w-full max-w-[460px] grid-cols-5 items-center gap-0.5 px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                triggerHaptic(10);
                onSelectTab(tab.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="relative flex h-12 min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl px-1 transition-all duration-200 ease-out active:scale-[0.96] focus-visible:outline-none"
            >
              {active && (
                <>
                  <motion.span
                    layoutId="ejym-active-tab-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl border border-white/[0.07] bg-white/[0.06]"
                  />
                  <motion.span
                    layoutId="ejym-active-tab-indicator"
                    transition={SPRING_PILL}
                    className="absolute -top-[9px] h-[2px] w-7 rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#991B1B] shadow-[0_0_12px_rgba(220,38,38,0.85)]"
                  />
                </>
              )}

              <div className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`h-[19px] w-[19px] transition-colors duration-200 ${
                    active ? 'text-[#DC2626]' : 'text-[#A1A1AA]'
                  }`}
                  strokeWidth={active ? 2.2 : 1.75}
                />

                {tab.id === 'training' && completedSetsToday > 0 && (
                  <span className="font-numeric absolute -top-1.5 -right-2.5 z-20 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[8px] font-bold text-white shadow-[0_0_8px_rgba(220,38,38,0.65)]">
                    {completedSetsToday}
                  </span>
                )}

                {tab.id === 'profile' && unreadNotificationsCount > 0 && (
                  <span className="font-numeric absolute -top-1.5 -right-2.5 z-20 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#DC2626] px-1 text-[8px] font-bold text-white shadow-[0_0_8px_rgba(220,38,38,0.65)]">
                    {unreadNotificationsCount}
                  </span>
                )}
              </div>

              <span
                className={`relative z-10 truncate text-[10px] font-medium tracking-[0.01em] transition-colors duration-200 ${
                  active ? 'font-semibold text-[#FAFAFA]' : 'text-[#A1A1AA]'
                }`}
              >
                {tab.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
