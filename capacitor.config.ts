import 'dotenv/config';
import type { CapacitorConfig } from '@capacitor/cli';

const prodUrl = (
  process.env.VITE_APP_PROD_URL ||
  process.env.CAPACITOR_SERVER_URL ||
  ''
).trim();
const useLiveProdUrl = /^https:\/\/[^\s/$.?#].[^\s]*$/i.test(prodUrl);

const config: CapacitorConfig = {
  appId: 'com.ejconsultoria.egym',
  appName: 'EGYM',
  webDir: 'dist',
  backgroundColor: '#09090B',
  server: {
    androidScheme: 'https',
    cleartext: false,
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
