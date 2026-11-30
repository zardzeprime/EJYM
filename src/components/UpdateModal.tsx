import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { App as CapacitorApp } from '@capacitor/app';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { LogoEJ } from './LogoEJ.tsx';
import {
  APP_VERSION,
  GITHUB_APK_DIRECT_URL,
  SUPABASE_APK_FALLBACK_URL,
  UPDATE_CHECK_INTERVAL_MS,
} from '../config/version.ts';
import { ApkUpdater, type ApkDownloadProgressEvent } from '../lib/apkUpdater.ts';
import { SPRING_NATIVE, triggerHaptic } from '../lib/integrations.ts';
import { SPRING_PROGRESS } from '../lib/motion.ts';
import { isNativeMobilePlatform } from '../lib/supabaseClient.ts';
import {
  applyWebOrFallbackUpdate,
  checkForAppUpdate,
  clearLocalAppCaches,
  isEmbeddedAndroidApk,
  markReleaseKeyApplied,
  type AppUpdateInfo,
} from '../lib/updateChecker.ts';

const RESUME_THROTTLE_MS = 3 * 60 * 1000;

function formatMb(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0,0 MB';
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/**
 * Modal de Auto-Update estilo Snaptube para EJYM (Android Nativo + Web/PWA):
 * - Detecta nova versão via `downloads/version.json` (Supabase) ou GitHub Releases ao abrir e ao retomar o app.
 * - No Android APK: baixa o novo `EJYM.apk` com barra de progresso real (0% -> 100%) e dispara
 *   diretamente o instalador nativo (`ACTION_VIEW` / `application/vnd.android.package-archive`).
 * - Na Web / Modo Live: limpa caches do Service Worker e recarrega na hora.
 */
export function UpdateModal() {
  const [updateInfo, setUpdateInfo] = useState<AppUpdateInfo | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string>('');
  const [phase, setPhase] = useState<
    'idle' | 'downloading' | 'needs_permission' | 'installing' | 'error'
  >('idle');
  const [progress, setProgress] = useState(0);
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const [totalBytes, setTotalBytes] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const lastCheckAtRef = useRef<number>(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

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
    // 1. Checagem silenciosa logo na abertura
    const initialTimer = window.setTimeout(() => {
      void runCheck(true);
    }, 1400);

    // 2. Checagem periódica em segundo plano (30 min)
    const intervalId = window.setInterval(() => {
      void runCheck(true);
    }, UPDATE_CHECK_INTERVAL_MS);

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

    // 3. Capacitor Android: checar ao voltar do segundo plano + retomar instalação se permissão foi concedida
    let appStateHandle: { remove: () => Promise<void> } | null = null;
    let progressHandle: { remove: () => Promise<void> } | null = null;

    if (isNativeMobilePlatform()) {
      void CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (!isActive) return;
        if (phaseRef.current === 'needs_permission') {
          void ApkUpdater.canRequestPackageInstalls()
            .then(({ granted }) => {
              if (granted) {
                setPhase('installing');
                void ApkUpdater.installDownloadedApk().catch(() => {
                  setPhase('needs_permission');
                });
              }
            })
            .catch(() => {});
          return;
        }
        void runCheck(false);
      }).then((handle) => {
        appStateHandle = handle;
      });

      void ApkUpdater.addListener(
        'downloadProgress',
        (ev: ApkDownloadProgressEvent) => {
          setProgress(ev.progress);
          setDownloadedBytes(ev.downloadedBytes);
          setTotalBytes(ev.totalBytes);
          if (ev.status === 'needs_permission') {
            setPhase('needs_permission');
          } else if (ev.status === 'installing') {
            setPhase('installing');
          } else if (ev.status === 'downloading') {
            setPhase('downloading');
          }
        }
      )
        .then((handle) => {
          progressHandle = handle;
        })
        .catch(() => {});
    }

    // 4. Service Worker update detection (Web/PWA)
    if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
      void navigator.serviceWorker
        .getRegistration()
        .then((reg) => {
          if (!reg) return;
          const notifySwUpdate = () => {
            setUpdateInfo((prev) =>
              prev ?? {
                latestVersion: APP_VERSION,
                buildNumber: 0,
                releaseName: 'Nova versão EJYM',
                notes: 'Melhorias de desempenho e atualizações prontas para carregar.',
                publishedAt: new Date().toISOString(),
                apkDownloadUrl: GITHUB_APK_DIRECT_URL,
                fallbackApkUrl: SUPABASE_APK_FALLBACK_URL,
                hasApkAsset: false,
                releaseKey: `sw-${Date.now()}`,
                source: 'service_worker',
              }
            );
          };
          if (reg.waiting) notifySwUpdate();
          reg.addEventListener('updatefound', () => {
            const worker = reg.installing;
            if (!worker) return;
            worker.addEventListener('statechange', () => {
              if (worker.state === 'installed' && navigator.serviceWorker.controller) {
                notifySwUpdate();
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
      void progressHandle?.remove();
    };
  }, [runCheck]);

  const isVisible = Boolean(updateInfo && updateInfo.releaseKey !== dismissedKey);
  const isNative = isNativeMobilePlatform();
  const isEmbeddedApk = isEmbeddedAndroidApk();
  const useNativeApkInstaller = isNative && Boolean(updateInfo?.hasApkAsset);

  const handleStartNativeApkUpdate = async () => {
    if (!updateInfo) return;
    setErrorMsg(null);
    setProgress(0);
    setDownloadedBytes(0);
    setTotalBytes(0);
    setPhase('downloading');
    triggerHaptic(14);

    try {
      await clearLocalAppCaches();
      const result = await ApkUpdater.downloadAndInstall({
        url: updateInfo.apkDownloadUrl,
        fallbackUrl: updateInfo.fallbackApkUrl,
      });
      if (result.status === 'needs_permission') {
        setPhase('needs_permission');
      } else {
        setPhase('installing');
        markReleaseKeyApplied(updateInfo.releaseKey);
      }
    } catch (err) {
      setPhase('error');
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o download automático do APK.'
      );
    }
  };

  const handleInstallCachedApk = async () => {
    if (!updateInfo) return;
    setErrorMsg(null);
    triggerHaptic(14);
    try {
      const result = await ApkUpdater.installDownloadedApk();
      if (result.status === 'needs_permission') {
        setPhase('needs_permission');
      } else {
        setPhase('installing');
        markReleaseKeyApplied(updateInfo.releaseKey);
      }
    } catch (err) {
      setPhase('error');
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao abrir o instalador do Android.'
      );
    }
  };

  const handlePrimaryAction = async () => {
    if (!updateInfo || phase === 'downloading') return;

    if (phase === 'needs_permission') {
      await handleInstallCachedApk();
      return;
    }

    if (useNativeApkInstaller && isEmbeddedApk) {
      await handleStartNativeApkUpdate();
      return;
    }

    // Modo Live (Vercel) ou Web/PWA: limpa caches e recarrega imediatamente
    setPhase('downloading');
    setProgress(85);
    triggerHaptic(14);
    await applyWebOrFallbackUpdate({
      releaseKey: updateInfo.releaseKey,
      apkDownloadUrl: updateInfo.apkDownloadUrl,
      openApkInBrowser: false,
    });
  };

  return (
    <AnimatePresence>
      {isVisible && updateInfo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`Nova atualização disponível — EJYM v${updateInfo.latestVersion}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/82 p-5 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={SPRING_NATIVE}
            className="glass-surface relative w-full max-w-sm overflow-hidden rounded-3xl border-[#DC2626]/45 bg-[#111115] p-6 shadow-[0_28px_72px_rgba(0,0,0,0.92)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px crimson-hairline"
            />

            {phase !== 'downloading' && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setDismissedKey(updateInfo.releaseKey);
                }}
                aria-label="Fechar janela de atualização"
                className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.06] bg-[#18181E] text-[#A1A1AA] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}

            {/* Cabeçalho estilo Snaptube */}
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <LogoEJ variant="emblem" animated={false} />
                <span className="absolute -right-1 -bottom-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#111115] bg-[#DC2626] text-white shadow-[0_0_12px_rgba(220,38,38,0.75)]">
                  <Sparkles className="h-3 w-3" />
                </span>
              </div>

              <span className="font-numeric mt-3.5 inline-flex items-center gap-1.5 rounded-full border border-[#DC2626]/45 bg-[#991B1B]/22 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                Nova atualização disponível
              </span>

              <h2 className="mt-2.5 text-lg font-bold text-[#FAFAFA]">
                EJYM v{updateInfo.latestVersion}
              </h2>

              <p className="font-numeric mt-1 text-[11px] text-[#A1A1AA]">
                Versão instalada: v{APP_VERSION} → Nova: v{updateInfo.latestVersion}
              </p>
            </div>

            {/* Notas da versão */}
            <div className="mt-4 rounded-2xl border border-white/[0.06] bg-[#09090B]/80 p-3.5 text-xs leading-relaxed text-[#FAFAFA]/90">
              {updateInfo.notes}
            </div>

            {/* Barra de progresso real (0% -> 100%) durante download */}
            {(phase === 'downloading' || phase === 'installing' || phase === 'needs_permission') && (
              <div className="mt-4 space-y-2 rounded-2xl border border-[#DC2626]/30 bg-[#09090B]/90 p-3.5">
                <div className="font-numeric flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#FAFAFA]">
                    {phase === 'downloading' ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DC2626]" />
                        Baixando EJYM.apk...
                      </>
                    ) : phase === 'needs_permission' ? (
                      <>
                        <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626]" />
                        Download concluído · Permissão necessária
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        Abrindo instalador Android...
                      </>
                    )}
                  </span>
                  <span className="font-semibold text-[#DC2626]">{progress}%</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(4, progress)}%` }}
                    transition={SPRING_PROGRESS}
                    className="h-full rounded-full bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#FAFAFA]"
                  />
                </div>

                {totalBytes > 0 && (
                  <p className="font-numeric text-right text-[10px] text-[#A1A1AA]">
                    {formatMb(downloadedBytes)} / {formatMb(totalBytes)}
                  </p>
                )}

                {phase === 'needs_permission' && (
                  <p className="text-[11px] leading-relaxed text-[#A1A1AA]">
                    Ative <strong className="text-white">Permitir desta fonte</strong> nas
                    configurações abertas pelo Android e toque em{' '}
                    <strong className="text-white">Instalar Agora</strong> abaixo.
                  </p>
                )}
              </div>
            )}

            {/* Erro de download com fallback direto no navegador */}
            {phase === 'error' && errorMsg && (
              <div className="mt-4 space-y-2 rounded-2xl border border-[#DC2626]/50 bg-[#991B1B]/20 p-3 text-xs text-white">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    void applyWebOrFallbackUpdate({
                      releaseKey: updateInfo.releaseKey,
                      apkDownloadUrl: updateInfo.apkDownloadUrl,
                      openApkInBrowser: true,
                    })
                  }
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FAFAFA] underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Baixar EJYM.apk pelo navegador
                </button>
              </div>
            )}

            {/* Ações */}
            <div className="mt-5 space-y-2.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.975 }}
                disabled={phase === 'downloading'}
                onClick={() => void handlePrimaryAction()}
                className="btn-crimson-accent flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold disabled:opacity-50"
              >
                {phase === 'downloading' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Baixando ({progress}%)...
                  </>
                ) : phase === 'needs_permission' ? (
                  <>
                    <Download className="h-4 w-4" />
                    Instalar Agora (100% baixado)
                  </>
                ) : useNativeApkInstaller && isEmbeddedApk ? (
                  <>
                    <Download className="h-4 w-4" />
                    Atualizar Agora
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    Atualizar Agora
                  </>
                )}
              </motion.button>

              {useNativeApkInstaller && !isEmbeddedApk && phase === 'idle' && (
                <button
                  type="button"
                  onClick={() => void handleStartNativeApkUpdate()}
                  className="btn-metallic-secondary flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5 text-[#DC2626]" />
                  Instalar novo EJYM.apk
                </button>
              )}

              {phase !== 'downloading' && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setDismissedKey(updateInfo.releaseKey);
                  }}
                  className="w-full py-1.5 text-center text-xs font-medium text-[#A1A1AA] transition-colors hover:text-white"
                >
                  Mais tarde
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
