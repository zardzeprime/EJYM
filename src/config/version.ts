/**
 * Controle centralizado de versão & distribuição contínua do EGYM (by EJ Consultoria).
 * Usado pelo verificador de atualizações (GitHub Releases + Modo Live Vercel).
 */
export const APP_VERSION = '1.0.1';

export const GITHUB_REPO_OWNER = 'zardzeprime';
export const GITHUB_REPO_NAME = 'GYMZ';
export const GITHUB_REPO_SLUG = `${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}`;

export const GITHUB_RELEASES_API_URL = `https://api.github.com/repos/${GITHUB_REPO_SLUG}/releases/latest`;
export const GITHUB_APK_DIRECT_URL = `https://github.com/${GITHUB_REPO_SLUG}/releases/latest/download/EGYM.apk`;

export const APP_BUILD_TIMESTAMP: string =
  typeof __EGYM_BUILD_TIMESTAMP__ !== 'undefined'
    ? __EGYM_BUILD_TIMESTAMP__
    : '';

/** Intervalo de verificação silenciosa em segundo plano (30 minutos). */
export const UPDATE_CHECK_INTERVAL_MS = 30 * 60 * 1000;
