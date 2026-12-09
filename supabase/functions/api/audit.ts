import { ApiError } from "./errors.ts";
import type { SupabaseClient } from "./supabase-client.ts";

/**
 * Trilha das mutações administrativas (`admin_audit_log`). Antes desta tabela,
 * um save do painel que apagava uma seção por schema drift não deixava NENHUMA
 * evidência de quem agiu, quando e com quantas linhas.
 *
 * A escrita é best-effort de propósito: a operação administrativa REAL já
 * aconteceu (ou falhou por um motivo próprio) — uma falha de audit não pode
 * mascarar isso; só vai para o log do servidor.
 */

export const ADMIN_AUDIT_TABLE = "admin_audit_log";

export type AdminAuditAction = "session" | "content_rows" | "resume";
export type AdminAuditOutcome = "ok" | "rejected" | "failed";

/** Em memória durante o request; `startedAt` nunca vai para o banco. */
export interface AdminAuditEntry {
  action: AdminAuditAction;
  startedAt: number;
  outcome?: AdminAuditOutcome;
  email?: string;
  statusCode?: number;
  sections?: string[];
  rowCount?: number;
  detail?: Record<string, unknown>;
}

export function createAdminAuditEntry(action: AdminAuditAction, startedAt: number = Date.now()): AdminAuditEntry {
  return { action, startedAt };
}

const MAX_DETAIL_MESSAGE = 500;

export async function recordAdminAudit(client: SupabaseClient, entry: AdminAuditEntry): Promise<void> {
  try {
    await client.insertRows(ADMIN_AUDIT_TABLE, [
      {
        action: entry.action,
        outcome: entry.outcome ?? null,
        email: entry.email ?? null,
        status_code: entry.statusCode ?? null,
        sections: entry.sections ?? null,
        row_count: entry.rowCount ?? null,
        duration_ms: Math.max(0, Date.now() - entry.startedAt),
        detail: entry.detail ?? null,
      },
    ]);
  } catch (error) {
    console.warn("Admin audit write failed", {
      action: entry.action,
      errorName: error instanceof Error ? error.name : "UnknownError",
    });
  }
}

/** Rejeição (4xx de negócio) vs falha interna (5xx/inesperado). */
export async function recordAdminAuditFailure(
  client: SupabaseClient,
  entry: AdminAuditEntry,
  error: unknown,
): Promise<void> {
  if (error instanceof ApiError) {
    await recordAdminAudit(client, {
      ...entry,
      outcome: error.status >= 500 ? "failed" : "rejected",
      statusCode: error.status,
      detail: { code: error.code, message: error.message.slice(0, MAX_DETAIL_MESSAGE) },
    });
    return;
  }

  await recordAdminAudit(client, {
    ...entry,
    outcome: "failed",
    statusCode: 500,
    detail: {
      errorName: error instanceof Error ? error.name : "UnknownError",
      message: (error instanceof Error ? error.message : String(error ?? "")).slice(0, MAX_DETAIL_MESSAGE),
    },
  });
}
