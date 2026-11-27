import { ArrowUpRight, Dumbbell, MessageCircle, ShieldCheck } from 'lucide-react';
import { LogoEJ } from './LogoEJ.tsx';
import { SpotlightCard } from './SpotlightCard.tsx';
import {
  EJ_MANIFESTO,
  buildWhatsAppUrl,
  type ConsultationCategoryId,
} from '../config/contact.ts';
import { triggerHaptic } from '../lib/integrations.ts';

interface ConsultancyCtaCardProps {
  studentName: string;
  studentGoal: string;
  compact?: boolean;
  onRequestPersonalizedWorkout: () => void;
  onTrackWhatsAppClick: (category: ConsultationCategoryId, summary: string) => void;
}

/**
 * Componente reutilizável de Call to Action (CTA) da EJ Consultoria
 * posicionado estrategicamente na Home, Treinos e Perfil.
 */
export function ConsultancyCtaCard({
  studentName,
  studentGoal,
  compact = false,
  onRequestPersonalizedWorkout,
  onTrackWhatsAppClick,
}: ConsultancyCtaCardProps) {
  const directMsg = `Olá Esdras! Aqui é ${studentName} falando pelo app EGYM (EJ Consultoria). Meu objetivo atual é "${studentGoal}" e quero conversar sobre acompanhamento individualizado.`;
  const whatsappUrl = buildWhatsAppUrl(directMsg);

  return (
    <SpotlightCard accent="crimson" className={compact ? 'p-3.5' : 'p-4'}>
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#DC2626]/35 bg-[#09090B]/90">
          <LogoEJ variant="emblem" animated={false} className="scale-90" />
        </div>

        <div className="min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-2 py-0.5 font-[family-name:var(--font-mono)] text-[9px] font-semibold uppercase tracking-wider text-white">
            <ShieldCheck className="h-3 w-3 text-[#DC2626]" />
            Acompanhamento Individualizado
          </span>

          <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-sm font-bold text-[#FAFAFA]">
            EJ Consultoria · Esdras Oliveira
          </h3>
          <p className="mt-0.5 text-[11px] leading-relaxed text-[#A1A1AA]">
            {compact
              ? 'Personal Trainer, Periodização Científica e Biomecânica sob medida para o seu corpo.'
              : EJ_MANIFESTO}
          </p>
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(12);
            onRequestPersonalizedWorkout();
          }}
          className="btn-metallic-primary flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold"
        >
          <Dumbbell className="h-3.5 w-3.5" />
          Quero um Treino Personalizado
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            triggerHaptic(12);
            onTrackWhatsAppClick(
              'personal_trainer',
              `CTA Direto WhatsApp · Objetivo: ${studentGoal}`
            );
          }}
          className="btn-metallic-secondary flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#DC2626]" />
          Falar com o EJ no WhatsApp
          <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
        </a>
      </div>
    </SpotlightCard>
  );
}
