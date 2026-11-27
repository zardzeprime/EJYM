import { motion } from 'framer-motion';
import { Dumbbell, Home, ShieldCheck, Sparkles, type LucideIcon } from 'lucide-react';
import type { TabId } from '../types/app.ts';
import { triggerHaptic } from '../lib/integrations.ts';

interface BottomTabBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  completedSetsToday: number;
}

const TABS: Array<{
  id: TabId;
  label: string;
  icon: LucideIcon;
}> = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'training', label: 'Treinos', icon: Dumbbell },
  { id: 'ai', label: 'Hub IA', icon: Sparkles },
  { id: 'consultancy', label: 'Consultoria', icon: ShieldCheck },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  completedSetsToday,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="glass-bar fixed inset-x-0 bottom-0 z-50 border-t border-[#26262E]"
      style={{
        paddingBottom: 'max(var(--sab), 0.35rem)',
      }}
    >
      <div className="mx-auto grid h-16 w-full max-w-md grid-cols-4 items-center px-2">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <motion.button
              key={tab.id}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                triggerHaptic(10);
                onSelectTab(tab.id);
              }}
              aria-current={active ? 'page' : undefined}
              className="relative flex h-full flex-col items-center justify-center gap-1 rounded-xl px-1 focus-visible:outline-none"
            >
              {active && (
                <motion.span
                  layoutId="ej-active-tab-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-[2.5px] w-10 rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#991B1B] shadow-[0_0_12px_rgba(220,38,38,0.8)]"
                />
              )}

              <div className="relative flex items-center justify-center">
                {active && (
                  <motion.span
                    layoutId="ej-active-tab-aura"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute -inset-2 rounded-full bg-[#991B1B]/20 blur-sm"
                  />
                )}
                <Icon
                  className={`relative z-10 h-5 w-5 transition-colors duration-200 ${
                    active ? 'text-white' : 'text-[#9CA3AF]'
                  }`}
                  strokeWidth={active ? 2.2 : 1.75}
                />
                {tab.id === 'training' && completedSetsToday > 0 && (
                  <span className="absolute -top-1 -right-2 z-20 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#DC2626] px-1 font-[family-name:var(--font-mono)] text-[8px] font-bold text-white">
                    {completedSetsToday}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] font-medium tracking-[0.04em] transition-colors duration-200 ${
                  active ? 'text-white' : 'text-[#9CA3AF]'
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
