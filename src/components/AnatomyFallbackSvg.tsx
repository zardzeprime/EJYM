import type { MuscleGroup } from '../types/app.ts';

interface AnatomyFallbackSvgProps {
  muscleGroup: MuscleGroup | string;
  className?: string;
}

/**
 * Ilustração anatômica vetorial limpa (silhueta clara + musculatura alvo destacada em vermelho carmesim)
 * usada como fallback confiável caso um GIF externo esteja indisponível offline.
 */
export function AnatomyFallbackSvg({
  muscleGroup,
  className = 'h-48 w-48',
}: AnatomyFallbackSvgProps) {
  const g = muscleGroup.toLowerCase();
  const isChest = g.includes('peit');
  const isBack = g.includes('cost') || g.includes('dors');
  const isShoulders = g.includes('ombr') || g.includes('delt');
  const isBiceps = g.includes('bícep') || g.includes('bicep');
  const isTriceps = g.includes('trícep') || g.includes('tricep');
  const isQuads = g.includes('quadr') || g.includes('perna');
  const isHams = g.includes('poster');
  const isGlutes = g.includes('glút') || g.includes('glut');
  const isCalves = g.includes('pantur');
  const isAbs = g.includes('abd') || g.includes('core');

  const activeFill = '#DC2626';
  const baseFill = '#D4D4D8';
  const baseStroke = '#52525B';

  return (
    <svg
      viewBox="0 0 180 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Anatomia destacada: ${muscleGroup}`}
    >
      {/* Cabeça e pescoço */}
      <circle cx="90" cy="24" r="13" fill={baseFill} stroke={baseStroke} strokeWidth="1.2" />
      <rect x="84" y="37" width="12" height="9" rx="4" fill={baseFill} />

      {/* Tronco base */}
      <path
        d="M64 49 C64 45 116 45 116 49 L111 114 C111 120 69 120 69 114 Z"
        fill={isBack ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.2"
      />

      {/* Ombros / Deltoides */}
      <ellipse
        cx="57"
        cy="58"
        rx="10"
        ry="12"
        fill={isShoulders ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
      <ellipse
        cx="123"
        cy="58"
        rx="10"
        ry="12"
        fill={isShoulders ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />

      {/* Peitoral */}
      <path
        d="M67 55 Q78 52 89 58 L89 75 Q75 77 67 68 Z"
        fill={isChest ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1"
      />
      <path
        d="M113 55 Q102 52 91 58 L91 75 Q105 77 113 68 Z"
        fill={isChest ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1"
      />

      {/* Abdômen */}
      <rect
        x="78"
        y="78"
        width="24"
        height="34"
        rx="6"
        fill={isAbs ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1"
      />

      {/* Braços (Bíceps / Tríceps) */}
      <rect
        x="46"
        y="68"
        width="13"
        height="34"
        rx="6"
        fill={isBiceps || isTriceps ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
      <rect
        x="121"
        y="68"
        width="13"
        height="34"
        rx="6"
        fill={isBiceps || isTriceps ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
      {/* Antebraços */}
      <rect x="44" y="102" width="11" height="32" rx="5" fill={baseFill} stroke={baseStroke} strokeWidth="1" />
      <rect x="125" y="102" width="11" height="32" rx="5" fill={baseFill} stroke={baseStroke} strokeWidth="1" />

      {/* Quadril / Glúteos */}
      <path
        d="M69 114 H111 L114 134 C104 138 76 138 66 134 Z"
        fill={isGlutes ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />

      {/* Coxas (Quadríceps / Posteriores) */}
      <rect
        x="67"
        y="133"
        width="20"
        height="44"
        rx="9"
        fill={isQuads || isHams ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
      <rect
        x="93"
        y="133"
        width="20"
        height="44"
        rx="9"
        fill={isQuads || isHams ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />

      {/* Panturrilhas */}
      <rect
        x="69"
        y="179"
        width="15"
        height="34"
        rx="7"
        fill={isCalves ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
      <rect
        x="96"
        y="179"
        width="15"
        height="34"
        rx="7"
        fill={isCalves ? activeFill : baseFill}
        stroke={baseStroke}
        strokeWidth="1.1"
      />
    </svg>
  );
}
