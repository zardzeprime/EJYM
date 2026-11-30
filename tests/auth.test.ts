import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { createApp } from '../server.ts';
import {
  clearJwksCacheForTests,
  verifySupabaseAccessToken,
} from '../src/middleware/auth.ts';
import { normalizeAppPath, sanitizeRedirectPath } from '../src/lib/router.tsx';
import {
  compareSemver,
  isRemoteBuildNewer,
} from '../src/lib/updateChecker.ts';
import {
  SUPABASE_APK_PUBLIC_URL,
  SUPABASE_VERSION_JSON_URL,
} from '../src/config/version.ts';

const TEST_SUPABASE_URL = 'https://egym-test-project.supabase.co';
const TEST_KID = 'test-es256-kid-01';

// Gera um par de chaves EC P-256 (ES256) idêntico ao JWKS do projeto Supabase
const { privateKey, publicKey } = crypto.generateKeyPairSync('ec', {
  namedCurve: 'P-256',
});
const publicJwk = {
  ...publicKey.export({ format: 'jwk' }),
  kid: TEST_KID,
  alg: 'ES256',
  use: 'sig',
};

const { privateKey: roguePrivateKey } = crypto.generateKeyPairSync('ec', {
  namedCurve: 'P-256',
});

function signEs256Jwt(
  payload: Record<string, unknown>,
  options?: {
    headerOverride?: Record<string, unknown>;
    key?: crypto.KeyObject;
  }
): string {
  const header = {
    alg: 'ES256',
    typ: 'JWT',
    kid: TEST_KID,
    ...options?.headerOverride,
  };
  const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
  const signature = crypto.sign(
    'sha256',
    signingInput,
    { key: options?.key ?? privateKey, dsaEncoding: 'ieee-p1363' }
  );
  return `${headerB64}.${payloadB64}.${signature.toString('base64url')}`;
}

function nowSec(): number {
  return Math.floor(Date.now() / 1000);
}

