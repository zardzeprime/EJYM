import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, LogOut, MessageCircle, Phone } from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import {
  formatBrazilianPhone,
  normalizeBrazilianPhoneDigits,
} from '../../config/contact.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';

interface CompleteWhatsAppScreenProps {
  displayName: string;
  onComplete: (data: { displayName: string; whatsapp: string }) => Promise<void>;
  onSignOut?: () => void;
}

/**
 * Interceptador obrigatório de WhatsApp (V3.1):
 * Coleta apenas o nome e o WhatsApp com DDD — o objetivo e hábitos são coletados
 * no Questionário Guiado de 6 Perguntas logo na etapa seguinte.
 */
export function CompleteWhatsAppScreen({
  displayName,
  onComplete,
  onSignOut,
}: CompleteWhatsAppScreenProps) {
  const [name, setName] = useState(displayName || '');
  const [phoneFormatted, setPhoneFormatted] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    triggerHaptic(14);

    const digits = normalizeBrazilianPhoneDigits(phoneFormatted);
    if (digits.length < 12) {
      setError('Digite seu número de WhatsApp com DDD — ex.: +55 (75) 99999-9999.');
      return;
    }

    setSaving(true);
    try {
      await onComplete({
        displayName: name.trim() || displayName || 'Atleta EJYM',
        whatsapp: digits,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível salvar seu WhatsApp. Tente novamente.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="native-scroll relative flex min-h-[100dvh] w-full flex-col overflow-y-auto bg-[#09090B] px-4 text-[#FAFAFA]"
      style={{
        paddingTop: 'calc(max(env(safe-area-inset-top, 0px), 1.25rem) + 0.5rem)',
        paddingBottom: 'calc(max(env(safe-area-inset-bottom, 0px), 2.5rem) + 3rem)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(60% 36% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, #09090B 75%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_NATIVE}
        className="relative z-10 mx-auto w-full max-w-sm space-y-5 py-4"
      >
        <div className="flex flex-col items-center text-center">
          <LogoEJ variant="emblem" animated />
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
            <MessageCircle className="h-3 w-3 text-[#DC2626]" />
            Contato Obrigatório · EJ Consultoria
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            Vincule seu WhatsApp
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
            Seu WhatsApp é o canal direto da consultoria para receber atualizações de
            ficha, orientações e feedbacks da sua evolução.
          </p>
        </div>

        <form
          noValidate
          onSubmit={handleSubmit}
          className="glass-surface relative space-y-3.5 rounded-3xl p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-px crimson-hairline"
          />

          <div>
            <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Como prefere ser chamado(a)?
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              className="mt-1 w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              WhatsApp com DDD *
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-xl border border-[#DC2626]/55 bg-[#09090B] px-3 py-2.5">
              <Phone className="h-4 w-4 text-[#DC2626]" />
              <input
                type="tel"
                inputMode="tel"
                required
                value={phoneFormatted}
                onChange={(e) => setPhoneFormatted(formatBrazilianPhone(e.target.value))}
                placeholder="+55 (75) 99999-9999"
                className="w-full bg-transparent font-[family-name:var(--font-mono)] text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/20 px-3 py-2 text-xs text-white">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="btn-crimson-accent relative z-20 flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-all duration-200 ease-out active:scale-[0.98] disabled:opacity-50"
          >
            <span>{saving ? 'Salvando...' : 'Continuar'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-[#A1A1AA] active:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair e reiniciar cadastro
            </button>
          )}
        </form>
      </motion.div>
    </div>
  );
}
