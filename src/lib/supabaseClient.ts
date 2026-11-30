import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import {
  createClient,
  type EmailOtpType,
  type Session,
  type SupabaseClient,
} from '@supabase/supabase-js';
import type { AuthSession, UserRole } from '../types/app.ts';

const OAUTH_POPUP_NAME = 'ejym_supabase_google_oauth';
const OAUTH_CHANNEL_NAME = 'ejym-supabase-oauth-channel';
const OAUTH_RESULT_STORAGE_KEY = 'ejym_supabase_oauth_result_v1';
export const ANDROID_OAUTH_REDIRECT_URL = 'ejym://login-callback';
export const OFFICIAL_WEB_URL = 'https://ejconsultorias.vercel.app';

// Fallback público do projeto Supabase (URL + Publishable Key pública para builds APK/Web)
const DEFAULT_PUBLIC_SUPABASE_URL = 'https://tgmuzjcgrjduhcvujcoh.supabase.co';
const DEFAULT_PUBLIC_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_tKmKGla5tR5aiglvzcjPzw__Ru7tOL-';

export function isNativeMobilePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getWebOriginFallback(): string {
  if (typeof window !== 'undefined' && !isNativeMobilePlatform()) {
    const origin = window.location.origin;
    if (/^https?:\/\//i.test(origin)) {
      return origin;
    }
  }
  return OFFICIAL_WEB_URL;
}

export function getOAuthRedirectUrl(): string {
  if (isNativeMobilePlatform()) {
    return ANDROID_OAUTH_REDIRECT_URL;
  }
  return `${getWebOriginFallback()}/auth-callback`;
}

let cachedSupabase: SupabaseClient | null = null;

export function getSupabaseUrl(): string {
  return (import.meta.env.VITE_SUPABASE_URL || DEFAULT_PUBLIC_SUPABASE_URL)
    .trim()
    .replace(/\/+$/, '');
}

/**
 * Lê a chave pública do cliente Supabase (prioriza variáveis de ambiente e cai para a Publishable Key pública do projeto).
 */
export function getSupabasePublishableKey(): string {
  return (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    DEFAULT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ).trim();
}

export function isSupabaseAuthConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabasePublishableKey());
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseAuthConfigured()) return null;
  if (!cachedSupabase) {
    cachedSupabase = createClient(
      getSupabaseUrl(),
      getSupabasePublishableKey(),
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

/**
 * Lê o access_token JWT atual da sessão Supabase Auth (atualizado automaticamente pelo SDK).
 */
export async function getSupabaseAccessToken(): Promise<string | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/**
 * Extrai a role autoritativa apenas de `app_metadata` (nunca de `user_metadata`, que é editável pelo usuário).
 */
export function extractRoleFromAppMetadata(
  appMetadata: Record<string, unknown> | undefined
): UserRole {
  const raw =
    typeof appMetadata?.role === 'string'
      ? appMetadata.role.toUpperCase()
      : '';
  return raw === 'PROFISSIONAL' ? 'PROFISSIONAL' : 'ALUNO';
}

export interface SupabaseMappedUser {
  session: AuthSession;
  extra: {
    displayName: string;
    email: string;
    whatsapp: string;
    photoUrl?: string;
    role: UserRole;
  };
}

export function mapSupabaseSessionToApp(
  supaSession: Session
): SupabaseMappedUser {
  const user = supaSession.user;
  const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
  const appMeta = (user.app_metadata ?? {}) as Record<string, unknown>;
  const role = extractRoleFromAppMetadata(appMeta);

  const provider: AuthSession['provider'] =
    appMeta.provider === 'google'
      ? 'google'
      : user.phone
        ? 'phone'
        : 'email';

  const displayName =
    meta.full_name?.trim() ||
    meta.name?.trim() ||
    user.email?.split('@')[0]?.replace(/[._-]/g, ' ') ||
    'Atleta EJYM';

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
      role,
      authenticatedAt: new Date().toISOString(),
      isSupabaseAuth: true,
    },
    extra: {
      displayName,
      email,
      whatsapp,
      photoUrl,
      role,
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
  return `Erro de autenticação: ${decoded}`;
}

export function cleanOAuthUrlParams(): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  const hadAuthParams =
    url.searchParams.has('code') ||
    url.searchParams.has('token_hash') ||
    url.searchParams.has('type') ||
    url.searchParams.has('error') ||
    url.searchParams.has('error_description') ||
    url.hash.includes('access_token') ||
    url.hash.includes('error');
  if (!hadAuthParams) return;

  url.searchParams.delete('code');
  url.searchParams.delete('state');
  url.searchParams.delete('token_hash');
  url.searchParams.delete('type');
  url.searchParams.delete('error');
  url.searchParams.delete('error_code');
  url.searchParams.delete('error_description');
  window.history.replaceState({}, document.title, `${url.pathname}${url.search}`);
}

/**
 * Conclui links de confirmação de e-mail ou recuperação de senha com `token_hash` (fluxo PKCE/OTP).
 */
export async function verifyUrlTokenHashIfPresent(): Promise<{
  verified: boolean;
  type?: EmailOtpType;
  error?: string;
}> {
  if (typeof window === 'undefined') return { verified: false };
  const supabase = getSupabaseClient();
  if (!supabase) return { verified: false };

  const params = new URLSearchParams(window.location.search);
  const tokenHash = params.get('token_hash');
  const rawType = params.get('type') as EmailOtpType | null;
  if (!tokenHash || !rawType) return { verified: false };

  const allowedTypes: EmailOtpType[] = [
    'signup',
    'invite',
    'magiclink',
    'recovery',
    'email_change',
    'email',
  ];
  if (!allowedTypes.includes(rawType)) return { verified: false };

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: rawType,
  });

  cleanOAuthUrlParams();

  if (error) {
    return {
      verified: false,
      type: rawType,
      error: 'Link de verificação inválido ou expirado. Solicite um novo link.',
    };
  }
  return { verified: true, type: rawType };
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

    let {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session && code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) {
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
        message:
          'Sessão Google não retornada pelo Supabase. Verifique a URL de redirecionamento em Authentication → URL Configuration.',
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
    popup.document.title = 'EJYM · Conectando ao Google';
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
        <div style="font-size:15px;font-weight:700;letter-spacing:0.12em;">EJYM</div>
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
        'Configure VITE_SUPABASE_PUBLISHABLE_KEY (ou VITE_SUPABASE_ANON_KEY) no arquivo .env e reinicie o servidor.',
    };
  }

  const isNative = isNativeMobilePlatform();
  const redirectTo = getOAuthRedirectUrl();

  // No Android nativo (Capacitor APK/AAB), força deep link ejym://login-callback via Capacitor Browser
  if (isNative) {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: ANDROID_OAUTH_REDIRECT_URL,
        skipBrowserRedirect: true,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error || !data?.url) {
      return {
        errorMessage:
          error?.message ||
          'Não foi possível iniciar o login com Google no Android.',
      };
    }

    await Browser.open({ url: data.url });
    return { redirected: true };
  }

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


