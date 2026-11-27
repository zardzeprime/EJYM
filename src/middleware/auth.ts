import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import type { UserRole } from '../types/app.ts';

export interface SupabaseJwtClaims {
  sub: string;
  iss?: string;
  aud?: string | string[];
  exp?: number;
  nbf?: number;
  iat?: number;
  email?: string;
  phone?: string;
  role?: string;
  session_id?: string;
  is_anonymous?: boolean;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AuthenticatedUser {
  userId: string;
  email: string;
  phone: string;
  role: UserRole;
  sessionId?: string;
  claims: SupabaseJwtClaims;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthenticatedUser;
}

interface JwkKey extends crypto.JsonWebKey {
  kid?: string;
  alg?: string;
  use?: string;
  kty?: string;
}

interface JwksCacheEntry {
  keys: JwkKey[];
  fetchedAt: number;
}

// Supabase recomenda não cachear JWKS por mais de 10 minutos (mesma janela da Edge)
const JWKS_CACHE_TTL_MS = 10 * 60 * 1000;
const JWKS_REFRESH_COOLDOWN_MS = 15 * 1000;
const CLOCK_SKEW_SECONDS = 5;

const jwksCache = new Map<string, JwksCacheEntry>();

export interface AuthMiddlewareOptions {
  supabaseUrl?: string;
  supabasePublishableKey?: string;
  jwksLoader?: (jwksUrl: string) => Promise<JwkKey[]>;
  lookupDbRole?: (userId: string) => Promise<UserRole | null>;
}

function getConfiguredSupabaseUrl(override?: string): string {
  return (
    override ||
    process.env.SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
}

function getConfiguredPublishableKey(override?: string): string {
  return (
    override ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
}

export function isServerAuthConfigured(overrideUrl?: string): boolean {
  return Boolean(getConfiguredSupabaseUrl(overrideUrl));
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const json = Buffer.from(segment, 'base64url').toString('utf8');
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

async function defaultLoadJwks(jwksUrl: string): Promise<JwkKey[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(jwksUrl, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`JWKS HTTP ${res.status}`);
    }
    const body = (await res.json()) as { keys?: JwkKey[] };
    return Array.isArray(body.keys) ? body.keys : [];
  } finally {
    clearTimeout(timer);
  }
}

async function getJwksKeys(
  jwksUrl: string,
  loader: (url: string) => Promise<JwkKey[]>,
  forceRefresh = false
): Promise<JwkKey[]> {
  const now = Date.now();
  const cached = jwksCache.get(jwksUrl);
  if (
    cached &&
    !forceRefresh &&
    now - cached.fetchedAt < JWKS_CACHE_TTL_MS
  ) {
    return cached.keys;
  }
  if (
    cached &&
    forceRefresh &&
    now - cached.fetchedAt < JWKS_REFRESH_COOLDOWN_MS
  ) {
    return cached.keys;
  }

  const keys = await loader(jwksUrl);
  jwksCache.set(jwksUrl, { keys, fetchedAt: now });
  return keys;
}

function verifyAsymmetricSignature(
  alg: string,
  signingInput: Buffer,
  signature: Buffer,
  jwk: JwkKey
): boolean {
  const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });

  switch (alg) {
    case 'ES256':
      return crypto.verify(
        'sha256',
        signingInput,
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        signature
      );
    case 'ES384':
      return crypto.verify(
        'sha384',
        signingInput,
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        signature
      );
    case 'ES512':
      return crypto.verify(
        'sha512',
        signingInput,
        { key: publicKey, dsaEncoding: 'ieee-p1363' },
        signature
      );
    case 'RS256':
      return crypto.verify('sha256', signingInput, publicKey, signature);
    case 'RS384':
      return crypto.verify('sha384', signingInput, publicKey, signature);
    case 'RS512':
      return crypto.verify('sha512', signingInput, publicKey, signature);
    case 'EdDSA':
      return crypto.verify(null, signingInput, publicKey, signature);
    default:
      return false;
  }
}

const ASYMMETRIC_ALGS = new Set([
  'ES256',
  'ES384',
  'ES512',
  'RS256',
  'RS384',
  'RS512',
  'EdDSA',
]);

