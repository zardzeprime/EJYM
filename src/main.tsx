import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { UpdateAvailableBanner } from './components/UpdateAvailableBanner.tsx';
import { AuthProvider } from './contexts/AuthContext.tsx';
import { RouterProvider } from './lib/router.tsx';
import './index.css';

// Registra o Service Worker PWA apenas em contexto web (não interfere no WebView nativo Capacitor)
if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  import.meta.env.PROD
) {
  const win = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  const isCapacitorNative = Boolean(win.Capacitor?.isNativePlatform?.());
  if (!isCapacitorNative) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Falha silenciosa em ambientes que restringem SW
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <AuthProvider>
        <UpdateAvailableBanner />
        <App />
      </AuthProvider>
    </RouterProvider>
  </StrictMode>
);