/**
 * Conclui o retorno do Google OAuth via Deep Link Android (`ejym://login-callback`):
 * fecha o Capacitor Browser, executa PKCE `exchangeCodeForSession` (ou `setSession`) e retorna a sessão.
 */
export async function handleNativeOAuthCallbackUrl(
  callbackUrl: string
): Promise<{ ok: boolean; session?: Session | null; error?: string }> {
  if (!callbackUrl || !callbackUrl.startsWith('ejym://login-callback')) {
    return { ok: false };
  }

  await Browser.close().catch(() => {});

  const supabase = getSupabaseClient();
  if (!supabase) return { ok: false, error: 'Supabase Auth não configurado.' };

  try {
    const parsed = new URL(callbackUrl);
    const errDesc =
      parsed.searchParams.get('error_description') ||
      parsed.searchParams.get('error');
    if (errDesc) {
      return { ok: false, error: decodeURIComponent(errDesc.replace(/\+/g, ' ')) };
    }

    const code = parsed.searchParams.get('code');
    if (code) {
      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error) return { ok: false, error: error.message };
      return { ok: true, session: data.session ?? null };
    }

    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    if (accessToken && refreshToken) {
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true, session: data.session ?? null };
    }
    return { ok: false };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Erro ao concluir deep link OAuth.',
    };
  }
}


const EVOLUTION_PHOTOS_BUCKET = 'evolucao-fotos';

async function compressImageToBlobAndDataUrl(
  file: File,
  maxEdge = 1280,
  quality = 0.84
): Promise<{ blob: Blob; compactDataUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Falha ao ler imagem selecionada.'));
      el.src = objectUrl;
    });

    const scale = Math.min(1, maxEdge / Math.max(img.width || 1, img.height || 1));
    const targetW = Math.max(1, Math.round(img.width * scale));
    const targetH = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas indisponível.');
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Falha ao comprimir imagem.'))),
        'image/jpeg',
        quality
      );
    });

    // Versão compacta (960px, q=0.76) para fallback offline-first no localStorage sem estourar cota
    const compactScale = Math.min(1, 960 / Math.max(img.width || 1, img.height || 1));
    const compactW = Math.max(1, Math.round(img.width * compactScale));
    const compactH = Math.max(1, Math.round(img.height * compactScale));
    const compactCanvas = document.createElement('canvas');
    compactCanvas.width = compactW;
    compactCanvas.height = compactH;
    const compactCtx = compactCanvas.getContext('2d');
    const compactDataUrl = compactCtx
      ? (compactCtx.drawImage(img, 0, 0, compactW, compactH),
        compactCanvas.toDataURL('image/jpeg', 0.76))
      : canvas.toDataURL('image/jpeg', 0.76);

    return { blob, compactDataUrl };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Comprime a foto de evolução e envia ao bucket público `evolucao-fotos` no Supabase Storage.
 * Caso o bucket/rede esteja indisponível, retorna a imagem comprimida em Data URL (offline-first).
 */
export async function uploadEvolutionPhotoToStorage(
  file: File,
  userId: string,
  angle: string
): Promise<{ url: string; uploadedToStorage: boolean }> {
  const { blob, compactDataUrl } = await compressImageToBlobAndDataUrl(file);
  const supabase = getSupabaseClient();
  if (!supabase || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    return { url: compactDataUrl, uploadedToStorage: false };
  }

  try {
    const cleanAngle = angle
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-');
    const cleanOwner = (userId || 'atleta').replace(/[^a-zA-Z0-9_-]/g, '');
    const storagePath = `${cleanOwner}/${Date.now()}-${cleanAngle || 'foto'}.jpg`;

    const { error } = await supabase.storage
      .from(EVOLUTION_PHOTOS_BUCKET)
      .upload(storagePath, blob, {
        contentType: 'image/jpeg',
        cacheControl: '31536000',
        upsert: false,
      });

    if (error) {
      return { url: compactDataUrl, uploadedToStorage: false };
    }

    const { data } = supabase.storage
      .from(EVOLUTION_PHOTOS_BUCKET)
      .getPublicUrl(storagePath);

    if (data?.publicUrl) {
      return { url: data.publicUrl, uploadedToStorage: true };
    }
    return { url: compactDataUrl, uploadedToStorage: false };
  } catch {
    return { url: compactDataUrl, uploadedToStorage: false };
  }
}
