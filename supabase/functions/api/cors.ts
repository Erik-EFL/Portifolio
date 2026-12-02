import { ApiError } from "./errors.ts";
import { readEnvValue, type EnvSource, runtimeEnv } from "./env.ts";

const ALLOWED_METHODS = "GET, POST, PUT, DELETE, OPTIONS";
const ALLOWED_HEADERS = "Authorization, Content-Type";

export interface CorsOutcome {
  ok: true;
  /** Só cabeçalhos CORS; os comuns entram em quem responde. */
  headers: Headers;
}

export interface CorsOutcomeRejected {
  ok: false;
  error: ApiError;
}

/**
 * Mesma política da API anterior: lista de origens exatas (scheme, host e
 * porta) em `CORS_ALLOWED_ORIGINS`, sem curinga; http só liberado para
 * localhost. Sem configuração (ou com curinga) o serviço responde error 503 —
 * é o aviso mais barato de deploy esquecido.
 */
export function allowedOrigins(env: EnvSource = runtimeEnv): Set<string> {
  const configured = readEnvValue("CORS_ALLOWED_ORIGINS", env);
  const configuredOrigins = configured
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (configuredOrigins.length === 0 || configuredOrigins.includes("*")) {
    throw new ApiError(503, "CORS_NOT_CONFIGURED", "Allowed request origins are not configured.");
  }

  const origins = new Set<string>();
  for (const configuredOrigin of configuredOrigins) {
    let parsedOrigin: URL;
    try {
      parsedOrigin = new URL(configuredOrigin);
    } catch {
      throw new ApiError(503, "CORS_NOT_CONFIGURED", "Allowed request origins are invalid.");
    }
    if (
      !["https:", "http:"].includes(parsedOrigin.protocol) ||
      (parsedOrigin.protocol === "http:" &&
        !["localhost", "127.0.0.1", "[::1]"].includes(parsedOrigin.hostname)) ||
      parsedOrigin.username ||
      parsedOrigin.password ||
      parsedOrigin.pathname !== "/" ||
      parsedOrigin.search ||
      parsedOrigin.hash
    ) {
      throw new ApiError(503, "CORS_NOT_CONFIGURED", "Allowed request origins are invalid.");
    }
    origins.add(parsedOrigin.origin);
  }
  return origins;
}

export function resolveCors(
  origin: string | null,
  env: EnvSource = runtimeEnv,
): CorsOutcome | CorsOutcomeRejected {
  const headers = new Headers({ Vary: "Origin" });
  if (!origin) return { ok: true, headers };

  let allowed: Set<string>;
  try {
    allowed = allowedOrigins(env);
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof ApiError
          ? error
          : new ApiError(503, "CORS_NOT_CONFIGURED", "Allowed request origins are invalid."),
    };
  }

  if (!allowed.has(origin)) {
    return {
      ok: false,
      error: new ApiError(403, "ORIGIN_NOT_ALLOWED", "Request origin is not allowed."),
    };
  }

  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", ALLOWED_METHODS);
  headers.set("Access-Control-Allow-Headers", ALLOWED_HEADERS);
  headers.set("Access-Control-Max-Age", "600");
  return { ok: true, headers };
}
