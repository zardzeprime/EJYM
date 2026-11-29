import {
  APP_BUILD_TIMESTAMP,
  APP_VERSION,
  GITHUB_APK_DIRECT_URL,
  GITHUB_RELEASES_API_URL,
} from '../config/version.ts';
import { isNativeMobilePlatform } from './supabaseClient.ts';

export interface AppUpdateInfo {
  latestVersion: string;
  releaseName: string;
  publishedAt: string;
  apkDownloadUrl: string;
  hasApkAsset: boolean;
  releaseKey: string;
  reason: 'semver' | 'build_timestamp' | 'service_worker';
}

interface GitHubReleaseAsset {
  name?: string;
  browser_download_url?: string;
  updated_at?: string;
  size?: number;
}

interface GitHubLatestReleaseResponse {
  tag_name?: string;
  name?: string;
  published_at?: string;
  assets?: GitHubReleaseAsset[];
}

const APPLIED_RELEASE_STORAGE_KEY = 'egym_last_applied_release_key_v1';
const BUILD_TIMESTAMP_MARGIN_MS = 10 * 60 * 1000; // 10 min de folga para o próprio build CI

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
 * Compara duas versões semânticas (ex.: "v1.0.2" vs "1.0.1").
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

/**
 * Indica se estamos dentro do APK Android empacotado localmente (bundle `dist/` interno)
 * em oposição ao APK em modo Live apontando para a URL da Vercel.
 */
export function isEmbeddedAndroidApk(): boolean {
  if (typeof window === 'undefined') return false;
  if (!isNativeMobilePlatform()) return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || window.location.protocol === 'capacitor:';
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

/**
 * Consulta silenciosamente a API pública do GitHub Releases para detectar nova versão
 * (por tag semântica maior que APP_VERSION ou por novo EGYM.apk publicado após este build).
 */
export async function checkForAppUpdate(): Promise<AppUpdateInfo | null> {
  if (typeof window === 'undefined') return null;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return null;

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
    const cleanRemoteVersion = tagName.replace(/^v/i, '');
    const apkAsset = Array.isArray(data.assets)
      ? data.assets.find(
          (a) =>
            typeof a.name === 'string' &&
            a.name.toLowerCase().endsWith('.apk')
        )
      : undefined;

    const apkDownloadUrl = apkAsset?.browser_download_url || GITHUB_APK_DIRECT_URL;
    const remoteTimestampIso = apkAsset?.updated_at || data.published_at || '';
    const releaseKey = `${tagName}::${remoteTimestampIso}`;

    if (getLastAppliedReleaseKey() === releaseKey) {
      return null;
    }

    const isNewerSemver = compareSemver(cleanRemoteVersion, APP_VERSION) > 0;

    let isNewerBuildTimestamp = false;
    if (APP_BUILD_TIMESTAMP && remoteTimestampIso) {
      const localMs = Date.parse(APP_BUILD_TIMESTAMP);
      const remoteMs = Date.parse(remoteTimestampIso);
      if (Number.isFinite(localMs) && Number.isFinite(remoteMs)) {
        isNewerBuildTimestamp = remoteMs - localMs > BUILD_TIMESTAMP_MARGIN_MS;
      }
    }

    if (!isNewerSemver && !isNewerBuildTimestamp) {
      return null;
    }

    return {
      latestVersion: cleanRemoteVersion,
      releaseName: data.name?.trim() || `EGYM ${tagName}`,
      publishedAt: remoteTimestampIso,
      apkDownloadUrl,
      hasApkAsset: Boolean(apkAsset),
      releaseKey,
      reason: isNewerSemver ? 'semver' : 'build_timestamp',
    };
  } catch {
    // Falha silenciosa em caso de rede instável, rate limit ou repositório privado
    return null;
  }
}

/**
 * Limpa caches locais do Service Worker / WebView (`caches.keys()`) e solicita atualização de SWs.
 */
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

/**
 * Executa a ação de atualização:
 * 1. Limpa caches do Service Worker / WebView (`caches.keys()`).
 * 2. Quando `downloadApk` estiver ativo, abre o download direto do `EGYM.apk` atualizado.
 * 3. Caso contrário, força o recarregamento limpo buscando a versão mais recente ao vivo.
 */
export async function applyAppUpdate(options: {
  releaseKey?: string;
  apkDownloadUrl?: string;
  downloadApk?: boolean;
}): Promise<void> {
  await clearLocalAppCaches();

  if (options.releaseKey) {
    markReleaseKeyApplied(options.releaseKey);
  }

  if (options.downloadApk) {
    const targetUrl = options.apkDownloadUrl || GITHUB_APK_DIRECT_URL;
    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      window.location.href = targetUrl;
    }
    return;
  }

  window.location.reload();
}
