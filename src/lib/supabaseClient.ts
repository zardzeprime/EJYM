import {
  createClient,
  type Session,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { AuthSession } from '../types/app.ts';

const OAUTH_POPUP_NAME = 'egym_supabase_google_oauth';
const OAUTH_CHANNEL_NAME = 'egym-supabase-oauth-channel';
const OAUTH_RESULT_STORAGE_KEY = 'egym_supabase_oauth_result_v1';

let cachedSupabase: SupabaseClient | null = null;

export function getSupabaseUrl(): string {
  return (import.meta.env.VITE_SUPABASE_URL || '').trim();
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(
    getSupabaseUrl() && (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()
  );
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseAuthConfigured()) return null;
  if (!cachedSupabase) {
    cachedSupabase = createClient(
      getSupabaseUrl(),
      import.meta.env.VITE_SUPABASE_ANON_KEY!.trim(),
      {
        auth: {
          flowType: 'pkce',
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
  }
  return cachedSupabase;
}

export interface SupabaseMappedUser {
  session: AuthSession;
  extra: {
    displayName: string;
    email: string;
    whatsapp: string;
    photoUrl?: string;
  };
}

export function mapSupabaseSessionToApp(
  supaSession: Session
): SupabaseMappedUser {
  const user = supaSession.user;
  const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
  const provider: AuthSession['provider'] =
    user.app_metadata?.provider === 'google'
      ? 'google'
      : user.phone
        ? 'phone'
        : 'email';

  const displayName =
    meta.full_name?.trim() ||
    meta.name?.trim() ||
    user.email?.split('@')[0]?.replace(/[._-]/g, ' ') ||
    'Atleta EGYM';

  const whatsapp = (meta.whatsapp || user.phone || '').replace(/\D/g, '');
  const photoUrl = meta.avatar_url || meta.picture || undefined;
  const email = user.email ?? '';

  return {
    session: {
      userId: user.id,
      provider,
      email: email || undefined,
      whatsapp: whatsapp || undefined,
      displayName,
      photoUrl,
      authenticatedAt: new Date().toISOString(),
      isSupabaseAuth: true,
    },
    extra: {
      displayName,
      email,
      whatsapp,
      photoUrl,
    },
  };
}

export function isOAuthPopupWindow(): boolean {
  if (typeof window === 'undefined') return false;
  return window.name === OAUTH_POPUP_NAME;
}

export function parseOAuthUrlError(): string | null {
  if (typeof window === 'undefined') return null;
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const rawError =
    searchParams.get('error_description') ||
    hashParams.get('error_description') ||
    searchParams.get('error') ||
    hashParams.get('error');

  if (!rawError) return null;
  const decoded = decodeURIComponent(rawError.replace(/\+/g, ' '));
  if (/provider is not enabled|unsupported provider/i.test(decoded)) {
    return 'O provedor Google ainda não foi ativado no painel Supabase (Authentication → Providers → Google).';
  }
  if (/access_denied/i.test(decoded)) {
    return 'Login com Google cancelado pelo usuário.';
  }
  return `Erro no retorno do Google: ${decoded}`;
}

export function cleanOAuthUrlParams(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const hadAuthParams =
    url.searchParams.has('code') ||
    url.searchParams.has('error') ||
    url.searchParams.has('error_description') ||
    url.hash.includes('access_token') ||
    url.hash.includes('error');
  if (!hadAuthParams) return;

  url.searchParams.delete('code');
  url.searchParams.delete('state');
  url.searchParams.delete('error');
  url.searchParams.delete('error_code');
  url.searchParams.delete('error_description');
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}`);
}

function broadcastPopupResult(payload: {
  type: 'success' | 'error';
  message?: string;
}): void {
  const envelope = { ...payload, ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(OAUTH_CHANNEL_NAME);
      ch.postMessage(envelope);
      ch.close();
    }
  } catch {
    // Ignore BroadcastChannel unavailability
  }
  try {
    window.localStorage.setItem(OAUTH_RESULT_STORAGE_KEY, JSON.stringify(envelope));
  } catch {
    // Ignore localStorage quota issues
  }
  try {
    if (window.opener && window.opener !== window) {
      window.opener.postMessage(envelope, window.location.origin);
    }
  } catch {
    // Ignore COOP opener restriction
  }
}

/**
 * Executado quando a própria janela atual é o pop-up de retorno do OAuth Supabase.
 * Finaliza a troca PKCE (code -> session), avisa a janela principal e fecha o pop-up.
 */
export async function completeOAuthPopupCallback(): Promise<void> {
  const urlError = parseOAuthUrlError();
  if (urlError) {
    broadcastPopupResult({ type: 'error', message: urlError });
    window.setTimeout(() => window.close(), 180);
    return;
  }

  const supabase = getSupabaseClient();
  if (!supabase) {
    broadcastPopupResult({
      type: 'error',
      message: 'Supabase Auth não configurado no arquivo .env.',
    });
    window.setTimeout(() => window.close(), 180);
    return;
  }

  try {
    const url = new URL(window.location.href);
    const code = url.searchParams.get('code');

    // Aguarda eventual troca automática (detectSessionInUrl) ou executa explicitamente
    let {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session && code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
        // Em alguns casos detectSessionInUrl já trocou o code em paralelo; re-checa getSession
        const retry = await supabase.auth.getSession();
        session = retry.data.session;
        if (!session) {
          broadcastPopupResult({
            type: 'error',
            message: `Não foi possível concluir o login Google: ${error.message}`,
          });
          window.setTimeout(() => window.close(), 250);
          return;
        }
      } else {
        session = data.session;
      }
    }

    if (!session) {
      // Espera até 2.5s por onAuthStateChange caso a troca esteja em voo
      session = await new Promise<Session | null>((resolve) => {
        const timer = window.setTimeout(() => {
          sub.subscription.unsubscribe();
          resolve(null);
        }, 2500);
        const { data: sub } = supabase.auth.onAuthStateChange((_ev, nextSession) => {
          if (nextSession) {
            window.clearTimeout(timer);
            sub.subscription.unsubscribe();
            resolve(nextSession);
          }
        });
      });
    }

    if (session) {
      broadcastPopupResult({ type: 'success' });
    } else {
      broadcastPopupResult({
        type: 'error',
        message: 'Sessão Google não retornada pelo Supabase. Verifique a URL de redirecionamento.',
      });
    }
  } catch (err) {
    broadcastPopupResult({
      type: 'error',
      message:
        err instanceof Error
          ? err.message
          : 'Erro inesperado ao finalizar autenticação Google.',
    });
  } finally {
    window.setTimeout(() => window.close(), 180);
  }
}

export interface GoogleSupabasePopupResult {
  mappedUser?: SupabaseMappedUser;
  redirected?: boolean;
  cancelled?: boolean;
  missingConfig?: boolean;
  errorMessage?: string;
}

function renderPopupLoadingShell(popup: Window): void {
  try {
    popup.document.title = 'EGYM · Conectando ao Google';
    popup.document.body.style.margin = '0';
    popup.document.body.style.background = '#09090B';
    popup.document.body.style.color = '#FAFAFA';
    popup.document.body.style.fontFamily =
      'system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    popup.document.body.style.display = 'flex';
    popup.document.body.style.minHeight = '100vh';
    popup.document.body.style.alignItems = 'center';
    popup.document.body.style.justifyContent = 'center';
    popup.document.body.innerHTML = `
      <div style="text-align:center;padding:24px;">
        <div style="width:42px;height:42px;border-radius:9999px;border:3px solid rgba(255,255,255,0.12);border-top-color:#DC2626;margin:0 auto 16px;animation:spin 0.8s linear infinite;"></div>
        <div style="font-size:15px;font-weight:700;letter-spacing:0.12em;">EGYM</div>
        <div style="font-size:12px;color:#A1A1AA;margin-top:6px;">Abrindo conta Google via Supabase...</div>
      </div>
      <style>@keyframes spin{to{transform:rotate(360deg)}}</style>
    `;
  } catch {
    // Ignore cross-origin document styling errors
  }
}

/**
 * Abre o pop-up real do Google usando 100% Supabase Auth (PKCE + skipBrowserRedirect).
 * Se o navegador bloquear pop-ups (ex.: WebView móvel), faz fallback automático para redirect.
 */
export async function signInWithGoogleSupabasePopup(): Promise<GoogleSupabasePopupResult> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      missingConfig: true,
      errorMessage:
        'Falta adicionar a chave VITE_SUPABASE_ANON_KEY no arquivo .env (copie "anon public" em Supabase → Project Settings → API) e reiniciar o servidor.',
    };
  }

  // Abre o pop-up sincronamente dentro do clique para evitar bloqueio do navegador
  const width = 500;
  const height = 660;
  const left = Math.max(
    0,
    Math.round(window.screenX + (window.outerWidth - width) / 2)
  );
  const top = Math.max(
    0,
    Math.round(window.screenY + (window.outerHeight - height) / 2)
  );
  const popup = window.open(
    'about:blank',
    OAUTH_POPUP_NAME,
    `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,status=no,resizable=yes,scrollbars=yes`
  );

  if (popup) {
    renderPopupLoadingShell(popup);
  }

  const redirectTo = window.location.origin;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true,
      queryParams: {
        prompt: 'select_account',
      },
    },
  });

  if (error || !data?.url) {
    try {
      popup?.close();
    } catch {
      // ignore
    }
    return {
      errorMessage:
        error?.message ||
        'Não foi possível iniciar o login com Google no Supabase.',
    };
  }

  // Fallback para redirecionamento na mesma aba se pop-up foi bloqueado
  if (!popup || popup.closed) {
    window.location.assign(data.url);
    return { redirected: true };
  }

  try {
    popup.location.href = data.url;
    popup.focus();
  } catch {
    window.location.assign(data.url);
    return { redirected: true };
  }

  // Aguarda a conclusão do pop-up via BroadcastChannel, postMessage, storage ou fechamento
  return new Promise<GoogleSupabasePopupResult>((resolve) => {
    let settled = false;
    let channel: BroadcastChannel | null = null;

    const cleanup = () => {
      window.clearInterval(pollId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('message', onMessage);
      window.removeEventListener('storage', onStorage);
      try {
        channel?.close();
      } catch {
        // ignore
      }
      authSub.subscription.unsubscribe();
    };

    const finish = (result: GoogleSupabasePopupResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(result);
    };

    const resolveFromCurrentSession = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        finish({
          mappedUser: mapSupabaseSessionToApp(sessionData.session),
        });
        return true;
      }
      return false;
    };

    const handleSignal = async (payload: {
      type?: string;
      message?: string;
    }) => {
      if (!payload || settled) return;
      if (payload.type === 'error') {
        finish({
          errorMessage:
            payload.message || 'Não foi possível concluir o login com Google.',
        });
        return;
      }
      if (payload.type === 'success') {
        const ok = await resolveFromCurrentSession();
        if (!ok) {
          window.setTimeout(async () => {
            const retried = await resolveFromCurrentSession();
            if (!retried) {
              finish({
                errorMessage:
                  'Login concluído no pop-up, mas a sessão não sincronizou. Recarregue a página.',
              });
            }
          }, 350);
        }
      }
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.data && typeof event.data === 'object') {
        void handleSignal(event.data as { type?: string; message?: string });
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (event.key === OAUTH_RESULT_STORAGE_KEY && event.newValue) {
        try {
          const parsed = JSON.parse(event.newValue) as {
            type?: string;
            message?: string;
          };
          void handleSignal(parsed);
        } catch {
          // ignore
        }
      } else if (event.key && event.key.includes('auth-token') && event.newValue) {
        void resolveFromCurrentSession();
      }
    };

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(OAUTH_CHANNEL_NAME);
        channel.onmessage = (event) => {
          void handleSignal(event.data as { type?: string; message?: string });
        };
      } catch {
        channel = null;
      }
    }

    const { data: authSub } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        if (nextSession) {
          finish({ mappedUser: mapSupabaseSessionToApp(nextSession) });
        }
      }
    );

    window.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);

    const pollId = window.setInterval(async () => {
      if (popup.closed) {
        window.clearInterval(pollId);
        // Pequena tolerância para a gravação no localStorage concluir
        window.setTimeout(async () => {
          if (settled) return;
          const ok = await resolveFromCurrentSession();
          if (!ok) {
            finish({
              cancelled: true,
              errorMessage:
                'Pop-up fechado antes de concluir o login com o Google.',
            });
          }
        }, 400);
      }
    }, 350);

    const timeoutId = window.setTimeout(() => {
      finish({
        errorMessage:
          'Tempo esgotado aguardando o pop-up do Google. Tente novamente.',
      });
    }, 180_000);
  });
}
