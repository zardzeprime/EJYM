package com.ejconsultoria.egym;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Plugin nativo Android de Auto-Update estilo Snaptube para o EJYM:
 * - Baixa o EJYM.apk do Supabase Storage público (`app-releases/EJYM.apk`) emitindo progresso real (0% -> 100%)
 * - Segue redirecionamentos HTTPS e valida o cabeçalho binário APK/ZIP
 * - Abre o instalador nativo do Android via FileProvider (application/vnd.android.package-archive)
 */
@CapacitorPlugin(name = "ApkUpdater")
public class ApkUpdaterPlugin extends Plugin {

    private static final int MAX_REDIRECTS = 8;
    private static final int CONNECT_TIMEOUT_MS = 20000;
    private static final int READ_TIMEOUT_MS = 60000;
    private static final long MIN_APK_SIZE_BYTES = 100 * 1024; // 100 KB mínimo para evitar páginas HTML 404

    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    private File getApkDestinationFile() {
        File updatesDir = new File(getContext().getCacheDir(), "updates");
        if (!updatesDir.exists()) {
            //noinspection ResultOfMethodCallIgnored
            updatesDir.mkdirs();
        }
        return new File(updatesDir, "EJYM.apk");
    }

    private boolean hasInstallPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            return getContext().getPackageManager().canRequestPackageInstalls();
        }
        return true;
    }

    private void startIntentSafely(Intent intent) {
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> getActivity().startActivity(intent));
        } else {
            getContext().startActivity(intent);
        }
    }

    private void openUnknownSourcesSettings() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Intent settingsIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getContext().getPackageName())
            );
            settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startIntentSafely(settingsIntent);
        }
    }

    private void launchPackageInstaller(File apkFile) {
        Uri apkUri = FileProvider.getUriForFile(
            getContext(),
            getContext().getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        installIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP);
        startIntentSafely(installIntent);
    }

    private void emitProgress(int progress, long downloadedBytes, long totalBytes, String status) {
        JSObject payload = new JSObject();
        payload.put("progress", Math.max(0, Math.min(100, progress)));
        payload.put("downloadedBytes", downloadedBytes);
        payload.put("totalBytes", totalBytes);
        payload.put("status", status);
        notifyListeners("downloadProgress", payload);
    }

    private HttpURLConnection openFollowingRedirects(String startUrl) throws IOException {
        String currentUrl = startUrl;
        for (int i = 0; i < MAX_REDIRECTS; i++) {
            URL url = new URL(currentUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("User-Agent", "EJYM-Android-Updater");
            conn.setRequestProperty("Accept", "application/vnd.android.package-archive,application/octet-stream,*/*");
            conn.setRequestProperty("Cache-Control", "no-cache");
            conn.setRequestProperty("Pragma", "no-cache");
            conn.connect();

            int code = conn.getResponseCode();
            if (
                code == HttpURLConnection.HTTP_MOVED_PERM ||
                code == HttpURLConnection.HTTP_MOVED_TEMP ||
                code == HttpURLConnection.HTTP_SEE_OTHER ||
                code == 307 ||
                code == 308
            ) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.isEmpty()) {
                    throw new IOException("Redirecionamento sem destino.");
                }
                URL next = new URL(url, location);
                currentUrl = next.toString();
                continue;
            }
            return conn;
        }
        throw new IOException("Limite de redirecionamentos excedido.");
    }

    private void downloadFile(String targetUrl, File destFile) throws IOException {
        HttpURLConnection conn = openFollowingRedirects(targetUrl);
        try {
            int statusCode = conn.getResponseCode();
            if (statusCode < 200 || statusCode >= 300) {
                throw new IOException("HTTP " + statusCode);
            }

            long totalBytes = conn.getContentLengthLong();
            File tempFile = new File(destFile.getParentFile(), "EJYM.apk.part");
            if (tempFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                tempFile.delete();
            }

            long downloadedBytes = 0;
            int lastReportedPct = -1;
            boolean checkedZipHeader = false;
            emitProgress(0, 0, totalBytes, "downloading");

            try (
                InputStream input = new BufferedInputStream(conn.getInputStream());
                FileOutputStream output = new FileOutputStream(tempFile)
            ) {
                byte[] buffer = new byte[16384];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    if (!checkedZipHeader && read >= 2) {
                        checkedZipHeader = true;
                        if (buffer[0] != 0x50 || buffer[1] != 0x4B) {
                            throw new IOException("O arquivo retornado pelo servidor não é um APK válido.");
                        }
                    }
                    output.write(buffer, 0, read);
                    downloadedBytes += read;
                    if (totalBytes > 0) {
                        int pct = (int) ((downloadedBytes * 100L) / totalBytes);
                        if (pct != lastReportedPct) {
                            lastReportedPct = pct;
                            emitProgress(pct, downloadedBytes, totalBytes, "downloading");
                        }
                    } else if (downloadedBytes % (128 * 1024) < 16384) {
                        emitProgress(50, downloadedBytes, -1, "downloading");
                    }
                }
                output.flush();
            }

            if (downloadedBytes < MIN_APK_SIZE_BYTES) {
                //noinspection ResultOfMethodCallIgnored
                tempFile.delete();
                throw new IOException("Arquivo APK inválido ou incompleto.");
            }

            if (destFile.exists()) {
                //noinspection ResultOfMethodCallIgnored
                destFile.delete();
            }
            if (!tempFile.renameTo(destFile)) {
                throw new IOException("Falha ao finalizar arquivo EJYM.apk no cache.");
            }

            emitProgress(100, downloadedBytes, totalBytes > 0 ? totalBytes : downloadedBytes, "ready");
        } finally {
            conn.disconnect();
        }
    }

    @PluginMethod
    public void canRequestPackageInstalls(PluginCall call) {
        JSObject result = new JSObject();
        result.put("granted", hasInstallPermission());
        call.resolve(result);
    }

    @PluginMethod
    public void openInstallPermissionSettings(PluginCall call) {
        openUnknownSourcesSettings();
        call.resolve();
    }

    @PluginMethod
    public void installDownloadedApk(PluginCall call) {
        File apkFile = getApkDestinationFile();
        if (!apkFile.exists() || apkFile.length() < MIN_APK_SIZE_BYTES) {
            call.reject("Nenhum arquivo EJYM.apk baixado encontrado no cache.");
            return;
        }
        if (!hasInstallPermission()) {
            openUnknownSourcesSettings();
            JSObject res = new JSObject();
            res.put("status", "needs_permission");
            call.resolve(res);
            return;
        }
        try {
            launchPackageInstaller(apkFile);
            JSObject res = new JSObject();
            res.put("status", "installing");
            call.resolve(res);
        } catch (Exception ex) {
            call.reject("Erro ao abrir instalador Android: " + ex.getMessage(), ex);
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String primaryUrl = call.getString("url");
        String fallbackUrl = call.getString("fallbackUrl");

        if (primaryUrl == null || !primaryUrl.startsWith("https://")) {
            call.reject("URL de download do APK inválida.");
            return;
        }

        executor.execute(() -> {
            File destFile = getApkDestinationFile();
            try {
                try {
                    downloadFile(primaryUrl, destFile);
                } catch (IOException primaryErr) {
                    if (fallbackUrl != null && fallbackUrl.startsWith("https://") && !fallbackUrl.equals(primaryUrl)) {
                        downloadFile(fallbackUrl, destFile);
                    } else {
                        throw primaryErr;
                    }
                }

                if (!hasInstallPermission()) {
                    emitProgress(100, destFile.length(), destFile.length(), "needs_permission");
                    openUnknownSourcesSettings();
                    JSObject res = new JSObject();
                    res.put("status", "needs_permission");
                    call.resolve(res);
                    return;
                }

                emitProgress(100, destFile.length(), destFile.length(), "installing");
                launchPackageInstaller(destFile);
                JSObject res = new JSObject();
                res.put("status", "installing");
                call.resolve(res);
            } catch (Exception ex) {
                emitProgress(0, 0, 0, "error");
                call.reject("Não foi possível baixar a atualização: " + ex.getMessage(), ex);
            }
        });
    }
}
