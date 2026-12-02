import { jwtVerify, createRemoteJWKSet, type JWTPayload } from "jose";
import { readEnvValue, type EnvSource, runtimeEnv } from "./env.ts";
import { ApiError } from "./errors.ts";

/**
 * Mesma política da API de Firebase: só um token assinado pelo projeto, de uma
 * conta com email confirmado e na lista `ADMIN_EMAILS`. A diferença é que o
 * token agora é o JWT (HS256) do GoTrue/Supabase ou um assinado por chave
 * assimétrica (JWKS), e a confirmação do email é lida do usuário no auth
 * admin API — não confia em claim alguma que o cliente possa forjar.
 */

interface AdminUserRecord {
  email: string;
  confirmed: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function adminEmailSet(env: EnvSource = runtimeEnv): Set<string> {
  const raw = readEnvValue("ADMIN_EMAILS", env);
  const emails = raw
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  if (emails.length === 0 || emails.some((email) => !email.includes("@"))) {
    throw new ApiError(
      503,
      "AUTHORIZATION_NOT_CONFIGURED",
      "Administrator access is not configured.",
    );
  }
  return new Set(emails);
}

export function getBearerToken(request: Request): string {
  const authorization = request.headers.get("authorization");
  const match = authorization?.match(/^Bearer ([^\s]+)$/);
  if (!match) {
    throw new ApiError(401, "AUTHENTICATION_REQUIRED", "A valid access token is required.");
  }
  return match[1];
}

let cachedJwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let cachedJwksOrigin: string;

function jwksResolver(projectUrl: string) {
  const origin = new URL(projectUrl).origin;
  if (!cachedJwks || cachedJwksOrigin !== origin) {
    cachedJwks = createRemoteJWKSet(new URL(`${origin}/auth/v1/.well-known/jwks.json`));
    cachedJwksOrigin = origin;
  }
  return cachedJwks;
}

/**
 * Verifica a assinatura do JWT do projeto. Projetos legados assinam com o
 * segredo compartilhado (`SUPABASE_JWT_SECRET`, HS256); projetos novos assinam
 * com chave assimétrica e o segredo não existe — aí verifica pelo endpoint
 * JWKS do próprio GoTrue.
 */
export async function verifyAccessJwt(
  token: string,
  env: EnvSource = runtimeEnv,
): Promise<JWTPayload> {
  const secret = readEnvValue("SUPABASE_JWT_SECRET", env);
  const projectUrl = readEnvValue("SUPABASE_URL", env);

  try {
    if (secret) {
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
        algorithms: ["HS256"],
      });
      return payload;
    }
    if (projectUrl) {
      const { payload } = await jwtVerify(token, jwksResolver(projectUrl));
      return payload;
    }
    throw new Error("Neither SUPABASE_JWT_SECRET nor SUPABASE_URL is configured.");
  } catch {
    throw new ApiError(401, "INVALID_AUTHENTICATION", "Access token is invalid or expired.");
  }
}

async function lookupAdminUser(
  userId: string,
  env: EnvSource = runtimeEnv,
  fetchImpl: FetchLike = fetch,
): Promise<AdminUserRecord | null> {
  const projectUrl = readEnvValue("SUPABASE_URL", env);
  const serviceKey =
    readEnvValue("SUPABASE_SERVICE_ROLE_KEY", env) || readEnvValue("SUPABASE_SECRET_KEY", env);
  if (!projectUrl || !serviceKey) {
    throw new ApiError(
      503,
      "AUTHORIZATION_NOT_CONFIGURED",
      "Supabase credentials are not configured.",
    );
  }

  let response: Response;
  try {
    response = await fetchImpl(`${projectUrl}/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
      method: "GET",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    throw new ApiError(502, "AUTH_PROVIDER_UNAVAILABLE", "Authentication provider is unavailable.");
  }

  if (!response.ok) return null; // usuário apagado ou token órfão: 401 lá em cima
  const user: unknown = await response.json();
  if (!isRecord(user) || typeof user.email !== "string" || !user.email) return null;

  return {
    email: user.email,
    confirmed: Boolean(user.email_confirmed_at ?? user.confirmed_at),
  };
}

type FetchLike = typeof fetch;

/**
 * Concede acesso administrativo quando (1) o token é do projeto, (2) a conta
 * existe e tem email confirmado e (3) o email está na lista `ADMIN_EMAILS`.
 * Devolve o email normalizado — é o que `/api/session` devolve.
 */
export async function requireAdministrator(
  request: Request,
  env: EnvSource = runtimeEnv,
  fetchImpl: FetchLike = fetch,
): Promise<string> {
  const token = getBearerToken(request);
  const payload = await verifyAccessJwt(token, env);

  // `service_role`/`anon` são chaves do servidor, não de conta: rejeita aqui.
  if (payload.role !== "authenticated" || typeof payload.sub !== "string" || !payload.sub) {
    throw new ApiError(401, "INVALID_AUTHENTICATION", "Access token is invalid or expired.");
  }

  // Configuração ausente é 503 IMEDIATO (antes de qualquer rede), como na API
  // anterior — o log mostra o problema no primeiro request, não no primeiro
  // login de um usuário permitido.
  const allowlist = adminEmailSet(env);

  const user = await lookupAdminUser(payload.sub, env, fetchImpl);
  if (!user) {
    throw new ApiError(401, "INVALID_AUTHENTICATION", "Access token is invalid or expired.");
  }

  const email = user.email.toLowerCase();
  if (!user.confirmed || !allowlist.has(email)) {
    throw new ApiError(403, "ADMIN_ACCESS_REQUIRED", "Confirmed administrator access is required.");
  }
  return email;
}
