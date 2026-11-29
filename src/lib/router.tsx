import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { TabId } from '../types/app.ts';

export type AppRoutePath =
  | '/'
  | '/training'
  | '/evolution'
  | '/explore'
  | '/profile'
  | '/trainer'
  | '/login'
  | '/signup'
  | '/reset-password'
  | '/auth-callback'
  | '/complete-profile'
  | '/onboarding';

const VALID_PATHS = new Set<string>([
  '/',
  '/home',
  '/training',
  '/evolution',
  '/explore',
  '/profile',
  '/trainer',
  '/login',
  '/signup',
  '/reset-password',
  '/auth-callback',
  '/complete-profile',
  '/onboarding',
]);

export function normalizeAppPath(rawPath: string): AppRoutePath {
  const clean = (rawPath || '/').split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (clean === '/home' || clean === '/index.html') return '/';
  if (VALID_PATHS.has(clean)) return clean as AppRoutePath;
  return '/';
}

/**
 * Valida caminhos de redirecionamento pós-login para bloquear open redirects.
 * Aceita apenas rotas internas protegidas conhecidas.
 */
export function sanitizeRedirectPath(candidate: string | null | undefined): AppRoutePath {
  if (!candidate || typeof candidate !== 'string') return '/';
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('://')) {
    return '/';
  }
  const normalized = normalizeAppPath(trimmed);
  if (
    normalized === '/login' ||
    normalized === '/signup' ||
    normalized === '/reset-password' ||
    normalized === '/auth-callback' ||
    normalized === '/complete-profile' ||
    normalized === '/onboarding'
  ) {
    return '/';
  }
  return normalized;
}

export function tabToPath(tab: TabId): AppRoutePath {
  switch (tab) {
    case 'training':
      return '/training';
    case 'evolution':
      return '/evolution';
    case 'explore':
      return '/explore';
    case 'profile':
      return '/profile';
    default:
      return '/';
  }
}

export function pathToTab(path: AppRoutePath): TabId {
  switch (path) {
    case '/training':
      return 'training';
    case '/evolution':
      return 'evolution';
    case '/explore':
      return 'explore';
    case '/profile':
    case '/trainer':
      return 'profile';
    default:
      return 'home';
  }
}

interface RouterContextValue {
  pathname: AppRoutePath;
  search: string;
  redirectTarget: AppRoutePath;
  navigate: (to: AppRoutePath | string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readLocation(): { pathname: AppRoutePath; search: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: normalizeAppPath(window.location.pathname),
    search: window.location.search || '',
  };
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState(readLocation);

  useEffect(() => {
    const onPopState = () => setLoc(readLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (to: AppRoutePath | string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const [rawPath, rawQuery] = to.split('?');
      const nextPath = normalizeAppPath(rawPath || '/');
      const nextSearch = rawQuery ? `?${rawQuery}` : '';
      const nextUrl = `${nextPath}${nextSearch}`;

      if (
        window.location.pathname === nextPath &&
        window.location.search === nextSearch
      ) {
        setLoc({ pathname: nextPath, search: nextSearch });
        return;
      }

      if (options?.replace) {
        window.history.replaceState({}, '', nextUrl);
      } else {
        window.history.pushState({}, '', nextUrl);
      }
      setLoc({ pathname: nextPath, search: nextSearch });
    },
    []
  );

  const redirectTarget = useMemo(() => {
    const params = new URLSearchParams(loc.search);
    return sanitizeRedirectPath(params.get('redirect'));
  }, [loc.search]);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: loc.pathname,
      search: loc.search,
      redirectTarget,
      navigate,
    }),
    [loc.pathname, loc.search, redirectTarget, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter deve ser usado dentro de <RouterProvider>.');
  }
  return ctx;
}
