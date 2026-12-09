import assert from "node:assert/strict";
import {
  analyticsDateKey,
  recordPageView,
  requireAnalyticsClient,
  shiftDateKey,
  summarizeDailyDocuments,
} from "./analytics.ts";
import type { SupabaseClient } from "./supabase-client.ts";

Deno.test("analyticsDateKey: usa o dia de Brasília, não o de UTC", () => {
  // 02:30 UTC de 18/11 ainda é 23:30 de 17/11 em Brasília (UTC-3).
  assert.equal(analyticsDateKey(new Date("2026-11-18T02:30:00Z")), "2026-11-17");
  // 03:00 UTC já virou o dia local.
  assert.equal(analyticsDateKey(new Date("2026-11-18T03:00:00Z")), "2026-11-18");
});

Deno.test("shiftDateKey: atravessa mês e ano sem perder dia", () => {
  assert.equal(shiftDateKey("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftDateKey("2026-01-01", -1), "2025-12-31");
  assert.equal(shiftDateKey("2026-12-31", 1), "2027-01-01");

  let date = "2026-11-17";
  for (let index = 0; index < 40; index++) date = shiftDateKey(date, -1);
  assert.equal(date, "2026-10-08");
  for (let index = 0; index < 40; index++) date = shiftDateKey(date, 1);
  assert.equal(date, "2026-11-17");
});

Deno.test("summarizeDailyDocuments: preenche com zero e ordena do mais antigo", () => {
  const now = new Date("2026-11-17T15:00:00Z");
  const summary = summarizeDailyDocuments(
    [
      { id: "2026-11-17", data: { views: 4, visitors: 2 } },
      { id: "2026-11-15", data: { views: 3, visitors: 1 } },
    ],
    3,
    now,
  );

  assert.deepEqual(summary.days.map((day) => day.date), ["2026-11-15", "2026-11-16", "2026-11-17"]);
  assert.deepEqual(summary.days.map((day) => day.views), [3, 0, 4]);
  assert.equal(summary.totals.views, 7);
  assert.equal(summary.totals.visitors, 3);
});

Deno.test("summarizeDailyDocuments: soma por rota e por idioma", () => {
  const now = new Date("2026-11-17T15:00:00Z");
  const summary = summarizeDailyDocuments(
    [
      {
        id: "2026-11-17",
        data: { views: 3, paths: { home: 2, skills: 1 }, languages: { ptBR: 2, enUS: 1 } },
      },
      { id: "2026-11-16", data: { views: 1, paths: { about: 1 }, languages: { enUS: 1 } } },
    ],
    2,
    now,
  );

  assert.deepEqual(summary.totals.paths, {
    home: 2,
    about: 1,
    skills: 1,
    projects: 0,
    contact: 0,
  });
  assert.deepEqual(summary.totals.languages, { ptBR: 2, enUS: 2 });
});

Deno.test("summarizeDailyDocuments: ignora contador inválido em vez de propagar NaN", () => {
  const now = new Date("2026-11-17T15:00:00Z");
  const summary = summarizeDailyDocuments(
    [
      {
        id: "2026-11-17",
        data: {
          views: "12",
          visitors: -3,
          paths: { home: Number.NaN, skills: 2.7 },
          languages: { ptBR: null },
        },
      },
    ],
    1,
    now,
  );

  assert.equal(summary.days[0].views, 0);
  assert.equal(summary.days[0].visitors, 0);
  assert.equal(summary.days[0].paths.home, 0);
  assert.equal(summary.days[0].paths.skills, 2);
  assert.equal(summary.days[0].languages.ptBR, 0);
});

Deno.test("summarizeDailyDocuments: limita a janela e nunca fica abaixo de um dia", () => {
  const now = new Date("2026-11-17T15:00:00Z");
  assert.equal(summarizeDailyDocuments([], 1000, now).days.length, 90);
  assert.equal(summarizeDailyDocuments([], 0, now).days.length, 1);
});

interface RpcCall {
  fn: string;
  params: Record<string, unknown>;
}

function fakeClient(rows: Record<string, unknown>[]) {
  const rpcCalls: RpcCall[] = [];
  const client = {
    configured: true,
    callRpc: async (fn: string, params: Record<string, unknown>) => {
      rpcCalls.push({ fn, params });
    },
    listDailyAnalytics: async () => rows,
  } as unknown as SupabaseClient;
  return { client, rpcCalls };
}

Deno.test("recordPageView: chama o RPC com valores validados e data local", async () => {
  const { client, rpcCalls } = fakeClient([]);

  await recordPageView(
    { path: "home", language: "ptBR", visitorId: "11111111-2222-4333-8444-555555555555" },
    client,
  );

  assert.equal(rpcCalls.length, 1);
  assert.equal(rpcCalls[0].fn, "record_page_view");
  assert.match(String(rpcCalls[0].params.p_date), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(rpcCalls[0].params.p_path, "home");
  assert.equal(rpcCalls[0].params.p_language, "ptBR");
  assert.equal(rpcCalls[0].params.p_visitor_id, "11111111-2222-4333-8444-555555555555");
});

Deno.test("requireAnalyticsClient: monta a série a partir das linhas diárias", async () => {
  const { client } = fakeClient([
    {
      date: analyticsDateKey(new Date()),
      views: 4,
      visitors: 2,
      paths: { home: 4 },
      languages: { ptBR: 4 },
    },
  ]);

  const summary = await requireAnalyticsClient(client, 3);

  // O dia de hoje (real) fecha a janela e carrega os contadores do dia.
  const last = summary.days.at(-1)!;
  assert.equal(last.views, 4);
  assert.equal(last.paths.home, 4);
  assert.equal(summary.days.length, 3);
  assert.equal(summary.timeZone, "America/Sao_Paulo");
  assert.equal(summary.totals.views, 4);
  assert.equal(summary.totals.paths.home, 4);
});

Deno.test("requireAnalyticsClient: recusa cliente sem configuração", async () => {
  const client = { configured: false } as unknown as SupabaseClient;
  await assert.rejects(
    () => requireAnalyticsClient(client, 7),
    (error: unknown) => {
      assert.ok(error instanceof Error);
      return true;
    },
  );
});
