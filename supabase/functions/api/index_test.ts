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

Deno.test("router: POST /errors público aceita beacon válido", async () => {
  const response = await handleRequest(
    new Request("https://x/functions/v1/api/api/errors", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "front",
        name: "Error",
        message: "Failed to load module script",
        stack: "at load",
        path: "/Portifolio/",
      }),
    }),
  );

  // Cliente supabase sem credenciais no ambiente de teste: insertRows não faz
  // nada e o beacon é aceito — o teste cobre a validação e a rota.
  assert.equal(response.status, 204);
});

Deno.test("router: POST /errors valida o payload antes de gravar", async () => {
  const bodies = [
    { source: "desconhecido", message: "x" },
    { source: "front", message: "   " },
    { source: "front", message: "x", sobra: true },
  ];
  for (const body of bodies) {
    const response = await handleRequest(
      new Request("https://x/functions/v1/api/api/errors", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
    );
    assert.equal(response.status, 400);
    const body2 = await response.json() as { error: { code: string } };
    assert.equal(body2.error.code, "INVALID_REQUEST");
  }
});

Deno.test("router: POST /errors recusa content-type errado", async () => {
  const response = await handleRequest(
    new Request("https://x/functions/v1/api/api/errors", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: "boom",
    }),
  );
  assert.equal(response.status, 415);
});

Deno.test("router: POST /vitals público aceita beacon válido e recusa métrica fora da lista", async () => {
  const ok = await handleRequest(
    new Request("https://x/functions/v1/api/api/vitals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "front",
        metric: "LCP",
        value: 1230.7,
        rating: "good",
        path: "/",
        visitorId: "3f0a1b2c-9d4e-4a55-8b1f-2c3d4e5f6a7b",
      }),
    }),
  );
  assert.equal(ok.status, 204);

  const bad = await handleRequest(
    new Request("https://x/functions/v1/api/api/vitals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        source: "front",
        metric: "FPS",
        value: 5,
        visitorId: "3f0a1b2c-9d4e-4a55-8b1f-2c3d4e5f6a7b",
      }),
    }),
  );
  assert.equal(bad.status, 400);
});
