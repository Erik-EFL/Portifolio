import { readEnvValue, type EnvSource, runtimeEnv } from "./env.ts";

// Bucket já criado no projeto (singular); o override é SUPABASE_STORAGE_BUCKET.
const BUCKET_DEFAULT = "resume";
const ROWS_TIMEOUT_MS = 8_000;
const OBJECT_TIMEOUT_MS = 20_000;
const LIST_PAGE_SIZE = 1_000;

export interface SupabaseConfig {
  url: string;
  serviceKey: string;
  bucket: string;
  analyticsTable: string;
}

/** Registro cru de qualquer tabela de conteúdo (inclui o `id` de ordenação). */
export type TableRow = Record<string, unknown>;

export class SupabaseError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "SupabaseError";
    this.status = status;
    this.code = code;
  }
}

type FetchLike = typeof fetch;

function normalizeUrl(raw: string): string | undefined {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return undefined;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return undefined;
  }
}

/**
 * A Edge Function roda DENTRO do projeto, então o runtime injeta
 * `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` automaticamente; `SUPABASE_SECRET_KEY`
 * é aceito em cascata por compatibilidade. A chave publicável (anon) não passa:
 * não escreve nem ignora RLS, e aceitá-la criaria um backend que falha em
 * silêncio.
 */
export function readSupabaseConfig(env: EnvSource = runtimeEnv): SupabaseConfig | null {
  const url = normalizeUrl(readEnvValue("SUPABASE_URL", env));
  const serviceKey =
    readEnvValue("SUPABASE_SERVICE_ROLE_KEY", env) || readEnvValue("SUPABASE_SECRET_KEY", env);
  if (!url || !serviceKey) return null;

  return {
    url,
    serviceKey,
    bucket: readEnvValue("SUPABASE_STORAGE_BUCKET", env) || BUCKET_DEFAULT,
    analyticsTable: readEnvValue("SUPABASE_ANALYTICS_TABLE", env) || "analytics_daily",
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const describeFailure = (error: unknown): string =>
  error instanceof Error ? error.message : String(error ?? "erro desconhecido");

async function readErrorBody(response: Response): Promise<string> {
  try {
    const text = await response.text();
    if (!text) return "";
    try {
      const body: unknown = JSON.parse(text);
      if (isRecord(body) && typeof body.message === "string") return body.message;
    } catch {
      // resposta não é JSON: devolve o texto cru (curto)
    }
    return text.slice(0, 200);
  } catch {
    return "";
  }
}

export interface SupabaseClient {
  /** `false` quando o runtime não injetou as credenciais (configuração faltando). */
  readonly configured: boolean;
  /** Linhas da tabela inteira, ordenadas por `id` (a chave de ordenação). */
  listRows(table: string): Promise<TableRow[]>;
  insertRows(table: string, rows: readonly Record<string, unknown>[]): Promise<void>;
  deleteAllRows(table: string): Promise<void>;
  deleteRowsBy(table: string, column: string, value: string): Promise<void>;
  callRpc(fn: string, params: Record<string, unknown>): Promise<void>;
  listDailyAnalytics(cutoffDate: string, limit: number): Promise<TableRow[]>;
  uploadObject(path: string, body: Uint8Array, contentType: string): Promise<void>;
  downloadObject(path: string): Promise<Uint8Array>;
  listObjectNames(folder?: string): Promise<string[]>;
}

export function createSupabaseClient(
  config: SupabaseConfig | null,
  fetchImpl: FetchLike = fetch,
): SupabaseClient {
  const notConfigured = () =>
    new SupabaseError(
      503,
      "SUPABASE_NOT_CONFIGURED",
      "Supabase is not configured in this environment.",
    );

  const request = async (
    path: string,
    init: RequestInit & { timeoutMs: number },
  ): Promise<Response> => {
    if (!config) throw notConfigured();
    const { timeoutMs, ...rest } = init;
    const headers = new Headers(rest.headers);
    headers.set("apikey", config.serviceKey);
    headers.set("Authorization", `Bearer ${config.serviceKey}`);

    let response: Response;
    try {
      response = await fetchImpl(`${config.url}${path}`, {
        ...rest,
        headers,
        signal: rest.signal ?? AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      throw new SupabaseError(
        502,
        "SUPABASE_UNAVAILABLE",
        `Supabase request failed: ${describeFailure(error)}`,
      );
    }

    if (!response.ok) {
      const detail = await readErrorBody(response);
      throw new SupabaseError(
        response.status >= 500 ? 502 : response.status,
        "SUPABASE_REQUEST_FAILED",
        `Supabase answered ${response.status}${detail ? `: ${detail}` : ""}`,
      );
    }
    return response;
  };

  const tablePath = (table: string, suffix = "") =>
    `/rest/v1/${encodeURIComponent(table)}${suffix}`;

  const readJsonRows = async (response: Response): Promise<TableRow[]> => {
    const body: unknown = await response.json();
    if (!Array.isArray(body)) {
      throw new SupabaseError(
        502,
        "SUPABASE_INVALID_RESPONSE",
        "Supabase returned an invalid row list.",
      );
    }
    return body.filter(isRecord);
  };

  return {
    configured: config !== null,

    async listRows(table) {
      if (!config) throw notConfigured();
      const rows: TableRow[] = [];
      for (let offset = 0; ; offset += LIST_PAGE_SIZE) {
        const response = await request(
          tablePath(
            table,
            `?select=*&order=id.asc&limit=${LIST_PAGE_SIZE}&offset=${offset}`,
          ),
          { method: "GET", timeoutMs: ROWS_TIMEOUT_MS },
        );
        const page = await readJsonRows(response);
        rows.push(...page);
        if (page.length < LIST_PAGE_SIZE) break;
      }
      return rows;
    },

    async insertRows(table, rows) {
      if (!config || rows.length === 0) return;
      await request(tablePath(table), {
        method: "POST",
        timeoutMs: ROWS_TIMEOUT_MS,
        headers: {
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(rows),
      });
    },

    async deleteAllRows(table) {
      if (!config) return;
      await request(tablePath(table, "?id=not.is.null"), {
        method: "DELETE",
        timeoutMs: ROWS_TIMEOUT_MS,
        headers: { Prefer: "return=minimal" },
      });
    },

    async deleteRowsBy(table, column, value) {
      if (!config) return;
      await request(
        tablePath(table, `?${encodeURIComponent(column)}=eq.${encodeURIComponent(value)}`),
        {
          method: "DELETE",
          timeoutMs: ROWS_TIMEOUT_MS,
          headers: { Prefer: "return=minimal" },
        },
      );
    },

    async callRpc(fn, params) {
      if (!config) throw notConfigured();
      await request(`/rest/v1/rpc/${encodeURIComponent(fn)}`, {
        method: "POST",
        timeoutMs: ROWS_TIMEOUT_MS,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(params),
      });
    },

    async listDailyAnalytics(cutoffDate, limit) {
      if (!config) throw notConfigured();
      const table = config.analyticsTable;
      const response = await request(
        tablePath(
          table,
          `?select=date,views,visitors,paths,languages` +
            `&date=gte.${encodeURIComponent(cutoffDate)}` +
            `&order=date.asc&limit=${limit}`,
        ),
        { method: "GET", timeoutMs: ROWS_TIMEOUT_MS },
      );
      return await readJsonRows(response);
    },

    async uploadObject(path, body, contentType) {
      if (!config) return;
      await request(
        `/storage/v1/object/${encodeURIComponent(config.bucket)}/${encodePath(path)}`,
        {
          method: "POST",
          timeoutMs: OBJECT_TIMEOUT_MS,
          headers: {
            "Content-Type": contentType,
            "x-upsert": "true",
            "cache-control": "max-age=300",
          },
          // TS 6 + lib DOM: ArrayBufferLike não casa com BodyInit; o runtime
          // aceita o Uint8Array — cast explícito.
          body: body as unknown as BodyInit,
        },
      );
    },

    async downloadObject(path) {
      const response = await request(
        `/storage/v1/object/${
          config ? encodeURIComponent(config.bucket) : ""
        }/${encodePath(path)}`,
        { method: "GET", timeoutMs: OBJECT_TIMEOUT_MS },
      );
      return new Uint8Array(await response.arrayBuffer());
    },

    async listObjectNames(folder = "") {
      if (!config) throw notConfigured();
      const response = await request(
        `/storage/v1/object/list/${encodeURIComponent(config.bucket)}`,
        {
          method: "POST",
          timeoutMs: OBJECT_TIMEOUT_MS,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prefix: folder,
            limit: 100,
            offset: 0,
            sortBy: { column: "name", order: "asc" },
          }),
        },
      );
      const body: unknown = await response.json();
      if (!Array.isArray(body)) return [];
      return body
        .map((entry) => (isRecord(entry) && typeof entry.name === "string" ? entry.name : ""))
        .filter((name) => name !== "");
    },
  };
}

/** Cada segmento é codificado; a barra do caminho é preservada. */
function encodePath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

let cached: SupabaseClient | undefined;
let cachedConfigUrl: string | null;

export function getSupabaseClient(env: EnvSource = runtimeEnv): SupabaseClient {
  const config = readSupabaseConfig(env);
  // Recria se a configuração mudou (só acontece em teste, onde o env é injetado).
  if (!cached || cachedConfigUrl !== (config ? config.url : null)) {
    cached = createSupabaseClient(config);
    cachedConfigUrl = config?.url ?? null;
  }
  return cached;
}

/** Só para teste: descarta o cliente memoizado entre casos. */
export function resetSupabaseClient(): void {
  cached = undefined;
  cachedConfigUrl = null;
}
