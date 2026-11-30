/**
 * Coreografia de movimento EJYM V4 — curvas contínuas e orgânicas (Linear / Apple Fitness+ / Whoop).
 */

export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

/** Indicadores deslizantes contínuos (layoutId em Bottom Bar, abas e seletor de treinos) */
export const SPRING_PILL = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 34,
};

/** Modais e Bottom Sheets gestuais */
export const SPRING_SHEET = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 34,
  mass: 0.92,
};

/** Barras de progresso, anéis circulares e comparativos de evolução */
export const SPRING_PROGRESS = {
  type: 'spring' as const,
  stiffness: 150,
  damping: 24,
  mass: 0.9,
};

/** Transição principal de páginas e abas (220ms, micro-deslocamento suave) */
export const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.22, ease: EASE_SMOOTH },
};

/** Transição lateral suave para sub-telas isoladas do Perfil */
export const SUBVIEW_TRANSITION = {
  initial: { opacity: 0, x: 14 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -10 },
  transition: { duration: 0.22, ease: EASE_SMOOTH },
};

/** Entrada escalonada (stagger) rápida para listas de cards */
export const STAGGER_CONTAINER = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.02,
    },
  },
};

export const STAGGER_ITEM = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.24,
      ease: EASE_SMOOTH,
    },
  },
};

/** Acordeão fluido para Calculadoras e Exercícios */
export const ACCORDION_TRANSITION = {
  duration: 0.24,
  ease: EASE_SMOOTH,
};
