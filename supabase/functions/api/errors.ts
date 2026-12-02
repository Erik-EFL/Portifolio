import { InputValidationError, RequestTooLargeError } from "./validation.ts";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface ErrorWire {
  error: { code: string; message: string; details: null; requestId: string };
}

export const wireError = (
  code: string,
  message: string,
  requestId: string,
): ErrorWire => ({ error: { code, message, details: null, requestId } });

/**
 * Cabeçalhos comuns a TODA resposta — sucesso ou erro. A API antiga os aplicava
 * no início do request handler; aqui quem constrói a resposta os aplica.
 */
export const COMMON_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
};

export function makeJsonResponse(
  status: number,
  body: unknown,
  corsHeaders?: Headers,
): Response {
  const headers = new Headers(corsHeaders);
  for (const [key, value] of Object.entries(COMMON_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value);
  }
  if (body === null) return new Response(null, { status, headers });
  headers.set("Content-Type", "application/json");
  return new Response(JSON.stringify(body), { status, headers });
}

/**
 * Mesma forma de resposta da API antiga (`{ error: { code, message, ... } }`):
 * o front desembrulha `error.message`/`error.code` para mostrar o motivo.
 * Os cabeçalhos CORS vêm de fora porque a resposta pode nascer de um erro de
 * pré-voo e o navegador só lê o corpo quando a origem está liberada.
 */
export function sendError(
  requestId: string,
  error: unknown,
  corsHeaders?: Headers,
): Response {
  const send = (status: number, body: ErrorWire): Response =>
    makeJsonResponse(status, body, corsHeaders);

  if (error instanceof RequestTooLargeError) {
    return send(413, wireError("PAYLOAD_TOO_LARGE", error.message, requestId));
  }
  if (error instanceof InputValidationError) {
    return send(400, wireError("INVALID_REQUEST", error.message, requestId));
  }
  if (error instanceof ApiError) {
    if (error.status >= 500) {
      // Falha de configuração não chega ao navegador com corpo legível quando o
      // CORS bloqueia, então sempre vai para o log do servidor também.
      console.error("API configuration failure", {
        requestId,
        code: error.code,
        message: error.message,
      });
    }
    return send(error.status, wireError(error.code, error.message, requestId));
  }

  console.error("Unhandled API failure", {
    requestId,
    errorName: error instanceof Error ? error.name : "UnknownError",
    detail: error instanceof Error ? error.message : String(error ?? ""),
  });
  return send(
    500,
    wireError("INTERNAL_ERROR", "Request could not be completed.", requestId),
  );
}
