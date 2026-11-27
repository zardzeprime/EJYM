import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, MessageCircle, Phone } from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import {
  formatBrazilianPhone,
  normalizeBrazilianPhoneDigits,
} from '../../config/contact.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';

interface CompleteWhatsAppScreenProps {
  displayName: string;
  initialGoal: string;
  onComplete: (data: { displayName: string; whatsapp: string; goal: string }) => Promise<void>;
}

/**
 * Interceptador obrigatório de WhatsApp:
 * Garante que contas criadas por E-mail ou Google tenham o WhatsApp salvo em `alunos`
 * antes de liberar o painel principal do EGYM.
 */
export function CompleteWhatsAppScreen({
  displayName,
  initialGoal,
  onComplete,
}: CompleteWhatsAppScreenProps) {
  const [name, setName] = useState(displayName || '');
  const [phoneFormatted, setPhoneFormatted] = useState('');
  const [goal, setGoal] = useState(initialGoal || 'Hipertrofia & Recomposição Corporal');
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
        displayName: name.trim() || displayName || 'Atleta EGYM',
        whatsapp: digits,
        goal: goal.trim() || 'Hipertrofia & Recomposição Corporal',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center bg-[#09090B] px-5 py-8 text-[#FAFAFA]"
      style={{
        paddingTop: 'calc(max(var(--sat), 1rem) + 0.5rem)',
        paddingBottom: 'calc(max(var(--sab), 1rem) + 0.5rem)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(60% 36% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, #09090B 75%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_NATIVE}
        className="relative z-10 w-full max-w-sm space-y-5"
      >
        <div className="flex flex-col items-center text-center">
          <LogoEJ variant="emblem" animated />
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-semibold uppercase tracking-wider text-white">
            <MessageCircle className="h-3 w-3 text-[#DC2626]" />
            Passo Obrigatório · EJ Consultoria
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            Complete seu Perfil
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
            O seu WhatsApp é o canal direto da EJ Consultoria para receber atualizações
            de ficha, correções biomecânicas e feedbacks da sua evolução.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass-surface relative overflow-hidden rounded-3xl p-5 space-y-3.5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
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

          <div>
            <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              Principal objetivo físico
            </label>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[
                'Hipertrofia',
                'Emagrecimento Sustentável',
                'Força & Biomecânica',
                'Condicionamento',
              ].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setGoal(opt)}
                  className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                    goal === opt
                      ? 'border-[#DC2626]/75 bg-[#991B1B]/25 text-white'
                      : 'border-white/[0.08] bg-[#09090B] text-[#A1A1AA]'
                  }`}
                >
                  {opt}
                </button>
              ))}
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
            className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-50"
          >
            <span>{saving ? 'Salvando WhatsApp...' : 'Liberar Meu Painel EGYM'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
