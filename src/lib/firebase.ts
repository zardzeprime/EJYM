import { getApps, initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(app);
firebaseAuth.languageCode = 'pt-BR';

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.addScope('profile');
googleAuthProvider.addScope('email');
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

export interface GoogleSignInResult {
  user: User | null;
  redirected?: boolean;
  errorMessage?: string;
}

/**
 * Abre o pop-up nativo do Google para seleção de conta e login imediato.
 * Se o navegador bloquear pop-ups, faz fallback automático para redirect.
 */
export async function signInWithGooglePopup(): Promise<GoogleSignInResult> {
  try {
    const credential = await signInWithPopup(firebaseAuth, googleAuthProvider);
    return { user: credential.user };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code ?? '';

    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      return {
        user: null,
        errorMessage: 'Pop-up fechado antes de concluir. Toque novamente para escolher sua conta Google.',
      };
    }

    if (code === 'auth/popup-blocked') {
      try {
        await signInWithRedirect(firebaseAuth, googleAuthProvider);
        return { user: null, redirected: true };
      } catch {
        return {
          user: null,
          errorMessage: 'Seu navegador bloqueou o pop-up do Google. Permita pop-ups para localhost e tente novamente.',
        };
      }
    }

    if (code === 'auth/unauthorized-domain') {
      return {
        user: null,
        errorMessage: `O domínio "${window.location.hostname}" não está autorizado no Firebase Auth. Adicione-o em Authentication → Settings → Authorized domains.`,
      };
    }

    if (code === 'auth/network-request-failed') {
      return {
        user: null,
        errorMessage: 'Sem conexão com a internet para autenticar no Google. Verifique sua rede.',
      };
    }

    const msg = err instanceof Error ? err.message : 'Falha ao autenticar com o Google.';
    return { user: null, errorMessage: msg };
  }
}

export async function consumeGoogleRedirectResult(): Promise<User | null> {
  try {
    const res = await getRedirectResult(firebaseAuth);
    return res?.user ?? null;
  } catch {
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  try {
    await signOut(firebaseAuth);
  } catch {
    // Ignore sign-out errors if user was not signed in via Firebase
  }
}
