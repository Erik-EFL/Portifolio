import { ApiError } from "./errors.ts";
import type { SupabaseClient } from "./supabase-client.ts";
import {
  ANALYTICS_MAX_DAYS,
  PAGE_VIEW_PATHS,
  type PageViewInput,
  type PageViewPath,
  type ResumeLanguage,
} from "./validation.ts";

/**
 * Contadores de acesso agora vivem em duas tabelas do Postgres:
 *
 * - `analytics_daily` (uma linha por dia, PK = data) com totais por rota e
 *   idioma em jsonb. O incremento é atômico porque a migração expõe a função
 *   `record_page_view` — o cliente nunca escreve direto;
 * - `analytics_visitor_days` (PK `<data>_<visitorId>`): o INSERT que "falha"
 *   silenciosamente no conflito identifica a primeira visita do dia e é o que
 *   impede o mesmo navegador de inflar "visitantes únicos".
 *
 * A leitura é a mesma série da API antiga (`summarizeDailyDocuments`), só que
 * alimentada por PostgREST em vez de Firestore.
 */

export const ANALYTICS_TIME_ZONE = "America/Sao_Paulo";

export interface DailyAnalytics {
  date: string;
  views: number;
  visitors: number;
  paths: Record<PageViewPath, number>;
  languages: Record<ResumeLanguage, number>;
}

export interface AnalyticsTotals {
  views: number;
  visitors: number;
  paths: Record<PageViewPath, number>;
  languages: Record<ResumeLanguage, number>;
  days: number;
}

export interface AnalyticsSummary {
  generatedAt: string;
  timeZone: string;
  days: DailyAnalytics[];
  totals: AnalyticsTotals;
}

export interface DailyAnalyticsDocument {
  id: string;
  data: Record<string, unknown>;
}

const DAY_MS = 86_400_000;

/** "Hoje" é o dia em Brasília; em UTC a virada acontece às 21h locais. */
const dateKeyFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: ANALYTICS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const analyticsDateKey = (now: Date = new Date()): string => dateKeyFormatter.format(now);

/**
 * Meio-dia UTC como âncora: somar dias em milissegundos a partir da meia-noite
 * local erra em fuso com horário de verão (o dia pode ter 23 ou 25 horas).
 */
export const shiftDateKey = (dateKey: string, dayDelta: number): string => {
  const anchor = new Date(`${dateKey}T12:00:00Z`);
  return analyticsDateKey(new Date(anchor.getTime() + dayDelta * DAY_MS));
};

const emptyPaths = (): Record<PageViewPath, number> => ({
  home: 0,
  about: 0,
  skills: 0,
  projects: 0,
  contact: 0,
});

const emptyLanguages = (): Record<ResumeLanguage, number> => ({ ptBR: 0, enUS: 0 });

/** Contador gravado por um cliente nunca é confiável: aceita só inteiro ≥ 0. */
const toCount = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.trunc(value) : 0;

const toPathCounts = (value: unknown): Record<PageViewPath, number> => {
  const counts = emptyPaths();
  if (typeof value !== "object" || value === null) return counts;
  const record = value as Record<string, unknown>;
  for (const path of PAGE_VIEW_PATHS) counts[path] = toCount(record[path]);
  return counts;
};

const toLanguageCounts = (value: unknown): Record<ResumeLanguage, number> => {
  const counts = emptyLanguages();
  if (typeof value !== "object" || value === null) return counts;
  const record = value as Record<string, unknown>;
  counts.ptBR = toCount(record.ptBR);
  counts.enUS = toCount(record.enUS);
  return counts;
};

/**
 * Monta a série do mais antigo para o mais novo, preenchendo com zero os dias
 * sem documento. Sem isso a tela mostraria um gráfico com buracos silenciosos.
 */
export const summarizeDailyDocuments = (
  documents: readonly DailyAnalyticsDocument[],
  days: number,
  now: Date = new Date(),
): AnalyticsSummary => {
  const windowDays = Math.min(Math.max(Math.trunc(days), 1), ANALYTICS_MAX_DAYS);
  const byDate = new Map(documents.map((document) => [document.id, document.data]));
  const today = analyticsDateKey(now);
  const totals: AnalyticsTotals = {
    views: 0,
    visitors: 0,
    paths: emptyPaths(),
    languages: emptyLanguages(),
    days: windowDays,
  };
  const series: DailyAnalytics[] = [];

  for (let offset = windowDays - 1; offset >= 0; offset--) {
    const date = shiftDateKey(today, -offset);
    const data = byDate.get(date) ?? {};
    const day: DailyAnalytics = {
      date,
      views: toCount(data.views),
      visitors: toCount(data.visitors),
      paths: toPathCounts(data.paths),
      languages: toLanguageCounts(data.languages),
    };

    series.push(day);
    totals.views += day.views;
    totals.visitors += day.visitors;
    for (const path of PAGE_VIEW_PATHS) totals.paths[path] += day.paths[path];
    totals.languages.ptBR += day.languages.ptBR;
    totals.languages.enUS += day.languages.enUS;
  }

  return {
    generatedAt: now.toISOString(),
    timeZone: ANALYTICS_TIME_ZONE,
    days: series,
    totals,
  };
};

/** A função `record_page_view` (SQL) faz o incremento atômico no servidor. */
export async function recordPageView(
  pageView: PageViewInput,
  client: SupabaseClient,
): Promise<void> {
  await client.callRpc("record_page_view", {
    p_date: analyticsDateKey(),
    p_path: pageView.path,
    p_language: pageView.language,
    p_visitor_id: pageView.visitorId,
  });
}

export async function requireAnalyticsClient(
  client: SupabaseClient,
  days: number,
): Promise<AnalyticsSummary> {
  if (!client.configured) {
    throw new ApiError(503, "ANALYTICS_NOT_CONFIGURED", "Analytics service is not configured.");
  }

  // A janela é recortada pela data (>= corte) em ordem crescente: a chave da
  // tabela é a data, então isso é varredura por índice no Postgres.
  const today = analyticsDateKey();
  const cutoff = shiftDateKey(today, -(Math.min(Math.max(days, 1), ANALYTICS_MAX_DAYS) - 1));
  const rows = await client.listDailyAnalytics(cutoff, days);

  // PostgREST devolve as colunas cruas; valores inválidos são normalizados por
  // `summarizeDailyDocuments`, então o mapeamento aqui é apenas estrutural.
  const asRecord = (value: unknown): Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : {};

  return summarizeDailyDocuments(
    rows
      .filter((row) => typeof row.date === "string")
      .map((row) => ({
        id: row.date as string,
        data: asRecord({
          views: row.views,
          visitors: row.visitors,
          paths: row.paths,
          languages: row.languages,
        }),
      })),
    days,
  );
}
