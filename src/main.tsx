import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';
import { UpdateModal } from './components/UpdateModal.tsx';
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

// Garante que campos focados no Android rolem suavemente para fora do teclado virtual
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  document.addEventListener('focusin', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const tag = target.tagName;
    if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') return;
    if (
      target instanceof HTMLInputElement &&
      ['checkbox', 'radio', 'range', 'file', 'button', 'submit'].includes(target.type)
    ) {
      return;
    }
    window.setTimeout(() => {
      if (document.activeElement === target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 280);
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider>
      <AuthProvider>
        <UpdateModal />
        <App />
      </AuthProvider>
    </RouterProvider>
  </StrictMode>
);
