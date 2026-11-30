import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import {
  formatBrazilianPhone,
  normalizeBrazilianPhoneDigits,
} from '../../config/contact.ts';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useRouter } from '../../lib/router.tsx';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';
import type { AuthSession, UserRole } from '../../types/app.ts';

interface AuthScreenProps {
  initialFlow?: 'login' | 'signup';
  onAuthenticated: (
    session: AuthSession,
    extra?: {
      displayName?: string;
      email?: string;
      whatsapp?: string;
      photoUrl?: string;
      role?: UserRole;
    }
  ) => void;
}

export function AuthScreen({ initialFlow = 'login', onAuthenticated }: AuthScreenProps) {
  const {
    isConfigured,
    authError,
    clearAuthError,
    signInWithPassword,
    signUpWithPassword,
    signInWithGoogle,
    resetLocalSession,
  } = useAuth();
  const { navigate } = useRouter();

  const [flow, setFlow] = useState<'login' | 'signup'>(initialFlow);
  const [method, setMethod] = useState<'email' | 'phone'>('email');
  const [name, setName] = useState('');
  const [phoneFormatted, setPhoneFormatted] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    setFlow(initialFlow);
  }, [initialFlow]);

  useEffect(() => {
    if (authError) {
      setError(authError);
      clearAuthError();
    }
  }, [authError, clearAuthError]);

  const switchFlow = (nextFlow: 'login' | 'signup') => {
    triggerHaptic(8);
    setFlow(nextFlow);
    setError(null);
    setNotice(null);
    navigate(nextFlow === 'signup' ? '/signup' : '/login', { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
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
      const result =
        flow === 'signup'
          ? await signUpWithPassword({
              method,
              fullName: cleanName,
              email: cleanEmail,
              phoneDigits,
              password,
            })
          : await signInWithPassword({
              method,
              email: cleanEmail,
              phoneDigits,
              password,
            });

      if (!result.ok) {
        setError(result.error || 'Não foi possível autenticar sua conta.');
        return;
      }

      if (result.needsEmailConfirmation) {
        setNotice(
          result.message ||
            'Verifique sua caixa de entrada para confirmar seu cadastro.'
        );
        return;
      }

      if (result.mappedUser) {
        onAuthenticated(result.mappedUser.session, result.mappedUser.extra);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro de conexão ao autenticar. Verifique sua internet e tente novamente.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    triggerHaptic(14);
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.redirected) {
        return;
      }
      if (result.mappedUser) {
        onAuthenticated(result.mappedUser.session, result.mappedUser.extra);
        return;
      }
      if (result.errorMessage) {
        setError(result.errorMessage);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Não foi possível abrir o login com Google agora.'
      );
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleResetLocal = async () => {
    triggerHaptic(10);
    await resetLocalSession();
    setName('');
    setPhoneFormatted('');
    setEmail('');
    setPassword('');
    setError(null);
    setNotice('Sessão e cache local limpos. Você pode iniciar um novo cadastro agora.');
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
            'radial-gradient(62% 38% at 50% 0%, rgba(153, 27, 27, 0.16) 0%, rgba(17, 17, 21, 0.4) 48%, #09090B 100%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_NATIVE}
        className="relative z-10 mx-auto w-full max-w-sm space-y-5 py-4"
      >
        <div className="flex flex-col items-center text-center">
          <LogoEJ variant="emblem" animated />
          <h1 className="silver-text mt-3 font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[0.22em]">
            EJYM
          </h1>
        </div>

        <div className="glass-surface relative rounded-3xl p-5 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-0 h-px crimson-hairline"
          />

          {!isConfigured && (
            <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-500/45 bg-amber-950/35 px-3 py-2.5 text-[11px] leading-relaxed text-amber-100">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Adicione <code className="font-mono text-white">VITE_SUPABASE_PUBLISHABLE_KEY</code>{' '}
                (ou <code className="font-mono text-white">VITE_SUPABASE_ANON_KEY</code>) no{' '}
                <code className="font-mono text-white">.env</code> e reinicie o servidor para ativar o Supabase Auth.
              </span>
            </div>
          )}

          {/* Botão Principal Google Pop-up no topo para acesso instantâneo */}
          <button
            type="button"
            disabled={!isConfigured || loading || googleLoading}
            onClick={() => void handleGoogleSignIn()}
            className="btn-metallic-primary flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl py-3 text-xs font-bold transition-all duration-200 ease-out active:scale-[0.98] disabled:opacity-50"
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
                  onClick={() => switchFlow(tab)}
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

          {/* Seletor E-mail vs WhatsApp (Telefone) */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError(null);
                setNotice(null);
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
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError(null);
                setNotice(null);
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
          </div>

          <form noValidate onSubmit={handleSubmit} className="mt-3.5 space-y-3">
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
              <div className="flex items-center justify-between">
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Senha
                </label>
                {flow === 'login' && method === 'email' && (
                  <button
                    type="button"
                    onClick={() => navigate('/reset-password')}
                    className="text-[11px] font-medium text-[#DC2626] hover:underline"
                  >
                    Esqueci minha senha
                  </button>
                )}
              </div>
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

            {notice && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/45 bg-emerald-950/35 px-3 py-2 text-xs text-emerald-100">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{notice}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={!isConfigured || loading || googleLoading}
              className="btn-crimson-accent relative z-20 mt-1 flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-all duration-200 ease-out active:scale-[0.98] disabled:opacity-50"
            >
              <span>
                {loading
                  ? 'Validando acesso...'
                  : flow === 'login'
                    ? 'Acessar EJYM'
                    : 'Criar Conta no EJYM'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-3.5 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-[#A1A1AA]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
            <span>Login seguro</span>
          </p>

          <button
            type="button"
            onClick={() => void handleResetLocal()}
            className="mt-2 flex min-h-[36px] w-full items-center justify-center text-[11px] font-medium text-[#A1A1AA]/70 transition-colors active:text-white"
          >
            Limpar sessão local e reiniciar cadastro
          </button>
        </div>
      </motion.div>
    </div>
  );
}
