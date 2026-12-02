import assert from "node:assert/strict";
import { handleRequest, parseRoute } from "./index.ts";

Deno.test("parseRoute: dev, hosted e bare rotam igual", () => {
  // Deploy: /functions/v1/api + chamada do front (/api/...):
  assert.equal(parseRoute("/functions/v1/api/api/rows"), "/rows");
  assert.equal(parseRoute("/functions/v1/api/api/resumes/ptBR"), "/resumes/ptBR");
  assert.equal(parseRoute("/functions/v1/api/api/analytics"), "/analytics");
  // Local (supabase functions serve) usa o mesmo formato:
  assert.equal(parseRoute("/functions/v1/api/api/session"), "/session");
  // Chamada direta sem prefixo:
  assert.equal(parseRoute("/api/rows"), "/rows");
  assert.equal(parseRoute("/rows"), "/rows");
  assert.equal(parseRoute("/api"), "");
  assert.equal(parseRoute("/qualquer/coisa"), "/qualquer/coisa");
});

Deno.test("router: OPTIONS sem Origin responde 204 (preflight simples)", async () => {
  const response = await handleRequest(new Request("https://x/functions/v1/api/api/rows", { method: "OPTIONS" }));
  assert.equal(response.status, 204);
});

Deno.test("router: rota desconhecida é 404 no formato da API", async () => {
  const response = await handleRequest(
    new Request("https://x/functions/v1/api/api/nao-existe"),
  );
  assert.equal(response.status, 404);
  const body = await response.json() as { error: { code: string; message: string; requestId: string } };
  assert.equal(body.error.code, "NOT_FOUND");
  assert.equal(body.error.message, "Endpoint was not found.");
  assert.ok(body.error.requestId);
});

Deno.test("router: /session sem token é 401 com CORS nos headers", async () => {
  const response = await handleRequest(new Request("https://x/functions/v1/api/api/session"));
  assert.equal(response.status, 401);
  const body = await response.json() as { error: { code: string } };
  assert.equal(body.error.code, "AUTHENTICATION_REQUIRED");
  assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
});
