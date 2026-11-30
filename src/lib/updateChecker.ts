import {
  APP_BUILD_NUMBER,
  APP_BUILD_TIMESTAMP,
  APP_VERSION,
  GITHUB_RELEASES_API_URL,
  SUPABASE_APK_PUBLIC_URL,
  SUPABASE_VERSION_JSON_URL,
} from '../config/version.ts';
import {
  getSupabasePublishableKey,
  getSupabaseUrl,
  isNativeMobilePlatform,
} from './supabaseClient.ts';

export interface AppUpdateInfo {
  latestVersion: string;
  buildNumber: number;
  releaseName: string;
  notes: string;
  publishedAt: string;
  apkDownloadUrl: string;
  fallbackApkUrl: string;
  hasApkAsset: boolean;
  releaseKey: string;
  source: 'supabase_storage' | 'supabase_table' | 'github_releases' | 'service_worker';
}

interface RemoteVersionManifest {
  version?: string;
  build?: number | string;
  apk_url?: string;
  fallback_apk_url?: string;
  notas?: string;
  updated_at?: string;
}

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  updated_at?: string;
}

interface GitHubLatestReleaseResponse {
  tag_name?: string;
  name?: string;
  body?: string;
  published_at?: string;
  assets?: GitHubReleaseAsset[];
}

const APPLIED_RELEASE_STORAGE_KEY = 'ejym_last_applied_release_key_v2';
const BUILD_TIMESTAMP_MARGIN_MS = 10 * 60 * 1000;

function parseSemverParts(version: string): [number, number, number] | null {
  const cleaned = version.trim().replace(/^v/i, '').split(/[-+]/)[0];
  const match = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(cleaned);
  if (!match) return null;
  return [
    Number.parseInt(match[1] ?? '0', 10) || 0,
    Number.parseInt(match[2] ?? '0', 10) || 0,
    Number.parseInt(match[3] ?? '0', 10) || 0,
  ];
}

/**
 * Compara duas versões semânticas (ex.: "v1.0.8" vs "1.0.7").
 * Retorna > 0 se remote > local, 0 se iguais, < 0 se remote < local.
 */
export function compareSemver(remoteVersion: string, localVersion: string): number {
  const r = parseSemverParts(remoteVersion);
  const l = parseSemverParts(localVersion);
  if (!r || !l) return 0;
  for (let i = 0; i < 3; i += 1) {
    if (r[i] !== l[i]) return r[i] > l[i] ? 1 : -1;
  }
  return 0;
}

export function extractBuildFromTag(tag: string): number {
  const parts = parseSemverParts(tag);
  return parts ? parts[2] : 0;
}

export function isEmbeddedAndroidApk(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isNativeMobilePlatform()) return false;
  const host = window.location.hostname;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    window.location.protocol === 'capacitor:'
  );
}

function getLastAppliedReleaseKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(APPLIED_RELEASE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function markReleaseKeyApplied(releaseKey: string): void {
  if (typeof window === 'undefined' || !releaseKey) return;
  try {
    window.localStorage.setItem(APPLIED_RELEASE_STORAGE_KEY, releaseKey);
  } catch {
    // Ignore storage quota errors
  }
}

export function isRemoteBuildNewer(
  remoteBuild: number,
  localBuild: number = APP_BUILD_NUMBER
): boolean {
  const r = Number(remoteBuild || 0);
  const l = Number(localBuild || 0);
  return Number.isFinite(r) && r > 0 && r > l;
}

function isRemoteNewer(remote: {
  version: string;
  build: number;
  publishedAt?: string;
}): boolean {
  // 1. Comparação direta por número de build: Number(remote.build) > Number(VITE_APP_BUILD || 0)
  if (Number(remote.build || 0) > 0) {
    return isRemoteBuildNewer(remote.build, APP_BUILD_NUMBER);
  }

  // 2. Comparação semântica (ex.: "1.0.8" > "1.0.1")
  if (remote.version && compareSemver(remote.version, APP_VERSION) > 0) {
    return true;
  }

  // 3. Fallback por timestamp de publicação (para tags reutilizadas)
  if (APP_BUILD_TIMESTAMP && remote.publishedAt) {
    const localMs = Date.parse(APP_BUILD_TIMESTAMP);
    const remoteMs = Date.parse(remote.publishedAt);
    if (Number.isFinite(localMs) && Number.isFinite(remoteMs)) {
      return remoteMs - localMs > BUILD_TIMESTAMP_MARGIN_MS;
    }
  }

  return false;
}

async function fetchFromSupabaseVersionJson(): Promise<AppUpdateInfo | null> {
  try {
    const res = await fetch(`${SUPABASE_VERSION_JSON_URL}?t=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as RemoteVersionManifest;
    const version = (data.version || '').trim().replace(/^v/i, '');
    const build = Number(data.build || 0);
    const apkUrl = (data.apk_url || '').trim();
    if (!version || (!apkUrl && build <= 0)) return null;

    const publishedAt = data.updated_at || '';
    const releaseKey = `supa-storage::${version}::${build}`;
    if (!isNativeMobilePlatform() && getLastAppliedReleaseKey() === releaseKey) {
      return null;
    }

    if (!isRemoteNewer({ version, build, publishedAt })) return null;

    const publicApkWithVersion = build > 0
      ? `${SUPABASE_APK_PUBLIC_URL}?v=${build}`
      : SUPABASE_APK_PUBLIC_URL;

    return {
      latestVersion: version,
      buildNumber: build,
      releaseName: `EJYM v${version}`,
      notes:
        data.notas?.trim() ||
        'Nova atualização do EJYM disponível.',
      publishedAt,
      apkDownloadUrl: apkUrl || publicApkWithVersion,
      fallbackApkUrl: data.fallback_apk_url?.trim() || publicApkWithVersion,
      hasApkAsset: true,
      releaseKey,
      source: 'supabase_storage',
    };
  } catch {
    return null;
  }
}

async function fetchFromSupabaseAppConfigTable(): Promise<AppUpdateInfo | null> {
  try {
    const baseUrl = getSupabaseUrl();
    const apiKey = getSupabasePublishableKey();
    if (!baseUrl || !apiKey) return null;

    const res = await fetch(
      `${baseUrl}/rest/v1/app_config?key=eq.android_apk&select=version,build,apk_url,notas,updated_at&limit=1`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: {
          apikey: apiKey,
          Authorization: `Bearer ${apiKey}`,
          Accept: 'application/json',
        },
      }
    );
    if (!res.ok) return null;
    const rows = (await res.json()) as RemoteVersionManifest[];
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row || !row.version) return null;

    const version = row.version.trim().replace(/^v/i, '');
    const build = Number(row.build || 0);
    const publishedAt = row.updated_at || '';
    const releaseKey = `supa-table::${version}::${build}`;
    if (!isNativeMobilePlatform() && getLastAppliedReleaseKey() === releaseKey) {
      return null;
    }

    if (!isRemoteNewer({ version, build, publishedAt })) return null;

    const publicApkWithVersion = build > 0
      ? `${SUPABASE_APK_PUBLIC_URL}?v=${build}`
      : SUPABASE_APK_PUBLIC_URL;

    return {
      latestVersion: version,
      buildNumber: build,
      releaseName: `EJYM v${version}`,
      notes:
        row.notas?.trim() ||
        'Nova atualização do EJYM disponível.',
      publishedAt,
      apkDownloadUrl: row.apk_url?.trim() || publicApkWithVersion,
      fallbackApkUrl: publicApkWithVersion,
      hasApkAsset: true,
      releaseKey,
      source: 'supabase_table',
    };
  } catch {
    return null;
  }
}

async function fetchFromGitHubReleases(): Promise<AppUpdateInfo | null> {
  try {
    const res = await fetch(GITHUB_RELEASES_API_URL, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as GitHubLatestReleaseResponse;
    if (!data || !data.tag_name) return null;

    const tagName = data.tag_name.trim();
    const version = tagName.replace(/^v/i, '');
    const build = extractBuildFromTag(tagName);
    const apkAsset = Array.isArray(data.assets)
      ? data.assets.find(
          (a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk')
        )
      : undefined;

    const publishedAt = apkAsset?.updated_at || data.published_at || '';
    const releaseKey = `gh::${tagName}::${publishedAt}`;
    if (!isNativeMobilePlatform() && getLastAppliedReleaseKey() === releaseKey) {
      return null;
    }

    if (!isRemoteNewer({ version, build, publishedAt })) return null;

    return {
      latestVersion: version,
      buildNumber: build,
      releaseName: data.name?.trim() || `EJYM v${version}`,
      notes: 'Nova atualização do EJYM disponível.',
      publishedAt,
      apkDownloadUrl: apkAsset?.browser_download_url || SUPABASE_APK_PUBLIC_URL,
      fallbackApkUrl: SUPABASE_APK_PUBLIC_URL,
      hasApkAsset: Boolean(apkAsset),
      releaseKey,
      source: 'github_releases',
    };
  } catch {
    return null;
  }
}

/**
 * Verifica atualizações em cascata silenciosa:
 * 1) `app-releases/version.json` no Supabase Storage público (funciona com repo privado)
 * 2) Tabela pública `app_config` no Supabase
 * 3) API pública do GitHub Releases (fallback caso o repo seja público)
 */
export async function checkForAppUpdate(): Promise<AppUpdateInfo | null> {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

  // Em navegador web sem VITE_APP_BUILD, atualizações vêm via Service Worker/Vercel
  if (!isNativeMobilePlatform() && APP_BUILD_NUMBER <= 0) {
    return null;
  }

  const fromStorage = await fetchFromSupabaseVersionJson();
  if (fromStorage) return fromStorage;

  const fromTable = await fetchFromSupabaseAppConfigTable();
  if (fromTable) return fromTable;

  return fetchFromGitHubReleases();
}

export async function clearLocalAppCaches(): Promise<void> {
  if (typeof window === 'undefined') return;

  try {
    if ('caches' in window && typeof window.caches?.keys === 'function') {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Ignora caso Cache API esteja restrita no WebView
  }

  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (reg) => {
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          await reg.update().catch(() => {});
        })
      );
    }
  } catch {
    // Ignora falhas de SW
  }
}

export async function applyWebOrFallbackUpdate(options: {
  releaseKey?: string;
  apkDownloadUrl?: string;
  openApkInBrowser?: boolean;
}): Promise<void> {
  await clearLocalAppCaches();

  if (options.releaseKey) {
    markReleaseKeyApplied(options.releaseKey);
  }

  if (options.openApkInBrowser) {
    const targetUrl = options.apkDownloadUrl || SUPABASE_APK_PUBLIC_URL;
    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = targetUrl;
    }
    return;
  }

  window.location.reload();
}
