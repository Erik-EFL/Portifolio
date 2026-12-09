export const CONTENT_KEYS = [
  "navigation",
  "footer",
  "footerCopyright",
  "home",
  "about",
  "skills",
  "skillsDetails",
] as const;

export type ContentKey = (typeof CONTENT_KEYS)[number];
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface ContentRow {
  key: ContentKey;
  value: JsonValue;
}

export interface PersistedContentRow extends ContentRow {
  _id: string;
}

export type ResumeLanguage = "ptBR" | "enUS";

/**
 * Rotas que contam como acesso na tela de acessos. O painel `/admin` fica de
 * fora de propósito: é o dono conferindo o próprio painel, não visita.
 */
export const PAGE_VIEW_PATHS = [
  "home",
  "about",
  "skills",
  "projects",
  "contact",
] as const;
export type PageViewPath = (typeof PAGE_VIEW_PATHS)[number];

/** Janela padrão e teto da tela de acessos; o teto evita varredura grande. */
export const ANALYTICS_DEFAULT_DAYS = 30;
export const ANALYTICS_MAX_DAYS = 90;

export interface PageViewInput {
  path: PageViewPath;
  language: ResumeLanguage;
  visitorId: string;
}

export interface AdminSession {
  email: string;
  role: "admin";
}

const MAX_BODY_BYTES = 128 * 1024;
const MAX_VALUE_BYTES = 96 * 1024;
const MAX_JSON_DEPTH = 16;
const MAX_JSON_NODES = 8000;
const MAX_JSON_STRING_LENGTH = 24_000;
const CONTENT_KEY_SET: ReadonlySet<string> = new Set(CONTENT_KEYS);
const FORBIDDEN_OBJECT_KEYS = new Set(["__proto__", "prototype", "constructor"]);
const ID_PATTERN = /^[A-Za-z0-9_-]{1,128}$/;

export class InputValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputValidationError";
  }
}

export class RequestTooLargeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RequestTooLargeError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Equivalente a `Buffer.byteLength(text, "utf8")` no runtime Deno. */
export const byteLength = (text: string): number => new TextEncoder().encode(text).length;

function isContentKey(value: unknown): value is ContentKey {
  return typeof value === "string" && CONTENT_KEY_SET.has(value);
}

function validateJsonValue(value: unknown, depth = 0, budget = { nodes: 0 }): value is JsonValue {
  budget.nodes += 1;
  if (budget.nodes > MAX_JSON_NODES || depth > MAX_JSON_DEPTH) return false;

  if (
    value === null ||
    typeof value === "boolean" ||
    (typeof value === "number" && Number.isFinite(value))
  ) {
    return true;
  }
  if (typeof value === "string") return value.length <= MAX_JSON_STRING_LENGTH;

  if (Array.isArray(value)) {
    return value.length <= MAX_JSON_NODES &&
      value.every((item) => validateJsonValue(item, depth + 1, budget));
  }
  if (!isRecord(value)) return false;

  const entries = Object.entries(value);
  if (entries.length > MAX_JSON_NODES) return false;
  return entries.every(
    ([key, item]) =>
      key.length <= 256 &&
      !FORBIDDEN_OBJECT_KEYS.has(key) &&
      validateJsonValue(item, depth + 1, budget),
  );
}

function assertOnlyKeys(value: Record<string, unknown>, expected: readonly string[]): void {
  if (Object.keys(value).some((key) => !expected.includes(key))) {
    throw new InputValidationError("Request contains unsupported fields.");
  }
}

function validateContentRow(value: unknown, allowId: boolean): ContentRow | PersistedContentRow {
  if (!isRecord(value)) throw new InputValidationError("Each row must be an object.");
  assertOnlyKeys(value, allowId ? ["_id", "key", "value"] : ["key", "value"]);

  if (!isContentKey(value.key)) throw new InputValidationError("Row key is not editable.");
  if (!isRecord(value.value) && !Array.isArray(value.value)) {
    throw new InputValidationError("Row value must be a JSON object or array.");
  }
  if (!validateJsonValue(value.value)) throw new InputValidationError("Row value exceeds JSON limits.");

  if (byteLength(JSON.stringify(value.value)) > MAX_VALUE_BYTES) {
    throw new InputValidationError("Row value exceeds the size limit.");
  }

  if (!allowId) return { key: value.key, value: value.value };
  if (typeof value._id !== "string" || !ID_PATTERN.test(value._id)) {
    throw new InputValidationError("Row _id is invalid.");
  }
  return { _id: value._id, key: value.key, value: value.value };
}

