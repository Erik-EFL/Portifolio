import assert from "node:assert/strict";
import { SignJWT, exportJWK, generateKeyPair } from "jose";
import { getBearerToken, requireAdministrator, verifyAccessJwt } from "./admin-auth.ts";
import type { EnvSource } from "./env.ts";

const envSource = (values: Record<string, string | undefined>): EnvSource => ({
  get: (name: string) => values[name],
});

const ADMIN_ENV = envSource({
  SUPABASE_JWT_SECRET: "segredo-do-jwt",
  SUPABASE_URL: "https://projeto.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "svc-key",
  ADMIN_EMAILS: "Admin@Exemplo.com",
});

let fetchCalls: string[] = [];
const restoreFetch = (): void => {
  globalThis.fetch = originalFetch!;
};
const originalFetch = globalThis.fetch;
const useFakeFetch = (responses: Array<{ status: number; body?: unknown }>): void => {
  fetchCalls = [];
  let index = 0;
  globalThis.fetch = (async (input: string | URL | Request) => {
    fetchCalls.push(String(input));
    const next = responses[index++];
    if (!next) throw new Error("fetch chamado mais vezes que o esperado");
    return new Response(next.body === undefined ? null : JSON.stringify(next.body), {
      status: next.status,
      headers: { "content-type": "application/json" },
    });
  }) as typeof fetch;
};

const signToken = async (
  claims: Record<string, unknown>,
  secret = "segredo-do-jwt",
  sub = "user-1",
): Promise<string> =>
  new SignJWT(claims)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sub)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(secret));

const requestWithToken = (token: string): Request =>
  new Request("https://function.invalid/api/session", {
    headers: { Authorization: `Bearer ${token}` },
  });

Deno.test("getBearerToken: exigência de Bearer", () => {
  assert.equal(getBearerToken(requestWithToken("jwt-1")), "jwt-1");
  assert.throws(
    () => getBearerToken(new Request("https://x")),
    (error: unknown) => (error as { status?: number }).status === 401,
  );
});

Deno.test("requireAdministrator: 401 sem Authorization header", async () => {
  await assert.rejects(
    () => requireAdministrator(new Request("https://x"), ADMIN_ENV),
    (error: unknown) =>
      (error as { code?: string }).code === "AUTHENTICATION_REQUIRED" &&
      (error as { status?: number }).status === 401,
  );
});

Deno.test("requireAdministrator: 401 token assinado com segredo errado", async () => {
  const token = await signToken({ role: "authenticated", email: "admin@exemplo.com" }, "outro-segredo");
  await assert.rejects(
    () => requireAdministrator(requestWithToken(token), ADMIN_ENV),
    (error: unknown) => (error as { code?: string }).code === "INVALID_AUTHENTICATION",
  );
});

Deno.test("requireAdministrator: 401 chave de serviço não é conta", async () => {
  const token = await signToken({ role: "service_role" }, "segredo-do-jwt", "svc");
  await assert.rejects(
    () => requireAdministrator(requestWithToken(token), ADMIN_ENV),
    (error: unknown) => (error as { code?: string }).code === "INVALID_AUTHENTICATION",
  );
});

Deno.test("requireAdministrator: 401 usuário apagado do auth", async () => {
  useFakeFetch([{ status: 404 }]);
  try {
    const token = await signToken({ role: "authenticated", email: "admin@exemplo.com" });
    await assert.rejects(
      () => requireAdministrator(requestWithToken(token), ADMIN_ENV),
      (error: unknown) => (error as { code?: string }).code === "INVALID_AUTHENTICATION",
    );
    assert.match(fetchCalls[0], /\/auth\/v1\/admin\/users\/user-1$/);
  } finally {
    restoreFetch();
  }
});