async function runTests() {
  let passed = 0;
  const check = async (name: string, fn: () => Promise<void> | void) => {
    await fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  };

  console.log('\n[EJYM Auth & Protected Routes Verification Suite]\n');

  // 1. Testes de sanitização de redirecionamento e roteador
  await check('sanitizeRedirectPath bloqueia open redirects e rotas de login', () => {
    assert.equal(sanitizeRedirectPath('https://evil.com/phish'), '/');
    assert.equal(sanitizeRedirectPath('//evil.com'), '/');
    assert.equal(sanitizeRedirectPath('/login'), '/');
    assert.equal(sanitizeRedirectPath('/signup'), '/');
    assert.equal(sanitizeRedirectPath('/auth-callback'), '/');
    assert.equal(sanitizeRedirectPath('/training'), '/training');
    assert.equal(sanitizeRedirectPath('/evolution'), '/evolution');
    assert.equal(sanitizeRedirectPath('/trainer'), '/trainer');
    assert.equal(normalizeAppPath('/home'), '/');
    assert.equal(normalizeAppPath('/unknown-path'), '/');
    assert.equal(compareSemver('v1.0.2', '1.0.1'), 1);
    assert.equal(compareSemver('v1.0.1', '1.0.1'), 0);
    assert.equal(compareSemver('v1.0.0', '1.0.1'), -1);
    assert.equal(compareSemver('v2.0.0', '1.9.9'), 1);
    assert.equal(isRemoteBuildNewer(12, 11), true);
    assert.equal(isRemoteBuildNewer(12, 12), false);
    assert.equal(isRemoteBuildNewer(12, 0), true);
    assert.equal(isRemoteBuildNewer(0, 0), false);
    assert.ok(
      SUPABASE_VERSION_JSON_URL.endsWith('/storage/v1/object/public/app-releases/version.json')
    );
    assert.ok(
      SUPABASE_APK_PUBLIC_URL.endsWith('/storage/v1/object/public/app-releases/EJYM.apk')
    );
  });

  // 2. Testes diretos de verificação criptográfica JWT ES256
  const testAuthOptions = {
    supabaseUrl: TEST_SUPABASE_URL,
    jwksLoader: async () => [publicJwk],
    lookupDbRole: async () => null,
  };

  await check('verifySupabaseAccessToken aceita JWT ES256 válido', async () => {
    clearJwksCacheForTests();
    const token = signEs256Jwt({
      sub: '11111111-1111-4111-8111-111111111111',
      iss: `${TEST_SUPABASE_URL}/auth/v1`,
      aud: 'authenticated',
      role: 'authenticated',
      email: 'alice@egym.test',
      exp: nowSec() + 3600,
    });
    const res = await verifySupabaseAccessToken(token, testAuthOptions);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.claims.sub, '11111111-1111-4111-8111-111111111111');
    }
  });

  await check('verifySupabaseAccessToken rejeita assinatura forjada, expirado, iss errado, alg=none e anônimo', async () => {
    // Assinatura de outra chave
    const forged = signEs256Jwt(
      {
        sub: '11111111-1111-4111-8111-111111111111',
        iss: `${TEST_SUPABASE_URL}/auth/v1`,
        aud: 'authenticated',
        role: 'authenticated',
        exp: nowSec() + 3600,
      },
      { key: roguePrivateKey }
    );
    assert.equal((await verifySupabaseAccessToken(forged, testAuthOptions)).ok, false);

    // Expirado
    const expired = signEs256Jwt({
      sub: '11111111-1111-4111-8111-111111111111',
      iss: `${TEST_SUPABASE_URL}/auth/v1`,
      aud: 'authenticated',
      role: 'authenticated',
      exp: nowSec() - 60,
    });
    assert.equal((await verifySupabaseAccessToken(expired, testAuthOptions)).ok, false);

    // Emissor incorreto
    const wrongIss = signEs256Jwt({
      sub: '11111111-1111-4111-8111-111111111111',
      iss: 'https://other-project.supabase.co/auth/v1',
      aud: 'authenticated',
      role: 'authenticated',
      exp: nowSec() + 3600,
    });
    assert.equal((await verifySupabaseAccessToken(wrongIss, testAuthOptions)).ok, false);

    // alg: none
    const noneAlg = signEs256Jwt(
      {
        sub: '11111111-1111-4111-8111-111111111111',
        iss: `${TEST_SUPABASE_URL}/auth/v1`,
        aud: 'authenticated',
        role: 'authenticated',
        exp: nowSec() + 3600,
      },
      { headerOverride: { alg: 'none' } }
    );
    assert.equal((await verifySupabaseAccessToken(noneAlg, testAuthOptions)).ok, false);

    // Usuário anônimo (is_anonymous: true)
    const anonymous = signEs256Jwt({
      sub: '11111111-1111-4111-8111-111111111111',
      iss: `${TEST_SUPABASE_URL}/auth/v1`,
      aud: 'authenticated',
      role: 'authenticated',
      is_anonymous: true,
      exp: nowSec() + 3600,
    });
    assert.equal((await verifySupabaseAccessToken(anonymous, testAuthOptions)).ok, false);

    // Role anon
    const anonRole = signEs256Jwt({
      sub: '11111111-1111-4111-8111-111111111111',
      iss: `${TEST_SUPABASE_URL}/auth/v1`,
      aud: 'authenticated',
      role: 'anon',
      exp: nowSec() + 3600,
    });
    assert.equal((await verifySupabaseAccessToken(anonRole, testAuthOptions)).ok, false);
  });

  // 3. Testes HTTP de integração nas rotas protegidas do Express
  const app = createApp({ authOptions: testAuthOptions });
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', () => resolve());
    server.once('error', reject);
  });
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const aliceId = '11111111-1111-4111-8111-111111111111';
  const bobId = '22222222-2222-4222-8222-222222222222';
  const trainerId = '33333333-3333-4333-8333-333333333333';

  // Alice tenta forjar role PROFISSIONAL via user_metadata (deve ser ignorado!)
  const aliceToken = signEs256Jwt({
    sub: aliceId,
    iss: `${TEST_SUPABASE_URL}/auth/v1`,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'alice@egym.test',
    app_metadata: { provider: 'email' },
    user_metadata: { role: 'PROFISSIONAL', full_name: 'Alice' },
    exp: nowSec() + 3600,
  });

  const trainerToken = signEs256Jwt({
    sub: trainerId,
    iss: `${TEST_SUPABASE_URL}/auth/v1`,
    aud: 'authenticated',
    role: 'authenticated',
    email: 'esdras@egym.test',
    app_metadata: { provider: 'email', role: 'PROFISSIONAL' },
    exp: nowSec() + 3600,
  });

  try {
    await check('Rotas públicas (/api/health, /api/biblioteca, /api/curiosidades) respondem 200 sem token', async () => {
      for (const route of ['/api/health', '/api/biblioteca', '/api/curiosidades']) {
        const res = await fetch(`${baseUrl}${route}`);
        assert.equal(res.status, 200, `${route} deve responder 200`);
      }
      const health = (await (await fetch(`${baseUrl}/api/health`)).json()) as {
        auth?: string;
      };
      assert.equal(health.auth, 'supabase-jwks');
    });

    await check('Todas as rotas protegidas bloqueiam requisições sem Bearer token (401)', async () => {
      const protectedEndpoints: Array<[string, string]> = [
        ['GET', '/api/alunos'],
        ['GET', '/api/alunos/me'],
        ['GET', `/api/alunos/${aliceId}`],
        ['POST', '/api/alunos'],
        ['GET', '/api/fichas'],
        ['POST', '/api/fichas'],
        ['GET', '/api/historico'],
        ['POST', '/api/historico'],
        ['GET', '/api/peso'],
        ['POST', '/api/peso'],
        ['GET', '/api/bioimpedancia'],
        ['POST', '/api/bioimpedancia'],
        ['GET', '/api/fotos-evolucao'],
        ['POST', '/api/fotos-evolucao'],
        ['DELETE', '/api/fotos-evolucao/1'],
        ['GET', '/api/solicitacoes'],
        ['POST', '/api/solicitacoes'],
        ['GET', '/api/notificacoes'],
        ['POST', '/api/notificacoes/1/read'],
        ['GET', '/api/leads'],
        ['POST', '/api/leads'],
        ['GET', '/api/roteiros'],
        ['POST', '/api/roteiros'],
        ['POST', '/api/biblioteca'],
        ['POST', '/api/curiosidades/generate'],
        ['POST', '/api/curiosidades'],
      ];

      for (const [method, route] of protectedEndpoints) {
        const res = await fetch(`${baseUrl}${route}`, {
          method,
          headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
          body: method === 'POST' ? JSON.stringify({}) : undefined,
        });
        assert.equal(res.status, 401, `${method} ${route} deveria retornar 401`);
      }
    });

    await check('ALUNO autenticado acessa /api/alunos/me e ignora user_metadata.role=PROFISSIONAL', async () => {
      const meRes = await fetch(`${baseUrl}/api/alunos/me`, {
        headers: { Authorization: `Bearer ${aliceToken}` },
      });
      assert.equal(meRes.status, 200);
      const meBody = (await meRes.json()) as { userId: string; role: string };
      assert.equal(meBody.userId, aliceId);
      assert.equal(meBody.role, 'ALUNO');
    });

    await check('ALUNO não pode consultar perfil de outro usuário (403 IDOR/BOLA)', async () => {
      const otherRes = await fetch(`${baseUrl}/api/alunos/${bobId}`, {
        headers: { Authorization: `Bearer ${aliceToken}` },
      });
      assert.equal(otherRes.status, 403);

      const ownRes = await fetch(`${baseUrl}/api/alunos/${aliceId}`, {
        headers: { Authorization: `Bearer ${aliceToken}` },
      });
      assert.equal(ownRes.status, 200);
    });

    await check('ALUNO é bloqueado (403) em todas as rotas exclusivas do Treinador', async () => {
      const trainerOnly: Array<[string, string, Record<string, unknown>?]> = [
        ['GET', '/api/alunos'],
        ['GET', '/api/notificacoes'],
        ['POST', '/api/notificacoes/1/read'],
        ['GET', '/api/leads'],
        ['POST', '/api/biblioteca', { nomePt: 'Teste Não Autorizado', grupoMuscular: 'Peito' }],
        ['POST', '/api/curiosidades/generate'],
        [
          'POST',
          '/api/curiosidades',
          { titulo: 'Teste', conteudoCompleto: 'Conteúdo não autorizado' },
        ],
      ];

      for (const [method, route, body] of trainerOnly) {
        const res = await fetch(`${baseUrl}${route}`, {
          method,
          headers: {
            Authorization: `Bearer ${aliceToken}`,
            ...(body ? { 'Content-Type': 'application/json' } : {}),
          },
          body: body ? JSON.stringify(body) : undefined,
        });
        assert.equal(res.status, 403, `ALUNO em ${method} ${route} deveria receber 403`);
      }
    });

    await check('PROFISSIONAL autenticado (via app_metadata.role) acessa rotas de treinador', async () => {
      const meRes = await fetch(`${baseUrl}/api/alunos/me`, {
        headers: { Authorization: `Bearer ${trainerToken}` },
      });
      assert.equal(meRes.status, 200);
      const meBody = (await meRes.json()) as { role: string };
      assert.equal(meBody.role, 'PROFISSIONAL');

      const notifsRes = await fetch(`${baseUrl}/api/notificacoes`, {
        headers: { Authorization: `Bearer ${trainerToken}` },
      });
      assert.equal(notifsRes.status, 200);

      const leadsRes = await fetch(`${baseUrl}/api/leads`, {
        headers: { Authorization: `Bearer ${trainerToken}` },
      });
      assert.equal(leadsRes.status, 200);

      const studentsRes = await fetch(`${baseUrl}/api/alunos`, {
        headers: { Authorization: `Bearer ${trainerToken}` },
      });
      assert.equal(studentsRes.status, 200);

      const studentProfileRes = await fetch(`${baseUrl}/api/alunos/${bobId}`, {
        headers: { Authorization: `Bearer ${trainerToken}` },
      });
      assert.equal(studentProfileRes.status, 200);

      const pubRes = await fetch(`${baseUrl}/api/curiosidades`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${trainerToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          titulo: 'Dica Teste Verificada',
          categoria: 'Hipertrofia',
          conteudoCompleto: 'Conteúdo técnico publicado pelo treinador autenticado.',
        }),
      });
      assert.equal(pubRes.status, 201);

      const newExRes = await fetch(`${baseUrl}/api/biblioteca`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${trainerToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nomePt: 'Mobilidade Torácica Guiada',
          grupoMuscular: 'Mobilidade',
          musculoPrimario: 'Coluna Torácica',
          equipamento: 'Peso Corporal',
          explicacaoPratica: 'Execute rotações controladas mantendo a pelve estável.',
          biomecanicaTecnica: 'Aumento de amplitude de rotação torácica sem compensação lombar.',
        }),
      });
      assert.equal(newExRes.status, 201);
    });

    await check('Endpoints legados inseguros (/api/auth/login, /api/auth/register) foram removidos (404)', async () => {
      const reg = await fetch(`${baseUrl}/api/auth/register`, { method: 'POST' });
      const log = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST' });
      assert.equal(reg.status, 404);
      assert.equal(log.status, 404);
    });

    await check('Biblioteca pública entrega 120+ exercícios válidos e JSON malformado retorna 400', async () => {
      const bibRes = await fetch(`${baseUrl}/api/biblioteca`);
      assert.equal(bibRes.status, 200);
      const bibBody = (await bibRes.json()) as {
        exercises: Array<{
          id: string;
          gifUrl: string;
          explicacaoPratica: string;
          biomecanicaTecnica: string;
        }>;
      };
      assert.ok(bibBody.exercises.length >= 120, 'Biblioteca precisa ter 120+ exercícios');
      for (const ex of bibBody.exercises) {
        assert.ok(ex.gifUrl.startsWith('https://'), `GIF inválido em ${ex.id}`);
        assert.ok(ex.explicacaoPratica.length > 10, `Explicação vazia em ${ex.id}`);
        assert.ok(ex.biomecanicaTecnica.length > 10, `Biomecânica vazia em ${ex.id}`);
      }

      const badJsonRes = await fetch(`${baseUrl}/api/peso`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${aliceToken}`,
          'Content-Type': 'application/json',
        },
        body: '{invalid-json',
      });
      assert.equal(badJsonRes.status, 400);
    });

    await check('Endpoints V6 de /api/fotos-evolucao validam auth, payload e ID corretamente', async () => {
      const listRes = await fetch(`${baseUrl}/api/fotos-evolucao`, {
        headers: { Authorization: `Bearer ${aliceToken}` },
      });
      assert.equal(listRes.status, 200);
      const listBody = (await listRes.json()) as { fotos?: unknown[] };
      assert.ok(Array.isArray(listBody.fotos));

      const invalidPhotoRes = await fetch(`${baseUrl}/api/fotos-evolucao`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${aliceToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fotoUrl: 'javascript:alert(1)',
          pesoKg: 78,
          angulo: 'Frente',
        }),
      });
      assert.equal(invalidPhotoRes.status, 400);

      const invalidIdRes = await fetch(`${baseUrl}/api/fotos-evolucao/not-a-number`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${aliceToken}` },
      });
      assert.equal(invalidIdRes.status, 400);
    });

    await check('JWKS real do projeto Supabase responde e rejeita token forjado', async () => {
      clearJwksCacheForTests();
      const liveUrl = 'https://tgmuzjcgrjduhcvujcoh.supabase.co';
      const forgedLive = signEs256Jwt({
        sub: aliceId,
        iss: `${liveUrl}/auth/v1`,
        aud: 'authenticated',
        role: 'authenticated',
        exp: nowSec() + 3600,
      });
      const res = await verifySupabaseAccessToken(forgedLive, {
        supabaseUrl: liveUrl,
      });
      assert.equal(res.ok, false);
      if (!res.ok) {
        assert.equal(res.status, 401);
      }
    });
  } finally {
    server.close();
  }

  console.log(`\n✅ Todos os ${passed} testes de Auth, JWT ES256 e Rotas Protegidas passaram!\n`);
}

runTests().catch((err) => {
  console.error('❌ Falha nos testes:', err);
  process.exit(1);
});
