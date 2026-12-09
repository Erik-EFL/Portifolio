import type { SupabaseClient } from "./supabase-client.ts";
import type { ErrorReportInput, VitalBeaconInput } from "./validation.ts";

/**
 * Telemetria do cliente gravada no Postgres pela service role:
 *
 * - `telemetry_errors` — erros capturados no front e no admin (POST /errors).
 *   O fingerprint é calculado AQUI (hash de source|name|message), nunca no
 *   cliente: o agrupamento fica estável e independente de payload confiado.
 * - `telemetry_web_vitals` — Core Web Vitals de navegação real (POST /vitals).
 *
 * Publico e validado: os limites anti-abuso vêm da validação de payload
 * (mesma tese do pageview), não de autenticação.
 */

export const TELEMETRY_ERRORS_TABLE = "telemetry_errors";
export const TELEMETRY_VITALS_TABLE = "telemetry_web_vitals";

export interface TelemetryMeta {
  userAgent: string;
}

const truncate = (text: string | undefined, maxChars: number): string | undefined => {
  const trimmed = text?.slice(0, maxChars);
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
};

const FINGERPRINT_CHUNKS = 16; // 64 bits hex: agrupamento com colisão desprezível

export async function errorFingerprint(
  source: string,
  name: string,
  message: string,
): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`${source}|${name}|${message.trim().toLowerCase()}`),
  );
  return Array.from(new Uint8Array(digest))
    .slice(0, FINGERPRINT_CHUNKS)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function recordErrorReport(
  client: SupabaseClient,
  report: ErrorReportInput,
  meta: TelemetryMeta,
): Promise<void> {
  await client.insertRows(TELEMETRY_ERRORS_TABLE, [
    {
      fingerprint: await errorFingerprint(report.source, report.name, report.message),
      source: report.source,
      name: report.name,
      message: report.message,
      stack: truncate(report.stack, 8_192) ?? null,
      path: truncate(report.path, 210) ?? null,
      extra: report.extra ?? null,
      user_agent: truncate(meta.userAgent, 200) ?? null,
    },
  ]);
}

export async function recordWebVital(
  client: SupabaseClient,
  vital: VitalBeaconInput,
  meta: TelemetryMeta,
): Promise<void> {
  await client.insertRows(TELEMETRY_VITALS_TABLE, [
    {
      metric: vital.metric,
      value: vital.value,
      rating: vital.rating ?? null,
      path: truncate(vital.path, 210) ?? null,
      source: vital.source,
      visitor_id: vital.visitorId,
      user_agent: truncate(meta.userAgent, 200) ?? null,
    },
  ]);
}
