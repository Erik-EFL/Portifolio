import assert from "node:assert/strict";
import { allowedOrigins, resolveCors } from "./cors.ts";
import { ApiError } from "./errors.ts";

const envSource = (values: Record<string, string | undefined>) => ({
  get: (name: string) => values[name],
});

Deno.test("allowedOrigins: lista vazia, curinga ou origem inválida é 503", () => {
  for (const value of ["", "*", "  ,  ", "ftp://localhost:5173", "http://localhost/a?b", "no-url"]) {
    assert.throws(
      () => allowedOrigins(envSource({ CORS_ALLOWED_ORIGINS: value })),
      (error: unknown) =>
        error instanceof ApiError && error.code === "CORS_NOT_CONFIGURED" && error.status === 503,
    );
  }
});

Deno.test("allowedOrigins: aceita https e http localhost, normaliza origem", () => {
  const origins = allowedOrigins(
    envSource({ CORS_ALLOWED_ORIGINS: "http://localhost:5173, https://erik.com.br/," }),
  );
  assert.deepEqual([...origins], ["http://localhost:5173", "https://erik.com.br"]);
});

Deno.test("resolveCors: sem Origin (curl) passa sem ACAO", () => {
  const outcome = resolveCors(null, envSource({ CORS_ALLOWED_ORIGINS: "http://localhost:5173" }));
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    assert.equal(outcome.headers.get("Access-Control-Allow-Origin"), null);
    assert.equal(outcome.headers.get("Vary"), "Origin");
  }
});

Deno.test("resolveCors: origem permitida recebe os cabeçalhos completos", () => {
  const outcome = resolveCors(
    "http://localhost:5173",
    envSource({ CORS_ALLOWED_ORIGINS: "http://localhost:5173,http://127.0.0.1:5173" }),
  );
  assert.equal(outcome.ok, true);
  if (outcome.ok) {
    assert.equal(outcome.headers.get("Access-Control-Allow-Origin"), "http://localhost:5173");
    assert.match(outcome.headers.get("Access-Control-Allow-Methods") ?? "", /POST/);
    assert.match(outcome.headers.get("Access-Control-Allow-Headers") ?? "", /Authorization/);
    assert.equal(outcome.headers.get("Access-Control-Max-Age"), "600");
  }
});

Deno.test("resolveCors: origem fora da lista é 403", () => {
  const outcome = resolveCors(
    "https://malicioso.example",
    envSource({ CORS_ALLOWED_ORIGINS: "http://localhost:5173" }),
  );
  assert.equal(outcome.ok, false);
  if (!outcome.ok) {
    assert.equal(outcome.error.code, "ORIGIN_NOT_ALLOWED");
    assert.equal(outcome.error.status, 403);
  }
});

Deno.test("resolveCors: configuração ausente vira erro 503 na origem", () => {
  const outcome = resolveCors("http://localhost:5173", envSource({}));
  assert.equal(outcome.ok, false);
  if (!outcome.ok) assert.equal(outcome.error.code, "CORS_NOT_CONFIGURED");
});
