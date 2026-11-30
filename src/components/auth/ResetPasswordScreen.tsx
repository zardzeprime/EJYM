import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
} from 'lucide-react';
import { LogoEJ } from '../LogoEJ.tsx';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { useRouter } from '../../lib/router.tsx';
import { SPRING_NATIVE, triggerHaptic } from '../../lib/integrations.ts';

export function ResetPasswordScreen() {
  const {
    isPasswordRecovery,
    session,
    requestPasswordReset,
    updatePassword,
    clearPasswordRecovery,
  } = useAuth();
  const { navigate } = useRouter();

  const [email, setEmail] = useState(session?.email ?? '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const canSetNewPassword = isPasswordRecovery || Boolean(session);

  const handleRequestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    triggerHaptic(12);
    setLoading(true);
    try {
      const res = await requestPasswordReset(email);
      if (!res.ok) {
        setError(res.error || 'Não foi possível enviar o link de recuperação.');
        return;
      }
      setSuccessMsg(
        res.message || 'Link de recuperação enviado! Verifique sua caixa de entrada.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    triggerHaptic(14);

    if (newPassword.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('As senhas digitadas não conferem.');
      return;
    }

    setLoading(true);
    try {
      const res = await updatePassword(newPassword);
      if (!res.ok) {
        setError(res.error || 'Não foi possível atualizar sua senha.');
        return;
      }
      setSuccessMsg('Senha redefinida com sucesso! Redirecionando...');
      window.setTimeout(() => {
        clearPasswordRecovery();
        navigate('/', { replace: true });
      }, 900);
    } finally {
      setLoading(false);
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
            <KeyRound className="h-3 w-3 text-[#DC2626]" />
            Segurança · Supabase Auth
          </span>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            {canSetNewPassword ? 'Definir Nova Senha' : 'Recuperar Senha'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
            {canSetNewPassword
              ? 'Escolha uma nova senha forte para acessar sua conta EJYM.'
              : 'Informe o e-mail da sua conta para receber um link seguro de redefinição.'}
          </p>
        </div>

        <form
          noValidate
          onSubmit={canSetNewPassword ? handleUpdatePassword : handleRequestEmail}
          className="glass-surface relative space-y-3.5 rounded-3xl p-5"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
          />

          {canSetNewPassword ? (
            <>
              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Nova senha
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                  <Lock className="h-4 w-4 text-[#A1A1AA]" />
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete="new-password"
                    required
                    className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                  Confirmar nova senha
                </label>
                <div className="mt-1 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09090B] px-3 py-2.5 focus-within:border-[#DC2626]/70">
                  <Lock className="h-4 w-4 text-[#A1A1AA]" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    autoComplete="new-password"
                    required
                    className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label className="block font-[family-name:var(--font-mono)] text-[10px] uppercase tracking-wider text-[#A1A1AA]">
                E-mail cadastrado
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
                  required
                  className="w-full bg-transparent text-sm text-[#FAFAFA] placeholder:text-[#A1A1AA]/55 focus:outline-none"
                />
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-[#DC2626]/55 bg-[#991B1B]/20 px-3 py-2 text-xs text-[#FAFAFA]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/45 bg-emerald-950/35 px-3 py-2 text-xs text-emerald-100">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-crimson-accent relative z-20 flex min-h-[48px] w-full touch-manipulation items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-all duration-200 ease-out active:scale-[0.98] disabled:opacity-50"
          >
            <span>
              {loading
                ? 'Processando...'
                : canSetNewPassword
                  ? 'Salvar Nova Senha'
                  : 'Enviar Link de Recuperação'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              clearPasswordRecovery();
              navigate(session ? '/profile' : '/login', { replace: true });
            }}
            className="flex w-full items-center justify-center gap-1.5 pt-1 text-xs font-medium text-[#A1A1AA] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {session ? 'Voltar ao Perfil' : 'Voltar para o Login'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
