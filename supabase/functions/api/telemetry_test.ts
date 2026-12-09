import assert from "node:assert/strict";
import { errorFingerprint, recordErrorReport, recordWebVital } from "./telemetry.ts";
import type { SupabaseClient } from "./supabase-client.ts";

interface InsertCall {
  table: string;
  rows: Record<string, unknown>[];
}

function fakeClient() {
  const calls: InsertCall[] = [];
  return {
    client: {
      configured: true,
      insertRows: async (table: string, rows: readonly Record<string, unknown>[]) => {
        calls.push({ table, rows: [...rows] });
      },
    } as unknown as SupabaseClient,
    calls,
  };
}

Deno.test("errorFingerprint: determinístico e insensível a caixa/espaço", async () => {
  const a = await errorFingerprint("front", "Error", "Algo quebrou");
  const b = await errorFingerprint("front", "Error", "  algo QUEBROU  ");
  const c = await errorFingerprint("admin", "Error", "Algo quebrou");
  const d = await errorFingerprint("front", "TypeError", "Algo quebrou");

  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.notEqual(a, d);
  assert.match(a, /^[0-9a-f]{32}$/);
});

Deno.test("recordErrorReport: grava na tabela certa com fingerprint do servidor", async () => {
  const { client, calls } = fakeClient();

  await recordErrorReport(
    client,
    {
      source: "admin",
      name: "AdminApiError",
      message: "save falhou",
      stack: "a".repeat(9_000),
      path: "/x".repeat(200),
      extra: { ok: true },
    },
    { userAgent: `Mozilla/5.0 ${"x".repeat(300)}` },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].table, "telemetry_errors");
  const row = calls[0].rows[0];
  assert.match(String(row.fingerprint), /^[0-9a-f]{32}$/);
  assert.equal(row.source, "admin");
  assert.equal(row.name, "AdminApiError");
  assert.equal(row.message, "save falhou");
  assert.equal(String(row.stack).length, 8_192); // truncado, não 9.000
  assert.equal(String(row.path).length, 210);
  assert.ok(String(row.user_agent).length <= 200);
  assert.deepEqual(row.extra, { ok: true });
});

Deno.test("recordErrorReport: campos ausentes viram null e a coluna existe", async () => {
  const { client, calls } = fakeClient();

  await recordErrorReport(
    client,
    { source: "front", name: "Error", message: "boom" },
    { userAgent: "" },
  );

  const row = calls[0].rows[0];
  assert.equal(row.stack, null);
  assert.equal(row.path, null);
  assert.equal(row.extra, null);
  assert.equal(row.user_agent, null);
  for (const column of ["fingerprint", "source", "name", "message", "stack", "path", "extra", "user_agent"]) {
    assert.ok(Object.prototype.hasOwnProperty.call(row, column), column);
  }
});

Deno.test("recordWebVital: grava métrica com rating e visitante", async () => {
  const { client, calls } = fakeClient();

  await recordWebVital(
    client,
    {
      source: "front",
      metric: "LCP",
      value: 1_250.5,
      rating: "good",
      path: "/",
      visitorId: "11111111-2222-4333-8444-555555555555",
    },
    { userAgent: "Mozilla/5.0" },
  );

  assert.equal(calls.length, 1);
  assert.equal(calls[0].table, "telemetry_web_vitals");
  const row = calls[0].rows[0];
  assert.equal(row.metric, "LCP");
  assert.equal(row.value, 1_250.5);
  assert.equal(row.rating, "good");
  assert.equal(row.path, "/");
  assert.equal(row.source, "front");
  assert.equal(row.visitor_id, "11111111-2222-4333-8444-555555555555");
});

Deno.test("recordWebVital: rating ausente é null, não undefined", async () => {
  const { client, calls } = fakeClient();

  await recordWebVital(
    client,
    { source: "admin", metric: "INP", value: 44, visitorId: "abcd1234-5678-0000-0000-000000000000" },
    { userAgent: "" },
  );

  const row = calls[0].rows[0];
  assert.equal(row.rating, null);
  assert.equal(row.path, null);
  assert.equal(row.user_agent, null);
});
