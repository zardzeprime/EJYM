import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.tsx';
import {
  sanitizeRedirectPath,
  useRouter,
  type AppRoutePath,
} from '../../lib/router.tsx';
import type { UserRole } from '../../types/app.ts';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  effectiveRole?: UserRole;
  requireWhatsApp?: boolean;
  hasWhatsApp?: boolean;
  requireOnboarding?: boolean;
  hasCompletedOnboarding?: boolean;
  fallbackPath?: AppRoutePath;
}

export function AuthLoadingShell({ label = 'Verificando sessão Supabase...' }: { label?: string }) {
  return (
    <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#DC2626]" />
      <p className="mt-4 font-[family-name:var(--font-display)] text-base font-bold tracking-[0.18em]">
        EJYM
      </p>
      <p className="mt-1.5 text-xs text-[#A1A1AA]">{label}</p>
    </div>
  );
}

/**
 * Guard de rota protegida:
 * 1. Aguarda validação criptográfica da sessão Supabase Auth (`loading`).
 * 2. Bloqueia usuários não autenticados e redireciona para `/login?redirect=...`.
 * 3. Opcionalmente exige WhatsApp preenchido (`/complete-profile`).
 * 4. Opcionalmente exige role autorizada (`allowedRoles`, ex.: `['PROFISSIONAL']`).
 */
export function ProtectedRoute({
  children,
  allowedRoles,
  effectiveRole,
  requireWhatsApp = true,
  hasWhatsApp = true,
  requireOnboarding = false,
  hasCompletedOnboarding = true,
  fallbackPath = '/profile',
}: ProtectedRouteProps) {
  const { status, session, isPasswordRecovery } = useAuth();
  const { pathname, navigate } = useRouter();

  const resolvedRole: UserRole = effectiveRole ?? session?.role ?? 'ALUNO';
  const isUnauthenticated = status === 'unauthenticated' || status === 'unconfigured' || !session;
  const needsProfileCompletion =
    !isUnauthenticated &&
    requireWhatsApp &&
    !hasWhatsApp &&
    pathname !== '/complete-profile';
  const needsOnboarding =
    !isUnauthenticated &&
    !needsProfileCompletion &&
    requireOnboarding &&
    !hasCompletedOnboarding &&
    pathname !== '/onboarding';

  useEffect(() => {
    if (status === 'loading') return;

    if (isPasswordRecovery && pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
      return;
    }

    if (isUnauthenticated) {
      const target = sanitizeRedirectPath(pathname);
      const query = target !== '/' ? `?redirect=${encodeURIComponent(target)}` : '';
      navigate(`/login${query}`, { replace: true });
      return;
    }

    if (needsProfileCompletion) {
      const target = sanitizeRedirectPath(pathname);
      const query = target !== '/' ? `?redirect=${encodeURIComponent(target)}` : '';
      navigate(`/complete-profile${query}`, { replace: true });
      return;
    }

    if (needsOnboarding) {
      const target = sanitizeRedirectPath(pathname);
      const query = target !== '/' ? `?redirect=${encodeURIComponent(target)}` : '';
      navigate(`/onboarding${query}`, { replace: true });
    }
  }, [
    status,
    isPasswordRecovery,
    isUnauthenticated,
    needsProfileCompletion,
    needsOnboarding,
    pathname,
    navigate,
  ]);

  if (status === 'loading') {
    return <AuthLoadingShell />;
  }

  if (
    isUnauthenticated ||
    needsProfileCompletion ||
    needsOnboarding ||
    (isPasswordRecovery && pathname !== '/reset-password')
  ) {
    return <AuthLoadingShell label="Redirecionando..." />;
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(resolvedRole)) {
    return (
      <div className="flex min-h-dvh w-full flex-col items-center justify-center bg-[#09090B] px-6 text-center text-[#FAFAFA]">
        <div className="glass-surface w-full max-w-sm rounded-3xl border border-[#DC2626]/40 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#DC2626]/50 bg-[#991B1B]/25">
            <ShieldAlert className="h-6 w-6 text-[#DC2626]" />
          </div>
          <h1 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold text-white">
            Acesso Restrito ao Treinador
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
            Esta rota exige permissão verificada de <strong className="text-white">PROFISSIONAL</strong>{' '}
            no Supabase Auth. Sua conta atual está no perfil <strong className="text-white">{resolvedRole}</strong>.
          </p>
          <button
            type="button"
            onClick={() => navigate(fallbackPath, { replace: true })}
            className="btn-metallic-primary mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Meu Perfil
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

/**
 * Guard para rotas públicas de login/cadastro:
 * Redireciona automaticamente usuários já autenticados para a rota de destino.
 */
export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { status, session, isPasswordRecovery } = useAuth();
  const { redirectTarget, navigate } = useRouter();

  useEffect(() => {
    if (status === 'authenticated' && session && !isPasswordRecovery) {
      navigate(redirectTarget, { replace: true });
    }
  }, [status, session, isPasswordRecovery, redirectTarget, navigate]);

  if (status === 'loading') {
    return <AuthLoadingShell />;
  }

  if (status === 'authenticated' && session && !isPasswordRecovery) {
    return <AuthLoadingShell label="Abrindo seu painel EJYM..." />;
  }

  return <>{children}</>;
}
