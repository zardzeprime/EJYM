import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import {
  EJ_MANIFESTO,
  formatBrazilianPhone,
  normalizeBrazilianPhoneDigits,
} from '../../config/contact.ts';
import { backendLogin, backendRegister } from '../../lib/api.ts';
import { getSupabaseClient } from '../../lib/supabaseClient.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type { AuthSession } from '../../types/app.ts';

interface AuthScreenProps {
  onAuthenticated: (
    session: AuthSession,
    extra?: { displayName?: string; email?: string; whatsapp?: string }
  ) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [flow, setFlow] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [name, setName] = useState('');
  const [phoneFormatted, setPhoneFormatted] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal rápido para Google em ambiente sem chave OAuth configurada ainda
  const [showGoogleFallback, setShowGoogleFallback] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    triggerHaptic(12);

    const phoneDigits = normalizeBrazilianPhoneDigits(phoneFormatted);
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();

    if (method === 'phone' && phoneDigits.length < 12) {
      setError('Informe seu WhatsApp completo com DDD — ex.: +55 (75) 99999-9999.');
      return;
    }
    if (method === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha precisa ter no mínimo 6 caracteres.');
      return;
    }
    if (flow === 'signup' && cleanName.length < 2) {
      setError('Informe seu nome para personalizar sua ficha de treino.');
      return;
    }

