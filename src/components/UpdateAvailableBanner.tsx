import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { App as CapacitorApp } from '@capacitor/app';
import { Download, Loader2, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  APP_VERSION,
  GITHUB_APK_DIRECT_URL,
  UPDATE_CHECK_INTERVAL_MS,
} from '../config/version.ts';
import { SPRING_NATIVE, triggerHaptic } from '../lib/integrations.ts';
import { isNativeMobilePlatform } from '../lib/supabaseClient.ts';
import {
  applyAppUpdate,
  checkForAppUpdate,
  isEmbeddedAndroidApk,
  type AppUpdateInfo,
} from '../lib/updateChecker.ts';

const RESUME_THROTTLE_MS = 5 * 60 * 1000; // evita spam na API do GitHub ao alternar apps

/**
 * Verificador automático de atualizações + Banner flutuante "Nova atualização disponível!".
 * Consulta silenciosamente o GitHub Releases na abertura, a cada 30 min e ao retornar ao foco.
 */
export function UpdateAvailableBanner() {
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string>('');
  const [updating, setUpdating] = useState(false);
  const lastCheckAtRef = useRef<number>(0);

  const runCheck = useCallback(async (force = false) => {
    const now = Date.now();
    if (!force && now - lastCheckAtRef.current < RESUME_THROTTLE_MS) {
      return;
    }
    lastCheckAtRef.current = now;
    const found = await checkForAppUpdate();
    if (found) {
      setUpdateInfo(found);
    }
  }, []);

  useEffect(() => {
    // 1. Checagem silenciosa logo após a abertura do app
    const initialTimer = window.setTimeout(() => {
      void runCheck(true);
    }, 1500);

    // 2. Checagem periódica em segundo plano a cada 30 minutos
    const intervalId = window.setInterval(() => {
      void runCheck(true);
    }, UPDATE_CHECK_INTERVAL_MS);

    // 3. Re-checagem silenciosa ao voltar para a aba/app (respeitando throttle de 5 min)
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void runCheck(false);
      }
    };
    const onOnline = () => {
      void runCheck(false);
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('online', onOnline);

    // 4. Listener nativo Android (Capacitor) ao retomar do segundo plano
    let appStateHandle: { remove: () => Promise<void> } | null = null;
    if (isNativeMobilePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          void runCheck(false);
        }
      }).then((handle) => {
        appStateHandle = handle;
      });
    }

    // 5. Detecção de nova versão via Service Worker (PWA / Navegador)
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (!reg) return;
          if (reg.waiting) {
            setUpdateInfo((prev) =>
              prev ?? {
                latestVersion: APP_VERSION,
                releaseName: 'Nova versão web EGYM',
                publishedAt: new Date().toISOString(),
                apkDownloadUrl: GITHUB_APK_DIRECT_URL,
                hasApkAsset: false,
                releaseKey: `sw-${Date.now()}`,
                reason: 'service_worker',
              }
            );
          }
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                setUpdateInfo((prev) =>
                  prev ?? {
                    latestVersion: APP_VERSION,
                    releaseName: 'Nova versão web EGYM',
                    publishedAt: new Date().toISOString(),
                    apkDownloadUrl: GITHUB_APK_DIRECT_URL,
                    hasApkAsset: false,
                    releaseKey: `sw-${Date.now()}`,
                    reason: 'service_worker',
                  }
                );
              }
            });
          });
        })
        .catch(() => {});
    }

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('online', onOnline);
      void appStateHandle?.remove();
    };
  }, [runCheck]);

  const isVisible = Boolean(updateInfo && updateInfo.releaseKey !== dismissedKey);
  const isNative = isNativeMobilePlatform();
  const isEmbeddedApk = isEmbeddedAndroidApk();
  const showApkOption = isNative && Boolean(updateInfo?.hasApkAsset);

  const handlePrimaryUpdate = async () => {
    if (!updateInfo || updating) return;
    setUpdating(true);
    triggerHaptic(14);
    try {
      await applyAppUpdate({
        releaseKey: updateInfo.releaseKey,
        apkDownloadUrl: updateInfo.apkDownloadUrl,
        // No APK empacotado localmente, limpa o cache e já baixa o novo EGYM.apk.
        // No Modo Live (Vercel) ou Web/PWA, limpa o cache e recarrega a versão mais recente ao vivo.
        downloadApk: isEmbeddedApk && updateInfo.hasApkAsset,
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadApk = async () => {
    if (!updateInfo || updating) return;
    setUpdating(true);
    triggerHaptic(14);
    try {
      await applyAppUpdate({
        releaseKey: updateInfo.releaseKey,
        apkDownloadUrl: updateInfo.apkDownloadUrl,
        downloadApk: true,
      });
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AnimatePresence>
      {isVisible && updateInfo && (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label="Nova atualização disponível"
          initial={{ opacity: 0, y: -24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.98 }}
          transition={SPRING_NATIVE}
          className="fixed inset-x-0 top-[calc(max(env(safe-area-inset-top,0px),0.75rem)+0.25rem)] z-[95] mx-auto w-full max-w-[480px] px-4 md:top-5 md:left-[264px] md:right-0 md:max-w-[540px]"
        >
          <div className="glass-surface relative overflow-hidden rounded-2xl border-[#DC2626]/45 bg-[#111115]/95 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.85)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
            />

            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#DC2626]/45 bg-[#991B1B]/25 text-[#DC2626]">
                <Sparkles className="h-4 w-4" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-[#FAFAFA]">
                    Nova atualização disponível!
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(8);
                      setDismissedKey(updateInfo.releaseKey);
                    }}
                    aria-label="Fechar aviso de atualização"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#18181E] text-[#A1A1AA] hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="mt-1 text-xs leading-relaxed text-[#A1A1AA]">
                  Uma versão mais recente do EGYM já está pronta com melhorias e novidades.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    disabled={updating}
                    onClick={() => void handlePrimaryUpdate()}
                    className="btn-crimson-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                  >
                    {updating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Atualizando...
                      </>
                    ) : isEmbeddedApk && updateInfo.hasApkAsset ? (
                      <>
                        <Download className="h-3.5 w-3.5" />
                        Atualizar Agora
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3.5 w-3.5" />
                        Atualizar Agora
                      </>
                    )}
                  </motion.button>

                  {showApkOption && !isEmbeddedApk && (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={updating}
                      onClick={() => void handleDownloadApk()}
                      className="btn-metallic-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
                    >
                      <Download className="h-3.5 w-3.5 text-[#DC2626]" />
                      Baixar EGYM.apk
                    </motion.button>
                  )}

                  <span className="font-numeric ml-auto text-[10px] text-[#A1A1AA]">
                    v{updateInfo.latestVersion}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
