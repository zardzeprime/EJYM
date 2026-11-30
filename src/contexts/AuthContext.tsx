import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { App as CapacitorApp } from '@capacitor/app';
import {
  cleanOAuthUrlParams,
  completeOAuthPopupCallback,
  getOAuthRedirectUrl,
  getSupabaseClient,
  getWebOriginFallback,
  handleNativeOAuthCallbackUrl,
  isNativeMobilePlatform,
  isOAuthPopupWindow,
  isSupabaseAuthConfigured,
  mapSupabaseSessionToApp,
  parseOAuthUrlError,
  signInWithGoogleSupabasePopup,
  verifyUrlTokenHashIfPresent,
  type GoogleSupabasePopupResult,
  type SupabaseMappedUser,
} from '../lib/supabaseClient.ts';
import { localStore } from '../lib/storage.ts';
import type { AuthSession, UserRole } from '../types/app.ts';

export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'unconfigured';

export interface AuthActionResult {
  ok: boolean;
  needsEmailConfirmation?: boolean;
  message?: string;
  error?: string;
  mappedUser?: SupabaseMappedUser;
}

interface AuthContextValue {
  status: AuthStatus;
  isConfigured: boolean;
  isOAuthPopup: boolean;
  isPasswordRecovery: boolean;
  session: AuthSession | null;
  rawSession: Session | null;
  authError: string | null;
  clearAuthError: () => void;
  clearPasswordRecovery: () => void;
  updateSessionRole: (role: UserRole) => void;
  updateSessionContact: (patch: { displayName?: string; whatsapp?: string }) => void;
  signInWithPassword: (params: {
    method: 'email' | 'phone';
    email?: string;
    phoneDigits?: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signUpWithPassword: (params: {
    method: 'email' | 'phone';
    fullName: string;
    email?: string;
    phoneDigits?: string;
    password: string;
  }) => Promise<AuthActionResult>;
  signInWithGoogle: () => Promise<GoogleSupabasePopupResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  signOut: () => Promise<void>;
  resetLocalSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function translateSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-mail/telefone ou senha incorretos. Verifique seus dados.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Confirme seu e-mail pelo link enviado antes de entrar.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Esta conta já existe. Use a aba Entrar para acessar.';
  }
  if (lower.includes('phone provider') || lower.includes('sms')) {
    return 'O login por SMS/Telefone precisa de um provedor SMS configurado no painel Supabase (Authentication → Providers → Phone). Use E-mail ou Google.';
  }
  if (lower.includes('password should be at least')) {
    return 'A senha precisa ter no mínimo 6 caracteres.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.';
  }
  return message;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const isConfigured = isSupabaseAuthConfigured();
  const [isOAuthPopup] = useState<boolean>(() => isOAuthPopupWindow());
  const [status, setStatus] = useState<AuthStatus>(() =>
    isConfigured ? 'loading' : 'unconfigured'
  );
  const [rawSession, setRawSession] = useState<Session | null>(null);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const applySession = useCallback((nextSession: Session | null) => {
    if (!nextSession) {
      setRawSession(null);
      setSession(null);
      setStatus(isSupabaseAuthConfigured() ? 'unauthenticated' : 'unconfigured');
      return;
    }
    const mapped = mapSupabaseSessionToApp(nextSession);
    setRawSession(nextSession);
    setSession((prev) => ({
      ...mapped.session,
      // Mantém role elevada caso já confirmada pelo banco na mesma sessão de usuário
      role:
        prev && prev.userId === mapped.session.userId && prev.role === 'PROFISSIONAL'
          ? 'PROFISSIONAL'
          : mapped.session.role,
    }));
    setStatus('authenticated');
  }, []);

  // Fluxo exclusivo de janela pop-up OAuth
  useEffect(() => {
    if (!isOAuthPopup) return;
    void completeOAuthPopupCallback();
  }, [isOAuthPopup]);

  // Hidratação segura da sessão Supabase Auth + validação JWT via getClaims() + listener reativo
  useEffect(() => {
    if (isOAuthPopup) return;

    const urlErr = parseOAuthUrlError();
    if (urlErr) {
      setAuthError(urlErr);
      cleanOAuthUrlParams();
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      setStatus('unconfigured');
      return;
    }

    let active = true;
    const safetyTimer = window.setTimeout(() => {
      if (active) {
        setStatus((prev) => (prev === 'loading' ? 'unauthenticated' : prev));
      }
    }, 6000);

    const hydrate = async () => {
      try {
        // 1. Verifica links de confirmação / recuperação com ?token_hash=...&type=...
        const otpResult = await verifyUrlTokenHashIfPresent();
        if (!active) return;
        if (otpResult.error) {
          setAuthError(otpResult.error);
        } else if (otpResult.verified && otpResult.type === 'recovery') {
          setIsPasswordRecovery(true);
        }

        // 2. Se voltou de OAuth redirect com ?code=..., conclui troca PKCE se ainda pendente
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        if (code) {
          const { data: existing } = await supabase.auth.getSession();
          if (!existing.session) {
            const { error: exchErr } = await supabase.auth.exchangeCodeForSession(code);
            if (exchErr && active) {
              setAuthError(`Não foi possível concluir o retorno de login: ${exchErr.message}`);
            }
          }
          cleanOAuthUrlParams();
        }

        // 3. Obtém sessão local e valida claims criptograficamente com getClaims() (ES256/JWKS)
        const { data: sessionData, error: sessionErr } = await supabase.auth.getSession();
        if (!active) return;

        if (sessionErr || !sessionData.session) {
          applySession(null);
          return;
        }

        const { data: claimsData, error: claimsErr } = await supabase.auth.getClaims();
        if (!active) return;

        if (claimsErr || !claimsData?.claims?.sub) {
          // Sessão corrompida/inválida: força limpeza
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          localStore.clearUserScopedData();
          if (active) applySession(null);
          return;
        }

        applySession(sessionData.session);
      } catch {
        if (active) applySession(null);
      } finally {
        window.clearTimeout(safetyTimer);
      }
    };

    void hydrate();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event: AuthChangeEvent, nextSession: Session | null) => {
        if (!active) return;
        if (event === 'PASSWORD_RECOVERY') {
          setIsPasswordRecovery(true);
        }
        if (event === 'SIGNED_OUT') {
          setIsPasswordRecovery(false);
          applySession(null);
          return;
        }
        if (nextSession) {
          cleanOAuthUrlParams();
          applySession(nextSession);
        } else if (event === 'INITIAL_SESSION') {
          applySession(null);
        }
      }
    );

    let nativeListenerHandle: { remove: () => Promise<void> } | null = null;
    if (isNativeMobilePlatform()) {
      const processNativeCallback = async (url?: string) => {
        if (!active || !url || !url.startsWith('ejym://login-callback')) return;
        const res = await handleNativeOAuthCallbackUrl(url);
        if (res.ok && res.session && active) {
          applySession(res.session);
          return;
        }
        if (res.error && active) {
          setAuthError(`Erro ao concluir login Google: ${res.error}`);
        }
      };

      void CapacitorApp.getLaunchUrl()
        .then((launch) => {
          if (launch?.url) {
            void processNativeCallback(launch.url);
          }
        })
        .catch(() => {});

      void CapacitorApp.addListener('appUrlOpen', async ({ url }) => {
        await processNativeCallback(url);
      }).then((handle) => {
        nativeListenerHandle = handle;
      });
    }

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      listener.subscription.unsubscribe();
      void nativeListenerHandle?.remove();
    };
  }, [isOAuthPopup, applySession]);

  const signInWithPassword = useCallback(
    async (params: {
      method: 'email' | 'phone';
      email?: string;
      phoneDigits?: string;
      password: string;
    }): Promise<AuthActionResult> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase Auth não configurado. Adicione VITE_SUPABASE_PUBLISHABLE_KEY (ou VITE_SUPABASE_ANON_KEY) no .env e reinicie.',
        };
      }

      const creds =
        params.method === 'phone'
          ? { phone: `+${params.phoneDigits ?? ''}`, password: params.password }
          : { email: (params.email ?? '').trim().toLowerCase(), password: params.password };

      const { data, error } = await supabase.auth.signInWithPassword(creds);
      if (error || !data.session) {
        return {
          ok: false,
          error: translateSupabaseAuthError(
            error?.message || 'Não foi possível validar suas credenciais.'
          ),
        };
      }

      const mapped = mapSupabaseSessionToApp(data.session);
      applySession(data.session);
      return { ok: true, mappedUser: mapped };
    },
    [applySession]
  );

  const signUpWithPassword = useCallback(
    async (params: {
      method: 'email' | 'phone';
      fullName: string;
      email?: string;
      phoneDigits?: string;
      password: string;
    }): Promise<AuthActionResult> => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase Auth não configurado. Adicione VITE_SUPABASE_PUBLISHABLE_KEY (ou VITE_SUPABASE_ANON_KEY) no .env e reinicie.',
        };
      }

      const emailRedirectTo = getOAuthRedirectUrl();
      const payload =
        params.method === 'phone'
          ? {
              phone: `+${params.phoneDigits ?? ''}`,
              password: params.password,
              options: {
                data: {
                  full_name: params.fullName.trim(),
                  whatsapp: params.phoneDigits ?? '',
                },
              },
            }
          : {
              email: (params.email ?? '').trim().toLowerCase(),
              password: params.password,
              options: {
                emailRedirectTo,
                data: {
                  full_name: params.fullName.trim(),
                },
              },
            };

      const { data, error } = await supabase.auth.signUp(payload);
      if (error) {
        return {
          ok: false,
          error: translateSupabaseAuthError(error.message),
        };
      }

      if (data.session) {
        const mapped = mapSupabaseSessionToApp(data.session);
        applySession(data.session);
        return { ok: true, mappedUser: mapped };
      }

      // Quando o projeto exige confirmação por e-mail/SMS, `data.session` vem null até confirmar
      if (data.user) {
        return {
          ok: true,
          needsEmailConfirmation: true,
          message:
            params.method === 'email'
              ? 'Conta criada! Enviamos um link de confirmação para o seu e-mail. Confirme para liberar o acesso ao EJYM.'
              : 'Conta criada! Confirme o código enviado ao seu telefone para concluir o acesso.',
        };
      }

      return {
        ok: false,
        error: 'Não foi possível concluir o cadastro agora. Tente novamente.',
      };
    },
    [applySession]
  );

  const signInWithGoogle = useCallback(async (): Promise<GoogleSupabasePopupResult> => {
    const result = await signInWithGoogleSupabasePopup();
    if (result.mappedUser) {
      const supabase = getSupabaseClient();
      const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
      if (data.session) {
        applySession(data.session);
      }
    }
    return result;
  }, [applySession]);

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return {
        ok: false,
        error: 'Supabase Auth não configurado no .env.',
      };
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Informe um e-mail válido para recuperar sua senha.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${getWebOriginFallback()}/reset-password`,
    });
    if (error) {
      return { ok: false, error: translateSupabaseAuthError(error.message) };
    }
    return {
      ok: true,
      message:
        'Se este e-mail estiver cadastrado, enviamos um link seguro para redefinir sua senha.',
    };
  }, []);

  const updatePassword = useCallback(async (newPassword: string): Promise<AuthActionResult> => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      return { ok: false, error: 'Supabase Auth não configurado no .env.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'A nova senha deve ter no mínimo 6 caracteres.' };
    }
    const { data, error } = await supabase.auth.updateUser({ password: newPassword });
    if (error || !data.user) {
      return {
        ok: false,
        error: translateSupabaseAuthError(
          error?.message || 'Não foi possível atualizar sua senha.'
        ),
      };
    }
    setIsPasswordRecovery(false);
    return { ok: true, message: 'Senha atualizada com sucesso!' };
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setIsPasswordRecovery(false);
    applySession(null);
  }, [applySession]);

  const resetLocalSession = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    }
    localStore.resetAllLocalState();
    setAuthError(null);
    setIsPasswordRecovery(false);
    applySession(null);
  }, [applySession]);

  const updateSessionRole = useCallback((role: UserRole) => {
    setSession((prev) => (prev ? { ...prev, role } : prev));
  }, []);

  const updateSessionContact = useCallback(
    (patch: { displayName?: string; whatsapp?: string }) => {
      setSession((prev) => (prev ? { ...prev, ...patch } : prev));
    },
    []
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      isConfigured,
      isOAuthPopup,
      isPasswordRecovery,
      session,
      rawSession,
      authError,
      clearAuthError: () => setAuthError(null),
      clearPasswordRecovery: () => setIsPasswordRecovery(false),
      updateSessionRole,
      updateSessionContact,
      signInWithPassword,
      signUpWithPassword,
      signInWithGoogle,
      requestPasswordReset,
      updatePassword,
      signOut,
      resetLocalSession,
    }),
    [
      status,
      isConfigured,
      isOAuthPopup,
      isPasswordRecovery,
      session,
      rawSession,
      authError,
      updateSessionRole,
      updateSessionContact,
      signInWithPassword,
      signUpWithPassword,
      signInWithGoogle,
      requestPasswordReset,
      updatePassword,
      signOut,
      resetLocalSession,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  }
  return ctx;
}
