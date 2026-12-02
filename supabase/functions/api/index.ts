import { requireAdministrator } from "./admin-auth.ts";
import { recordPageView, requireAnalyticsClient } from "./analytics.ts";
import { resolveCors, type CorsOutcome } from "./cors.ts";
import {
  createContentRows,
  deleteContentRows,
  getContentRow,
  listContentRows,
  requireSupabaseClient,
  updateContentRow,
} from "./content.ts";
import { getSupabaseClient } from "./supabase-client.ts";
import { listResumeAvailability, resumeDownloadResponse, saveResumeFile } from "./resumes.ts";
import { ApiError, sendError, COMMON_HEADERS } from "./errors.ts";
import {
  createAdminSession,
  parseJsonBody,
  RequestTooLargeError,
  validateAnalyticsDays,
  validateCreateRows,
  validateDeleteIds,
  validatePageView,
  validatePdf,
  validateResumeLanguage,
  validateRowId,
  validateUpdateRow,
} from "./validation.ts";

/**
 * API do portfólio como Edge Function única. Mantém o contrato da API antiga
 * (`{ error: { code, message } }`, rotas `/api/...`), só que o backend agora
 * é todo no Supabase: Auth (JWT), Postgres (conteúdo + analytics) e Storage
 * (currículos).
 */

export function parseRoute(pathname: string): string {
  // O front chama `${PORTFOLIO_ADMIN_API_URL}/api/...`; na edge a URL completa é
  // /functions/v1/api/api/... — desconta o prefixo de deploy e, por segurança,
  // qualquer "/api" inicial repetido, então dev/hosted rotam igual.
  let path = pathname.replace(/^\/functions\/v1\/[^/]+/, "");
  while (/^\/api(\/|$)/.test(path)) {
    path = path.slice("/api".length);
  }
  return path;
}

function respond(
  status: number,
  body: unknown,
  corsHeaders: Headers,
  extra?: Record<string, string>,
): Response {
  const headers = new Headers(corsHeaders);
  for (const [key, value] of Object.entries(COMMON_HEADERS)) {
    if (!headers.has(key)) headers.set(key, value);
  }
  if (extra) {
    for (const [key, value] of Object.entries(extra)) headers.set(key, value);
  }

  if (body === null) return new Response(null, { status, headers });
  headers.set("Content-Type", "application/json");
  return new Response(JSON.stringify(body), { status, headers });
}
function requireJsonContentType(request: Request): void {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json.");
  }
}

function requirePdfContentType(request: Request): void {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/pdf") {
    throw new ApiError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/pdf.");
  }
}

/** Caminho inválido em `/rows/<id>` é rota 404, não 400 de payload. */
function parsePathSegment(value: string | undefined): string {
  if (!value) throw new ApiError(404, "NOT_FOUND", "Endpoint was not found.");
  try {
    return validateRowId(decodeURIComponent(value));
  } catch {
    throw new ApiError(404, "NOT_FOUND", "Endpoint was not found.");
  }
}

async function readRawBody(request: Request): Promise<Uint8Array> {
  return new Uint8Array(await request.arrayBuffer());
}

export async function handleRequest(request: Request): Promise<Response> {
  const requestId = crypto.randomUUID();
  let cors: CorsOutcome | undefined;
  try {
    const outcome = resolveCors(request.headers.get("origin"));
    if (!outcome.ok) {
      return sendError(requestId, outcome.error);
    }
    cors = outcome;
    const corsHeaders = cors.headers;

    if (request.method === "OPTIONS") {
      return respond(204, null, corsHeaders);
    }

    const route = parseRoute(new URL(request.url).pathname);
    const client = getSupabaseClient();

    if (route === "/session" && request.method === "GET") {
      const email = await requireAdministrator(request);
      return respond(200, createAdminSession(email), corsHeaders);
    }

    if (route === "/resumes" && request.method === "GET") {
      return respond(200, await listResumeAvailability(client), corsHeaders);
    }

    if (route === "/rows" && request.method === "GET") {
      return respond(200, await listContentRows(requireSupabaseClient()), corsHeaders);
    }

    if (route === "/analytics/pageview" && request.method === "POST") {
      requireJsonContentType(request);
      const pageView = validatePageView(parseJsonBody(await readRawBody(request)));
      await recordPageView(pageView, client);
      return respond(204, null, corsHeaders);
    }

    if (route === "/analytics" && request.method === "GET") {
      await requireAdministrator(request);
      const days = validateAnalyticsDays(new URL(request.url).searchParams.get("days"));
      return respond(200, await requireAnalyticsClient(client, days), corsHeaders);
    }

    if (route.startsWith("/rows/") && request.method === "GET") {
      return respond(
        200,
        await getContentRow(
          requireSupabaseClient(),
          parsePathSegment(route.slice("/rows/".length)),
        ),
        corsHeaders,
      );
    }

    if (route === "/rows" && ["POST", "PUT", "DELETE"].includes(request.method)) {
      await requireAdministrator(request);
      requireJsonContentType(request);
      const supabase = requireSupabaseClient();

      if (request.method === "POST") {
        const rows = validateCreateRows(parseJsonBody(await readRawBody(request)));
        return respond(200, await createContentRows(supabase, rows), corsHeaders);
      }
      if (request.method === "PUT") {
        const row = validateUpdateRow(parseJsonBody(await readRawBody(request)));
        return respond(200, await updateContentRow(supabase, row), corsHeaders);
      }
      const ids = validateDeleteIds(parseJsonBody(await readRawBody(request)));
      await deleteContentRows(supabase, ids);
      return respond(204, null, corsHeaders);
    }

    const resumeMatch = route.match(/^\/resumes\/([^/]+)$/);
    if (resumeMatch && request.method === "GET") {
      const language = validateResumeLanguage(decodeURIComponent(resumeMatch[1]));
      return await resumeDownloadResponse(client, language, corsHeaders);
    }
    if (resumeMatch && request.method === "POST") {
      await requireAdministrator(request);
      requirePdfContentType(request);
      const contentLength = request.headers.get("content-length");
      if (
        contentLength &&
        (!/^\d+$/.test(contentLength) || Number(contentLength) > 10 * 1024 * 1024)
      ) {
        throw new RequestTooLargeError("PDF exceeds the 10 MB limit.");
      }
      const language = validateResumeLanguage(decodeURIComponent(resumeMatch[1]));
      const pdf = validatePdf(await readRawBody(request));
      await saveResumeFile(client, language, pdf);
      return respond(200, { language, message: "Resume uploaded." }, corsHeaders);
    }

    throw new ApiError(404, "NOT_FOUND", "Endpoint was not found.");
  } catch (error) {
    return sendError(requestId, error, cors?.headers);
  }
}

Deno.serve((request: Request) => handleRequest(request));
