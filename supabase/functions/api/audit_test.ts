import assert from "node:assert/strict";
import {
  createAdminAuditEntry,
  recordAdminAudit,
  recordAdminAuditFailure,
} from "./audit.ts";
import { ApiError } from "./errors.ts";
import { SupabaseError } from "./supabase-client.ts";
import type { SupabaseClient } from "./supabase-client.ts";

interface InsertCall {
  table: string;
  rows: Record<string, unknown>[];
}

function fakeClient(options: { failWith?: Error } = {}) {
  const calls: InsertCall[] = [];
  return {
    client: {
      configured: true,
      insertRows: async (table: string, rows: readonly Record<string, unknown>[]) => {
        if (options.failWith) throw options.failWith;
        calls.push({ table, rows: [...rows] });
      },
    } as unknown as SupabaseClient,
    calls,
  };
}

Deno.test("recordAdminAudit: grava a trilha completa, sem startedAt", async () => {
  const { client, calls } = fakeClient();

  const entry = createAdminAuditEntry("content_rows");
  entry.email = "admin@example.com";
  entry.outcome = "ok";
  entry.statusCode = 200;
  entry.sections = ["home"];
  entry.rowCount = 1;
  entry.detail = { method: "PUT" };

  await recordAdminAudit(client, entry);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].table, "admin_audit_log");
  const row = calls[0].rows[0];
  assert.equal(row.action, "content_rows");
  assert.equal(row.outcome, "ok");
  assert.equal(row.email, "admin@example.com");
  assert.equal(row.status_code, 200);
  assert.deepEqual(row.sections, ["home"]);
  assert.equal(row.row_count, 1);
  assert.deepEqual(row.detail, { method: "PUT" });
  assert.equal(typeof row.duration_ms, "number");
  assert.ok((row.duration_ms as number) >= 0);
  assert.ok(!("startedAt" in row), "startedAt não vai para o banco");
});

Deno.test("recordAdminAudit: campos ausentes viram null", async () => {
  const { client, calls } = fakeClient();

  await recordAdminAudit(client, createAdminAuditEntry("session"));

  const row = calls[0].rows[0];
  assert.equal(row.action, "session");
  assert.equal(row.outcome, null);
  assert.equal(row.email, null);
  assert.equal(row.status_code, null);
  assert.equal(row.sections, null);
  assert.equal(row.row_count, null);
  assert.equal(row.detail, null);
});

Deno.test("recordAdminAudit: falha de gravação nunca derruba o request (best-effort)", async () => {
  const { client } = fakeClient({ failWith: new SupabaseError(502, "X", "db down") });

  const entry = createAdminAuditEntry("session");
  entry.outcome = "ok";
  await recordAdminAudit(client, entry); // não lança
  console.warn; // mantém o import vivo mesmo com warn silenciado
});

Deno.test("recordAdminAuditFailure: ApiError 4xx é rejeição com o código do contrato", async () => {
  const { client, calls } = fakeClient();

  await recordAdminAuditFailure(
    client,
    createAdminAuditEntry("content_rows"),
    new ApiError(403, "ADMIN_ACCESS_REQUIRED", "Confirmed administrator access is required."),
  );

  const row = calls[0].rows[0];
  assert.equal(row.outcome, "rejected");
  assert.equal(row.status_code, 403);
  assert.deepEqual(row.detail, {
    code: "ADMIN_ACCESS_REQUIRED",
    message: "Confirmed administrator access is required.",
  });
});

Deno.test("recordAdminAuditFailure: 5xx e erros inesperados são 'failed'", async () => {
  const { client, calls } = fakeClient();

  await recordAdminAuditFailure(
    client,
    createAdminAuditEntry("resume"),
    new ApiError(502, "AUTH_PROVIDER_UNAVAILABLE", "Authentication provider is unavailable."),
  );
  assert.equal(calls[0].rows[0].outcome, "failed");
  assert.equal(calls[0].rows[0].status_code, 502);

  await recordAdminAuditFailure(client, createAdminAuditEntry("content_rows"), new Error("boom"));
  const row = calls[1].rows[0];
  assert.equal(row.outcome, "failed");
  assert.equal(row.status_code, 500);
  assert.equal((row.detail as { errorName: string }).errorName, "Error");
  assert.equal((row.detail as { message: string }).message, "boom");
});