    setLoading(true);
    try {
      const supabase = getSupabaseClient();

      // 1. Tenta Supabase Auth nativo quando VITE_SUPABASE_URL + ANON_KEY estão configurados
      if (supabase) {
        if (flow === 'signup') {
          const authPayload =
            method === 'phone'
              ? {
                  phone: `+${phoneDigits}`,
                  password,
                  options: { data: { full_name: cleanName, whatsapp: phoneDigits } },
                }
              : {
                  email: cleanEmail,
                  password,
                  options: { data: { full_name: cleanName } },
                };
          const { data, error: supaErr } = await supabase.auth.signUp(authPayload);
          if (supaErr) {
            setError(
              supaErr.message.includes('already')
                ? 'Esta conta já existe. Tente fazer login.'
                : `Erro no cadastro: ${supaErr.message}`
            );
            return;
          }
          if (data.user) {
            onAuthenticated(
              {
                userId: data.user.id,
                provider: method,
                email: cleanEmail || undefined,
                whatsapp: method === 'phone' ? phoneDigits : undefined,
                displayName: cleanName,
                authenticatedAt: new Date().toISOString(),
                isSupabaseAuth: true,
              },
              {
                displayName: cleanName,
                email: cleanEmail,
                whatsapp: method === 'phone' ? phoneDigits : '',
              }
            );
            return;
          }
        } else {
          const creds =
            method === 'phone'
              ? { phone: `+${phoneDigits}`, password }
              : { email: cleanEmail, password };
          const { data, error: supaErr } = await supabase.auth.signInWithPassword(creds);
          if (supaErr) {
            setError('Telefone/e-mail ou senha incorretos. Verifique seus dados.');
            return;
          }
          if (data.user) {
            const meta = (data.user.user_metadata ?? {}) as Record<string, string>;
            onAuthenticated(
              {
                userId: data.user.id,
                provider: method,
                email: data.user.email ?? (cleanEmail || undefined),
                whatsapp:
                  meta.whatsapp ||
                  (method === 'phone' ? phoneDigits : undefined),
                displayName: meta.full_name || 'Atleta EGYM',
                authenticatedAt: new Date().toISOString(),
                isSupabaseAuth: true,
              },
              {
                displayName: meta.full_name || undefined,
                email: data.user.email ?? cleanEmail,
                whatsapp: meta.whatsapp || (method === 'phone' ? phoneDigits : ''),
              }
            );
            return;
          }
        }
      }

      // 2. Autenticação híbrida via Express + tabela `alunos` no Supabase (com fallback offline)
      if (flow === 'signup') {
        const res = await backendRegister({
          nome: cleanName,
          email: method === 'email' ? cleanEmail : undefined,
          whatsapp: method === 'phone' ? phoneDigits : undefined,
          password,
          provider: method,
        });
        if (!res.ok && res.status === 409) {
          setError(res.data.error || 'Conta já cadastrada. Faça login.');
          return;
        }
        const userId = res.data.user?.userId || `egym-${Date.now()}`;
        onAuthenticated(
          {
            userId,
            provider: method,
            email: method === 'email' ? cleanEmail : undefined,
            whatsapp: method === 'phone' ? phoneDigits : undefined,
            displayName: cleanName,
            authenticatedAt: new Date().toISOString(),
            isSupabaseAuth: false,
          },
          {
            displayName: cleanName,
            email: method === 'email' ? cleanEmail : '',
            whatsapp: method === 'phone' ? phoneDigits : '',
          }
        );
      } else {
        const res = await backendLogin({
          email: method === 'email' ? cleanEmail : undefined,
          whatsapp: method === 'phone' ? phoneDigits : undefined,
          password,
        });
        if (res.status === 401) {
          setError('Senha incorreta. Tente novamente.');
          return;
        }
        if (res.ok && res.data.user) {
          onAuthenticated(
            {
              userId: res.data.user.userId,
              provider: method,
              email: res.data.user.email || undefined,
              whatsapp: res.data.user.whatsapp || undefined,
              displayName: res.data.user.displayName,
              authenticatedAt: new Date().toISOString(),
              isSupabaseAuth: false,
            },
            {
              displayName: res.data.user.displayName,
              email: res.data.user.email,
              whatsapp: res.data.user.whatsapp,
            }
          );
          return;
        }

        // Fallback offline/primeira entrada local
        const fallbackName =
          method === 'email'
            ? cleanEmail.split('@')[0]?.replace(/[._-]/g, ' ') || 'Atleta EGYM'
            : 'Atleta EGYM';
        onAuthenticated(
          {
            userId: `egym-${method}-${(method === 'phone' ? phoneDigits : cleanEmail).slice(-8)}`,
            provider: method,
            email: method === 'email' ? cleanEmail : undefined,
            whatsapp: method === 'phone' ? phoneDigits : undefined,
            displayName:
              fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
            authenticatedAt: new Date().toISOString(),
            isSupabaseAuth: false,
          },
          {
            displayName:
              fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1),
            email: method === 'email' ? cleanEmail : '',
            whatsapp: method === 'phone' ? phoneDigits : '',
          }
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    triggerHaptic(12);
    const supabase = getSupabaseClient();
    if (supabase) {
      setLoading(true);
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      setLoading(false);
      if (oauthErr) {
        setError(`Não foi possível iniciar o Google OAuth: ${oauthErr.message}`);
      }
      return;
    }
    // Quando VITE_SUPABASE_ANON_KEY ainda não foi adicionada, permite simular conta Google e dispara tela obrigatória de WhatsApp!
    setShowGoogleFallback(true);
  };

  const handleConfirmGoogleFallback = (e: React.FormEvent) => {
    e.preventDefault();
    const gEmail = googleEmail.trim().toLowerCase();
    const gName = googleName.trim() || gEmail.split('@')[0] || 'Atleta EGYM';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gEmail)) {
      setError('Informe um e-mail Google válido.');
      return;
    }
    setShowGoogleFallback(false);
    onAuthenticated(
      {
        userId: `google-${gEmail.replace(/[^a-z0-9]/g, '').slice(0, 14)}`,
        provider: 'google',
        email: gEmail,
        whatsapp: undefined,
        displayName: gName,
        authenticatedAt: new Date().toISOString(),
        isSupabaseAuth: false,
      },
      { displayName: gName, email: gEmail, whatsapp: '' }
    );
  };

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center bg-[#09090B] px-5 py-8 text-[#FAFAFA]"
      style={{
        paddingTop: 'calc(max(var(--sat), 1rem) + 0.5rem)',
        paddingBottom: 'calc(max(var(--sab), 1rem) + 0.5rem)',
      }}
    >
      {/* Aura obsidiana + carmesim sutil */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(62% 38% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, rgba(17, 17, 21, 0.4) 48%, #09090B 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_NATIVE}
        className="relative z-10 w-full max-w-sm space-y-5"
      >
        {/* Identidade EGYM */}
        <div className="flex flex-col items-center text-center">
          <LogoEJ variant="emblem" animated />
          <h1 className="silver-text mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.22em]">
            EGYM
          </h1>
          <p className="mt-0.5 font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-[0.22em] text-[#A1A1AA]">
            by EJ Consultoria · Esdras Oliveira
          </p>
          <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-[#A1A1AA]">
            {EJ_MANIFESTO}
          </p>
        </div>

        {/* Card de Autenticação */}
        <div className="glass-surface relative overflow-hidden rounded-3xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
          />

          {/* Tabs Entrar / Criar Conta com layoutId */}
          <div className="relative grid grid-cols-2 rounded-2xl border border-white/[0.08] bg-[#09090B] p-1">
            {(['login', 'signup'] as const).map((tab) => {
              const active = flow === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setFlow(tab);
                    setError(null);
                  }}
                  className="relative z-10 py-2 text-xs font-semibold transition-colors"
                >
                  {active && (
                    <motion.span
                      layoutId="auth-flow-pill"
                      transition={SPRING_NATIVE}
                      className="absolute inset-0 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/25"
                    />
                  )}
                  <span className={`relative z-10 ${active ? 'text-white' : 'text-[#A1A1AA]'}`}>
                    {tab === 'login' ? 'Entrar' : 'Criar Conta'}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Seletor Telefone (WhatsApp) vs E-mail */}
          <div className="mt-3.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-all active:scale-[0.98] ${
                method === 'phone'
                  ? 'border-[#DC2626]/65 bg-[#18181E] text-white'
                  : 'border-white/[0.08] bg-[#09090B]/70 text-[#A1A1AA]'
              }`}
            >
              <Phone className="h-3.5 w-3.5 text-[#DC2626]" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-semibold transition-all active:scale-[0.98] ${
                method === 'email'
                  ? 'border-[#DC2626]/65 bg-[#18181E] text-white'
                  : 'border-white/[0.08] bg-[#09090B]/70 text-[#A1A1AA]'
              }`}
            >
              <Mail className="h-3.5 w-3.5 text-[#DC2626]" />
              E-mail
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <AnimatePresence initial={false}>
              {flow === 'signup' && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                    Nome completo
                  </label>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                    <User className="h-4 w-4 text-[#A1A1AA]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex.: João Silva"
                      autoComplete="name"
                      className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {method === 'phone' ? (
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  WhatsApp (com DDD)
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                  <Phone className="h-4 w-4 text-[#DC2626]" />
                  <input
                    type="tel"
                    inputMode="tel"
                    value={phoneFormatted}
                    onChange={(e) => setPhoneFormatted(formatBrazilianPhone(e.target.value))}
                    placeholder="+55 (75) 99999-9999"
                    autoComplete="tel"
                    className="w-full bg-transparent font-[family-name:var(--font-mono)] text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/50 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  E-mail
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                  <Mail className="h-4 w-4 text-[#A1A1AA]" />
                  <input
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@email.com"
                    autoComplete="email"
                    className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                Senha
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                <Lock className="h-4 w-4 text-[#A1A1AA]" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  autoComplete={flow === 'signup' ? 'new-password' : 'current-password'}
                  className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/20 px-3 py-2 text-xs text-[#FAFAFA]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-crimson-accent mt-1 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-50"
            >
              <span>
                {loading
                  ? 'Validando acesso...'
                  : flow === 'login'
                    ? 'Acessar EGYM'
                    : 'Criar Conta no EGYM'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Divisor */}
          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              ou continue com
            </span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          {/* Botão Google OAuth */}
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogleSignIn()}
            className="btn-metallic-secondary flex w-full items-center justify-center gap-2.5 rounded-xl py-2.5 text-xs font-semibold"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.9-5.4 3.9-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continuar com Google
          </button>

          <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#A1A1AA]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
            Acesso protegido via Supabase Auth · WhatsApp vinculado à consultoria
          </p>
        </div>
      </motion.div>

      {/* Modal rápido Google (quando OAuth externo não estiver configurado no .env) */}
      <AnimatePresence>
        {showGoogleFallback && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setShowGoogleFallback(false)}
          >
            <motion.form
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              transition={SPRING_NATIVE}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmGoogleFallback}
              className="glass-surface w-full max-w-sm space-y-3 rounded-3xl p-5"
            >
              <h2 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                Entrar com Conta Google
              </h2>
              <p className="text-xs text-[#A1A1AA]">
                Confirme seu nome e e-mail Google. Na próxima etapa você vinculará seu
                WhatsApp obrigatório para receber feedbacks da EJ Consultoria.
              </p>
              <input
                type="text"
                value={googleName}
                onChange={(e) => setGoogleName(e.target.value)}
                placeholder="Seu nome"
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
              <input
                type="email"
                value={googleEmail}
                onChange={(e) => setGoogleEmail(e.target.value)}
                placeholder="seuemail@gmail.com"
                required
                className="w-full rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 text-sm text-white focus:border-[#DC2626]/70 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowGoogleFallback(false)}
                  className="btn-metallic-secondary rounded-xl py-2.5 text-xs font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-crimson-accent rounded-xl py-2.5 text-xs font-bold"
                >
                  Continuar
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
