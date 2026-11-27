import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Loader2,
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
import { signInWithGooglePopup } from '../../lib/firebase.ts';
import { getSupabaseClient } from '../../lib/supabaseClient.ts';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type { AuthSession } from '../../types/app.ts';

interface AuthScreenProps {
  onAuthenticated: (
    session: AuthSession,
    extra?: {
      displayName?: string;
      email?: string;
      whatsapp?: string;
      photoUrl?: string;
    }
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
  const [googleLoading, setGoogleLoading] = useState(false);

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

      // 1. Supabase Auth nativo quando configurado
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

      // 2. Autenticação híbrida via tabela `alunos` no Supabase + fallback local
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

  /**
   * Abre o pop-up real do Google (Firebase Auth signInWithPopup com prompt select_account).
   * Após autenticar, o App intercepta se o aluno ainda não tiver WhatsApp cadastrado!
   */
  const handleGoogleSignIn = async () => {
    setError(null);
    triggerHaptic(14);
    setGoogleLoading(true);
    try {
      const result = await signInWithGooglePopup();
      if (result.redirected) {
        return;
      }
      if (result.user) {
        const gUser = result.user;
        const displayName =
          gUser.displayName?.trim() ||
          gUser.email?.split('@')[0] ||
          'Atleta EGYM';
        const phoneDigits = (gUser.phoneNumber || '').replace(/\D/g, '');

        onAuthenticated(
          {
            userId: gUser.uid,
            provider: 'google',
            email: gUser.email ?? undefined,
            whatsapp: phoneDigits || undefined,
            displayName,
            photoUrl: gUser.photoURL ?? undefined,
            authenticatedAt: new Date().toISOString(),
            isSupabaseAuth: false,
          },
          {
            displayName,
            email: gUser.email ?? '',
            whatsapp: phoneDigits,
            photoUrl: gUser.photoURL ?? undefined,
          }
        );
        return;
      }

      if (result.errorMessage) {
        setError(result.errorMessage);
      }
    } finally {
      setGoogleLoading(false);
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
            'radial-gradient(62% 38% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, rgba(17, 17, 21, 0.4) 48%, #09090B 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_NATIVE}
        className="relative z-10 w-full max-w-sm space-y-5"
      >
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

        <div className="glass-surface relative overflow-hidden rounded-3xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
          />

          {/* Botão Principal Google Pop-up no topo para acesso instantâneo */}
          <button
            type="button"
            disabled={loading || googleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="btn-metallic-primary flex w-full items-center justify-center gap-2.5 rounded-xl py-3 text-xs font-bold disabled:opacity-60"
          >
            {googleLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#09090B]" />
                <span>Abrindo pop-up do Google...</span>
              </>
            ) : (
              <>
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.3A7.22 7.22 0 0 1 4.9 12c0-.8.14-1.57.38-2.3V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.1z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"
                  />
                </svg>
                <span>Continuar com Google</span>
              </>
            )}
          </button>

          {/* Divisor */}
          <div className="my-4 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
              ou acesse com senha
            </span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          {/* Tabs Entrar / Criar Conta */}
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

          {/* Seletor WhatsApp vs E-mail */}
          <div className="mt-3 grid grid-cols-2 gap-2">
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

          <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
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
              disabled={loading || googleLoading}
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

          <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#A1A1AA]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
            Google Pop-up ativo · WhatsApp obrigatório vinculado à consultoria
          </p>
        </div>
      </motion.div>
    </div>
  );
}