export function parseJsonBody(rawBody: Uint8Array | undefined): unknown {
  if (!rawBody || rawBody.length === 0) {
    throw new InputValidationError("A JSON request body is required.");
  }
  if (rawBody.length > MAX_BODY_BYTES) {
    throw new RequestTooLargeError("Request body exceeds the size limit.");
  }

  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(rawBody)) as unknown;
  } catch {
    throw new InputValidationError("Request body must contain valid JSON.");
  }
}

export function validateCreateRows(value: unknown): ContentRow[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > CONTENT_KEYS.length) {
    throw new InputValidationError("POST body must be an array of 1–7 rows.");
  }
  const rows = value.map((row) => validateContentRow(row, false) as ContentRow);
  if (new Set(rows.map((row) => row.key)).size !== rows.length) {
    throw new InputValidationError("Each content key may appear only once.");
  }
  return rows;
}

export function validateUpdateRow(value: unknown): PersistedContentRow {
  return validateContentRow(value, true) as PersistedContentRow;
}

export function validateDeleteIds(value: unknown): string[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > CONTENT_KEYS.length) {
    throw new InputValidationError("DELETE body must be an array of 1–7 row ids.");
  }
  if (
    !value.every((id): id is string => typeof id === "string" && ID_PATTERN.test(id)) ||
    new Set(value).size !== value.length
  ) {
    throw new InputValidationError("DELETE body contains an invalid or duplicate row id.");
  }
  return value;
}

export function validateRowId(value: string): string {
  if (!ID_PATTERN.test(value)) throw new InputValidationError("Row id is invalid.");
  return value;
}

export function validateResumeLanguage(value: string): ResumeLanguage {
  if (value !== "ptBR" && value !== "enUS") {
    throw new InputValidationError("Resume language must be ptBR or enUS.");
  }
  return value;
}

export function createAdminSession(email: string): AdminSession {
  return { email: email.toLowerCase(), role: "admin" };
}

const PDF_SIGNATURE = "%PDF-";

export function validatePdf(rawBody: Uint8Array | undefined): Uint8Array {
  if (!rawBody || rawBody.length === 0) throw new InputValidationError("PDF body is required.");
  if (rawBody.length > 10 * 1024 * 1024) {
    throw new RequestTooLargeError("PDF exceeds the 10 MB limit.");
  }

  const signature = new TextEncoder().encode(PDF_SIGNATURE);
  const hasSignature = signature.every((byte, index) => rawBody[index] === byte);
  if (rawBody.length < 5 || !hasSignature) {
    throw new InputValidationError("Body does not have a PDF signature.");
  }
  return rawBody;
}

const VISITOR_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;
const PAGE_VIEW_PATH_SET: ReadonlySet<string> = new Set(PAGE_VIEW_PATHS);

/**
 * Endpoint de pageview é público: a validação é a única barreira contra alguém
 * inflar os contadores, então só passa rota conhecida, idioma conhecido e um
 * identificador de visitante no formato de UUID.
 */
export function validatePageView(value: unknown): PageViewInput {
  if (!isRecord(value)) throw new InputValidationError("Page view payload must be an object.");
  assertOnlyKeys(value, ["path", "language", "visitorId"]);

  if (typeof value.path !== "string" || !PAGE_VIEW_PATH_SET.has(value.path)) {
    throw new InputValidationError("Page view path is not tracked.");
  }
  if (value.language !== "ptBR" && value.language !== "enUS") {
    throw new InputValidationError("Page view language must be ptBR or enUS.");
  }
  if (typeof value.visitorId !== "string" || !VISITOR_ID_PATTERN.test(value.visitorId)) {
    throw new InputValidationError("Page view visitor id is invalid.");
  }

  return {
    path: value.path as PageViewPath,
    language: value.language,
    visitorId: value.visitorId,
  };
}

export function validateAnalyticsDays(value: string | null): number {
  if (value === null || value.trim() === "") return ANALYTICS_DEFAULT_DAYS;
  if (!/^\d{1,3}$/.test(value)) {
    throw new InputValidationError("Analytics window must be a whole number of days.");
  }

  const days = Number(value);
  if (days < 1 || days > ANALYTICS_MAX_DAYS) {
    throw new InputValidationError(
      `Analytics window must be between 1 and ${ANALYTICS_MAX_DAYS} days.`,
    );
  }
  return days;
}

// ============== Telemetria (erros do cliente + web vitals) ==============

export const TELEMETRY_SOURCES = ["front", "admin"] as const;
export type TelemetrySource = (typeof TELEMETRY_SOURCES)[number];

export const VITAL_METRICS = ["LCP", "CLS", "INP", "FCP", "TTFB"] as const;
export type VitalMetric = (typeof VITAL_METRICS)[number];