Deno.test("requireAdministrator: 403 email fora da allowlist", async () => {
  useFakeFetch([
    { status: 200, body: { email: "outro@exemplo.com", confirmed_at: "2026-01-01T00:00:00Z" } },
  ]);
  try {
    const token = await signToken({ role: "authenticated", email: "outro@exemplo.com" });
    await assert.rejects(
      () => requireAdministrator(requestWithToken(token), ADMIN_ENV),
      (error: unknown) => (error as { code?: string }).code === "ADMIN_ACCESS_REQUIRED",
    );
  } finally {
    restoreFetch();
  }
});

Deno.test("requireAdministrator: 403 email não confirmado", async () => {
  useFakeFetch([{ status: 200, body: { email: "admin@exemplo.com", confirmed_at: null } }]);
  try {
    const token = await signToken({ role: "authenticated", email: "admin@exemplo.com" });
    await assert.rejects(
      () => requireAdministrator(requestWithToken(token), ADMIN_ENV),
      (error: unknown) => (error as { code?: string }).code === "ADMIN_ACCESS_REQUIRED",
    );
  } finally {
    restoreFetch();
  }
});

Deno.test("requireAdministrator: happy path confere usuário no auth admin e devolve email", async () => {
  useFakeFetch([
    {
      status: 200,
      body: {
        email: "admin@exemplo.com",
        email_confirmed_at: "2026-01-01T00:00:00Z",
        confirmed_at: "2026-01-01T00:00:00Z",
      },
    },
  ]);
  try {
    const token = await signToken({ role: "authenticated", email: "admin@exemplo.com" });
    const email = await requireAdministrator(requestWithToken(token), ADMIN_ENV);
    assert.equal(email, "admin@exemplo.com");
    assert.match(fetchCalls[0], /^https:\/\/projeto\.supabase\.co\/auth\/v1\/admin\/users\//);
  } finally {
    restoreFetch();
  }
});

Deno.test("adminEmailSet: allowlist vazia ou malformada é 503", async () => {
  for (const emails of ["", "sem-arroba"]) {
    const env = envSource({
      SUPABASE_JWT_SECRET: "segredo-do-jwt",
      SUPABASE_URL: "https://projeto.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "svc-key",
      ADMIN_EMAILS: emails,
    });
    const token = await signToken({ role: "authenticated", email: "x@y.z" });
    await assert.rejects(
      () => requireAdministrator(requestWithToken(token), env),
      (error: unknown) =>
        (error as { code?: string }).code === "AUTHORIZATION_NOT_CONFIGURED" &&
        (error as { status?: number }).status === 503,
    );
  }
});

Deno.test("verifyAccessJwt: sem segredo e sem projeto é 401 (não crash)", async () => {
  const env = envSource({});
  await assert.rejects(
    () => verifyAccessJwt("qualquer-jwt", env),
    (error: unknown) => (error as { code?: string }).code === "INVALID_AUTHENTICATION",
  );
});

/**
 * Projetos novos do Supabase assinam os JWT com chave assimétrica (sem
 * `SUPABASE_JWT_SECRET`): a verificação cai no JWKS do próprio GoTrue.
 */
Deno.test("verifyAccessJwt: caminho JWKS (assinatura ES256)", async () => {
  const { publicKey, privateKey } = await generateKeyPair("ES256", { extractable: true });
  const jwk = await exportJWK(publicKey);
  const jwksBody = { keys: [{ ...jwk, kid: "key-1", alg: "ES256", use: "sig" }] };

  // jose usa o fetch GLOBAL para buscar o JWKS: substui e restaura.
  useFakeFetch([{ status: 200, body: jwksBody }]);
  try {
    const token = await new SignJWT({ role: "authenticated" })
      .setProtectedHeader({ alg: "ES256", kid: "key-1" })
      .setSubject("user-asym")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(privateKey);

    const payload = await verifyAccessJwt(
      token,
      envSource({ SUPABASE_URL: "https://projeto.supabase.co" }),
    );
    assert.equal(payload.sub, "user-asym");
    assert.match(fetchCalls[0], /\/auth\/v1\/\.well-known\/jwks\.json$/);
  } finally {
    restoreFetch();
  }
});
