import { motion } from 'framer-motion';
import { Compass, Dumbbell, Home, User, type LucideIcon } from 'lucide-react';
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
      className="glass-bar fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.06] md:hidden"
      style={{ paddingBottom: 'max(var(--sab), 0.45rem)' }}
    >
      <div className="mx-auto grid h-16 w-full max-w-[480px] grid-cols-4 items-center gap-1 px-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            activeTab === tab.id ||
            (tab.id === 'training' && activeTab === 'evolution');

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                triggerHaptic(10);
                onSelectTab(tab.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="relative flex h-12 flex-col items-center justify-center gap-1 rounded-xl px-1 focus-visible:outline-none"
            >
              {active && (
                <>
                  <motion.span
                    layoutId="egym-active-tab-pill"
                    transition={SPRING_PILL}
                    className="absolute inset-0 rounded-xl bg-white/[0.05] border border-white/[0.06]"
                  />
                  <motion.span
                    layoutId="egym-active-tab-indicator"
                    transition={SPRING_PILL}
                    className="absolute -top-[9px] h-[2px] w-8 rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#991B1B] shadow-[0_0_12px_rgba(220,38,38,0.85)]"
                  />
                </>
              )}

              <div className="relative z-10 flex items-center justify-center">
                <Icon
                  className={`h-[19px] w-[19px] transition-colors duration-200 ${
                    active ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'
                  }`}
                  strokeWidth={active ? 2.15 : 1.75}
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
                className={`relative z-10 text-[10px] font-medium tracking-[0.01em] transition-colors duration-200 ${
                  active ? 'text-[#FAFAFA]' : 'text-[#A1A1AA]'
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
