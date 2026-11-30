/**
 * Controle centralizado de versão & distribuição contínua do EJYM (by EJ Consultoria).
 * No CI (GitHub Actions), VITE_APP_VERSION ("1.0.<run_number>") e VITE_APP_BUILD (<run_number>)
 * são injetados automaticamente a cada push na branch main.
 */
const rawAppVersion =
  typeof import.meta.env !== 'undefined'
    ? import.meta.env.VITE_APP_VERSION
    : undefined;

const rawAppBuild =
  typeof import.meta.env !== 'undefined'
    ? import.meta.env.VITE_APP_BUILD
    : undefined;

const rawSupabaseUrl =
  typeof import.meta.env !== 'undefined'
    ? import.meta.env.VITE_SUPABASE_URL
    : undefined;

export const APP_VERSION: string = (rawAppVersion || '1.0.1').trim();

export const APP_BUILD_NUMBER: number =
  Number.parseInt(String(rawAppBuild || '0'), 10) || 0;

export const OFFICIAL_WEB_URL = 'https://ejconsultorias.vercel.app';

export const GITHUB_REPO_OWNER = 'zardzeprime';
export const GITHUB_REPO_NAME = 'GYMZ';
export const GITHUB_REPO_SLUG = `${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;

export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO_SLUG}/releases/latest`;
export const GITHUB_APK_DIRECT_URL = `https://github.com/${GITHUB_REPO_SLUG}/releases/latest/download/EJYM.apk`;

export const DEFAULT_SUPABASE_PUBLIC_URL = (
  rawSupabaseUrl || 'https://tgmuzjcgrjduhcvujcoh.supabase.co'
)
  .trim()
  .replace(/\/+$/, '');

/** Manifesto público no Supabase Storage (bucket `app-releases`, funciona com repo GitHub privado). */
export const SUPABASE_VERSION_JSON_URL = `${DEFAULT_SUPABASE_PUBLIC_URL}/storage/v1/object/public/app-releases/version.json`;

/** Link público direto do binário EJYM.apk no Supabase Storage (bucket `app-releases`). */
export const SUPABASE_APK_PUBLIC_URL = `${DEFAULT_SUPABASE_PUBLIC_URL}/storage/v1/object/public/app-releases/EJYM.apk`;

/** Alias mantido por compatibilidade. */
export const SUPABASE_APK_FALLBACK_URL = SUPABASE_APK_PUBLIC_URL;

export const APP_BUILD_TIMESTAMP: string =
  typeof __EGYM_BUILD_TIMESTAMP__ !== 'undefined'
    ? __EGYM_BUILD_TIMESTAMP__
    : '';

/** Intervalo de verificação silenciosa em segundo plano (30 minutos). */
export const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;
