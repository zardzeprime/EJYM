import { registerPlugin, type PluginListenerHandle } from '@capacitor/core';

export interface ApkDownloadProgressEvent {
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  status: 'downloading' | 'ready' | 'needs_permission' | 'installing' | 'error';
}

export interface ApkUpdaterPluginContract {
  canRequestPackageInstalls(): Promise<{ granted: boolean }>;
  openInstallPermissionSettings(): Promise<void>;
  downloadAndInstall(options: {
    url: string;
    fallbackUrl?: string;
  }): Promise<{ status: 'installing' | 'needs_permission' }>;
  installDownloadedApk(): Promise<{ status: 'installing' | 'needs_permission' }>;
  addListener(
    eventName: 'downloadProgress',
    listenerFunc: (event: ApkDownloadProgressEvent) => void
  ): Promise<PluginListenerHandle>;
}

export const ApkUpdater = registerPlugin<ApkUpdaterPluginContract>('ApkUpdater');
