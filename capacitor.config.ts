import 'dotenv/config';
import type { CapacitorConfig } from '@capacitor/cli';

const prodUrl = (
  process.env.VITE_APP_PROD_URL ||
  process.env.CAPACITOR_SERVER_URL ||
  ''
).trim();
const useLiveProdUrl = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(prodUrl);

let prodHost: string | null = null;
if (useLiveProdUrl) {
  try {
    prodHost = new URL(prodUrl).hostname;
  } catch {
    prodHost = null;
  }
}

const allowNavigation = Array.from(
  new Set([
    'ejconsultorias.vercel.app',
    '*.vercel.app',
    '*.supabase.co',
    'tgmuzjcgrjduhcvujcoh.supabase.co',
    'github.com',
    'objects.githubusercontent.com',
    ...(prodHost ? [prodHost] : []),
  ])
);

const config: CapacitorConfig = {
  appId: 'com.ejconsultoria.egym',
  appName: 'EJYM',
  webDir: 'dist',
  backgroundColor: '#09090B',
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation,
    ...(useLiveProdUrl ? { url: prodUrl } : {}),
  },
  android: {
    backgroundColor: '#09090B',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 600,
      backgroundColor: '#09090B',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#09090B',
      overlaysWebView: false,
    },
  },
};

export default config;