const VITAL_RATINGS = ["good", "needs-improvement", "poor"] as const;
export type VitalRating = (typeof VITAL_RATINGS)[number];

export interface ErrorReportInput {
  source: TelemetrySource;
  name: string;
  message: string;
  stack?: string;
  path?: string;
  extra?: JsonValue;
}

export interface VitalBeaconInput {
  source: TelemetrySource;
  metric: VitalMetric;
  value: number;
  rating?: VitalRating;
  path?: string;
  visitorId: string;
}

const TELEMETRY_SOURCE_SET: ReadonlySet<string> = new Set(TELEMETRY_SOURCES);
const VITAL_METRIC_SET: ReadonlySet<string> = new Set(VITAL_METRICS);
const VITAL_RATING_SET: ReadonlySet<string> = new Set(VITAL_RATINGS);

const MAX_ERROR_MESSAGE_CHARS = 2_000;
const MAX_ERROR_STACK_CHARS = 8_192;
const MAX_TELEMETRY_PATH_CHARS = 210;
const MAX_ERROR_EXTRA_CHARS = 4_000;
const MAX_VITAL_VALUE = 60_000;

const toOptionalText = (value: unknown, maxChars: number, label: string): string | undefined => {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") throw new InputValidationError(`${label} must be a string.`);
  return value.slice(0, maxChars) || undefined;
};

/** Campo auxiliar: inválido não derruba o relatório inteiro, só é descartado. */
function validateErrorExtra(value: unknown): JsonValue | undefined {
  if (value === undefined || value === null) return undefined;
  if (!validateJsonValue(value, 0, { nodes: 0 })) return undefined;
  if (byteLength(JSON.stringify(value) ?? "") > MAX_ERROR_EXTRA_CHARS) return undefined;
  return value as JsonValue;
}

/**
 * Beacon público: a validação é a única barreira (mesma tese do pageview) —
 * só source conhecido, campos conhecidos e tamanhos pequenos passam.
 */
export function validateErrorReport(value: unknown): ErrorReportInput {
  if (!isRecord(value)) throw new InputValidationError("Error report payload must be an object.");
  assertOnlyKeys(value, ["source", "name", "message", "stack", "path", "extra"]);

  if (typeof value.source !== "string" || !TELEMETRY_SOURCE_SET.has(value.source)) {
    throw new InputValidationError("Error report source is invalid.");
  }
  if (typeof value.message !== "string" || value.message.trim().length === 0) {
    throw new InputValidationError("Error report message is required.");
  }

  return {
    source: value.source as TelemetrySource,
    name: toOptionalText(value.name, 120, "Error report name") ?? "Error",
    message: value.message.slice(0, MAX_ERROR_MESSAGE_CHARS),
    stack: toOptionalText(value.stack, MAX_ERROR_STACK_CHARS, "Error report stack"),
    path: toOptionalText(value.path, MAX_TELEMETRY_PATH_CHARS, "Error report path"),
    extra: validateErrorExtra(value.extra),
  };
}

export function validateVitalBeacon(value: unknown): VitalBeaconInput {
  if (!isRecord(value)) throw new InputValidationError("Web vitals payload must be an object.");
  assertOnlyKeys(value, ["source", "metric", "value", "rating", "path", "visitorId"]);

  if (typeof value.source !== "string" || !TELEMETRY_SOURCE_SET.has(value.source)) {
    throw new InputValidationError("Web vitals source is invalid.");
  }
  if (typeof value.metric !== "string" || !VITAL_METRIC_SET.has(value.metric)) {
    throw new InputValidationError("Web vitals metric is not tracked.");
  }
  if (
    typeof value.value !== "number" ||
    !Number.isFinite(value.value) ||
    value.value < 0 ||
    value.value > MAX_VITAL_VALUE
  ) {
    throw new InputValidationError("Web vitals value is out of range.");
  }
  if (typeof value.visitorId !== "string" || !VISITOR_ID_PATTERN.test(value.visitorId)) {
    throw new InputValidationError("Web vitals visitor id is invalid.");
  }

  let rating: VitalRating | undefined;
  if (value.rating !== undefined) {
    if (typeof value.rating !== "string" || !VITAL_RATING_SET.has(value.rating)) {
      throw new InputValidationError("Web vitals rating is invalid.");
    }
    rating = value.rating as VitalRating;
  }

  return {
    source: value.source as TelemetrySource,
    metric: value.metric as VitalMetric,
    value: value.value,
    rating,
    path: toOptionalText(value.path, MAX_TELEMETRY_PATH_CHARS, "Web vitals path"),
    visitorId: value.visitorId,
  };
}
