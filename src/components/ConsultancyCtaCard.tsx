import { motion } from 'framer-motion';
import { ArrowUpRight, Dumbbell, MessageCircle } from 'lucide-react';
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
 * Card discreto e elegante de CTA da EJ Consultoria (EJYM V4).
 */
export function ConsultancyCtaCard({
  studentName,
  studentGoal,
  compact = false,
  onRequestPersonalizedWorkout,
  onTrackWhatsAppClick,
}: ConsultancyCtaCardProps) {
  const directMsg = `Olá Esdras! Aqui é ${studentName} falando pelo app EJYM (EJ Consultoria). Meu objetivo atual é "${studentGoal}" e quero conversar sobre acompanhamento individualizado.`;
  const whatsappUrl = buildWhatsAppUrl(directMsg);

  return (
    <SpotlightCard className="p-5">
      <div className="flex items-center gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-[#09090B]">
          <LogoEJ variant="emblem" animated={false} className="scale-[0.82]" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-[#DC2626]">
            Acompanhamento Individual
          </p>
          <h3 className="mt-0.5 text-[15px] font-semibold text-[#FAFAFA]">
            EJ Consultoria · Esdras Oliveira
          </h3>
        </div>
      </div>

      <p className="prose-reading mt-3 text-xs text-[#A1A1AA]">
        {compact
          ? 'Periodização científica, ajustes de biomecânica e prescrição individualizada para o seu objetivo.'
          : EJ_MANIFESTO}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-2.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            triggerHaptic(12);
            onRequestPersonalizedWorkout();
          }}
          className="btn-metallic-primary flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-semibold transition-all duration-200 ease-out active:scale-[0.98]"
        >
          <Dumbbell className="h-3.5 w-3.5" />
          Solicitar Treino
        </motion.button>

        <motion.a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            triggerHaptic(12);
            onTrackWhatsAppClick(
              'personal_trainer',
              `CTA Direto WhatsApp · Objetivo: ${studentGoal}`
            );
          }}
          className="btn-metallic-secondary flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-medium transition-all duration-200 ease-out active:scale-[0.98]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#DC2626]" />
          Falar no WhatsApp
          <ArrowUpRight className="h-3.5 w-3.5 text-[#A1A1AA]" />
        </motion.a>
      </div>
    </SpotlightCard>
  );
}