async function verifyLegacyHs256ViaAuthServer(
  token: string,
  supabaseUrl: string,
  publishableKey: string
): Promise<SupabaseJwtClaims | null> {
  if (!publishableKey) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: publishableKey,
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const user = (await res.json()) as {
      id?: string;
      email?: string;
      phone?: string;
      role?: string;
      is_anonymous?: boolean;
      app_metadata?: Record<string, unknown>;
      user_metadata?: Record<string, unknown>;
    };
    if (!user?.id) return null;
    return {
      sub: user.id,
      iss: `${supabaseUrl}/auth/v1`,
      email: user.email,
      phone: user.phone,
      role: user.role || 'authenticated',
      is_anonymous: user.is_anonymous,
      app_metadata: user.app_metadata,
      user_metadata: user.user_metadata,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function validateClaims(
  claims: SupabaseJwtClaims,
  expectedIssuer: string
): { valid: true } | { valid: false; reason: string } {
  const nowSec = Math.floor(Date.now() / 1000);

  if (!claims.sub || typeof claims.sub !== 'string') {
    return { valid: false, reason: 'Token sem identificador de usuário (sub).' };
  }
  if (claims.iss !== expectedIssuer) {
    return { valid: false, reason: 'Emissor (iss) do token inválido.' };
  }
  if (typeof claims.exp === 'number' && claims.exp + CLOCK_SKEW_SECONDS <= nowSec) {
    return { valid: false, reason: 'Sessão expirada. Faça login novamente.' };
  }
  if (typeof claims.nbf === 'number' && claims.nbf - CLOCK_SKEW_SECONDS > nowSec) {
    return { valid: false, reason: 'Token ainda não é válido (nbf).' };
  }
  if (claims.role !== 'authenticated') {
    return { valid: false, reason: 'Token não pertence a um usuário autenticado.' };
  }
  if (claims.is_anonymous === true) {
    return { valid: false, reason: 'Sessões anônimas não têm acesso a rotas protegidas.' };
  }
  if (claims.aud !== undefined) {
    const audList = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audList.includes('authenticated')) {
      return { valid: false, reason: 'Audiência (aud) do token inválida.' };
    }
  }
  return { valid: true };
}

/**
 * Verifica criptograficamente um Access Token JWT emitido pelo Supabase Auth:
 * - Chaves assimétricas (ES256/RS256/EdDSA): valida assinatura localmente via JWKS oficial do projeto.
 * - Chaves legadas HS256: nunca usa segredo compartilhado local; valida diretamente em `/auth/v1/user`.
 */
export async function verifySupabaseAccessToken(
  token: string,
  options: AuthMiddlewareOptions = {}
): Promise<
  | { ok: true; claims: SupabaseJwtClaims }
  | { ok: false; status: number; error: string }
> {
  const supabaseUrl = getConfiguredSupabaseUrl(options.supabaseUrl);
  if (!supabaseUrl) {
    return {
      ok: false,
      status: 503,
      error: 'Autenticação Supabase não configurada no servidor (VITE_SUPABASE_URL).',
    };
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    return { ok: false, status: 401, error: 'Token Bearer malformado.' };
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string; typ?: string }>(
    headerB64
  );
  const payload = decodeBase64UrlJson<SupabaseJwtClaims>(payloadB64);

  if (!header?.alg || !payload) {
    return { ok: false, status: 401, error: 'Cabeçalho ou payload JWT inválido.' };
  }

  const expectedIssuer = `${supabaseUrl}/auth/v1`;

  if (header.alg === 'HS256') {
    const publishableKey = getConfiguredPublishableKey(
      options.supabasePublishableKey
    );
    const verifiedClaims = await verifyLegacyHs256ViaAuthServer(
      token,
      supabaseUrl,
      publishableKey
    );
    if (!verifiedClaims) {
      return { ok: false, status: 401, error: 'Token de acesso inválido ou expirado.' };
    }
    const check = validateClaims(verifiedClaims, expectedIssuer);
    if (!check.valid) {
      return { ok: false, status: 401, error: check.reason };
    }
    return { ok: true, claims: verifiedClaims };
  }

  if (!ASYMMETRIC_ALGS.has(header.alg)) {
    return { ok: false, status: 401, error: `Algoritmo JWT não suportado: ${header.alg}` };
  }

  const jwksUrl = `${supabaseUrl}/auth/v1/.well-known/jwks.json`;
  const loader = options.jwksLoader ?? defaultLoadJwks;

  let keys: JwkKey[];
  try {
    keys = await getJwksKeys(jwksUrl, loader, false);
  } catch {
    return {
      ok: false,
      status: 503,
      error: 'Não foi possível carregar as chaves públicas (JWKS) do Supabase Auth.',
    };
  }

  const pickKey = (list: JwkKey[]) =>
    list.find(
      (k) =>
        (!header.kid || k.kid === header.kid) &&
        (!k.alg || k.alg === header.alg)
    );

  let matchedKey = pickKey(keys);
  if (!matchedKey) {
    try {
      keys = await getJwksKeys(jwksUrl, loader, true);
      matchedKey = pickKey(keys);
    } catch {
      matchedKey = undefined;
    }
  }

  if (!matchedKey) {
    return { ok: false, status: 401, error: 'Chave de assinatura (kid) desconhecida.' };
  }

  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
  const signature = Buffer.from(sigB64, 'base64url');

  let signatureValid = false;
  try {
    signatureValid = verifyAsymmetricSignature(
      header.alg,
      signingInput,
      signature,
      matchedKey
    );
  } catch {
    signatureValid = false;
  }

  if (!signatureValid) {
    return { ok: false, status: 401, error: 'Assinatura do token JWT inválida.' };
  }

  const check = validateClaims(payload, expectedIssuer);
  if (!check.valid) {
    return { ok: false, status: 401, error: check.reason };
  }

  return { ok: true, claims: payload };
}

/**
 * Resolve a role autoritativa a partir de `app_metadata` (nunca `user_metadata`!)
 * e, como complemento, da coluna `role` no banco PostgreSQL.
 */
async function resolveAuthoritativeRole(
  claims: SupabaseJwtClaims,
  lookupDbRole?: (userId: string) => Promise<UserRole | null>
): Promise<UserRole> {
  const appRole =
    typeof claims.app_metadata?.role === 'string'
      ? claims.app_metadata.role.toUpperCase()
      : '';
  if (appRole === 'PROFISSIONAL') return 'PROFISSIONAL';

  if (lookupDbRole) {
    try {
      const dbRole = await lookupDbRole(claims.sub);
      if (dbRole === 'PROFISSIONAL') return 'PROFISSIONAL';
    } catch {
      // Fallback seguro para ALUNO em caso de falha temporária de banco
    }
  }

  return 'ALUNO';
}

export function createAuthMiddlewares(options: AuthMiddlewareOptions = {}) {
  const requireAuth = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        error: 'Autenticação obrigatória. Envie o header Authorization: Bearer <token>.',
      });
      return;
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      res.status(401).json({ error: 'Token Bearer ausente.' });
      return;
    }

    const verified = await verifySupabaseAccessToken(token, options);
    if (!verified.ok) {
      res.status(verified.status).json({ error: verified.error });
      return;
    }

    const role = await resolveAuthoritativeRole(
      verified.claims,
      options.lookupDbRole
    );

    req.auth = {
      userId: verified.claims.sub,
      email: typeof verified.claims.email === 'string' ? verified.claims.email : '',
      phone: typeof verified.claims.phone === 'string' ? verified.claims.phone : '',
      role,
      sessionId:
        typeof verified.claims.session_id === 'string'
          ? verified.claims.session_id
          : undefined,
      claims: verified.claims,
    };

    next();
  };

  const requireTrainer = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.auth) {
      res.status(401).json({ error: 'Autenticação obrigatória.' });
      return;
    }
    if (req.auth.role !== 'PROFISSIONAL') {
      res.status(403).json({
        error: 'Acesso negado: esta rota é restrita a treinadores (PROFISSIONAL).',
      });
      return;
    }
    next();
  };

  return { requireAuth, requireTrainer };
}

export function clearJwksCacheForTests(): void {
  jwksCache.clear();
}
