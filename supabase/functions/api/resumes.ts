import { ApiError } from "./errors.ts";
import type { SupabaseClient } from "./supabase-client.ts";
import type { ResumeLanguage } from "./validation.ts";

/**
 * O Storage do Supabase (`bucket resume`) é o único destino dos currículos:
 * o download público e o upload do admin passam pela function, que assina com
 * a service role — o bucket segue privado e o navegador nunca fala com ele.
 */

const RESUME_CACHE_CONTROL = "public, max-age=300";
const RESUME_FOLDER = "resumes";

export interface ResumeAvailability {
  ptBR: boolean;
  enUS: boolean;
}

/** Caminho do objeto dentro do bucket (`resumes/<idioma>.pdf`). */
export function resumeObjectPath(language: ResumeLanguage): string {
  return `${RESUME_FOLDER}/${language}.pdf`;
}

function requireConfigured(client: SupabaseClient): void {
  if (!client.configured) {
    throw new ApiError(
      503,
      "RESUME_STORAGE_UNAVAILABLE",
      "Resume service is unavailable. (fonte: supabase, sem configuração)",
    );
  }
}

const describeFailure = (error: unknown): string =>
  error instanceof Error ? error.message : String(error ?? "erro desconhecido");

/** Erro do Storage vai completo para o log e genérico para o navegador. */
function storageUnavailable(error: unknown): ApiError {
  console.error("[resumes] falha no Storage (fonte: supabase):", describeFailure(error));
  return new ApiError(
    502,
    "RESUME_STORAGE_UNAVAILABLE",
    "Resume service is unavailable. (fonte: supabase)",
  );
}

/** `null` = o objeto não existe; erro = Storage fora do ar. */
export async function readResumeFile(
  client: SupabaseClient,
  language: ResumeLanguage,
): Promise<Uint8Array | null> {
  try {
    return await client.downloadObject(resumeObjectPath(language));
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status === 404 || status === 400) return null;
    throw storageUnavailable(error);
  }
}

export async function saveResumeFile(
  client: SupabaseClient,
  language: ResumeLanguage,
  pdf: Uint8Array,
): Promise<void> {
  requireConfigured(client);
  try {
    await client.uploadObject(resumeObjectPath(language), pdf, "application/pdf");
  } catch (error) {
    throw storageUnavailable(error);
  }
}

export async function listResumeAvailability(client: SupabaseClient): Promise<ResumeAvailability> {
  requireConfigured(client);
  try {
    const names = await client.listObjectNames(RESUME_FOLDER);
    const files = new Set(names);
    // A listagem do Storage devolve o nome RELATIVO ao prefixo ("ptBR.pdf");
    // aceitar o caminho inteiro também evita depender desse detalhe.
    const hasResume = (language: ResumeLanguage): boolean =>
      files.has(`${language}.pdf`) || files.has(`${RESUME_FOLDER}/${language}.pdf`);
    return { ptBR: hasResume("ptBR"), enUS: hasResume("enUS") };
  } catch (error) {
    throw storageUnavailable(error);
  }
}

/** Resposta de download pronta: cacheável (o próprio Storage já marca 300s). */
export async function resumeDownloadResponse(
  client: SupabaseClient,
  language: ResumeLanguage,
  corsHeaders?: Headers,
): Promise<Response> {
  const headers = new Headers(corsHeaders);
  headers.set("Content-Type", "application/pdf");
  headers.set("Content-Disposition", `attachment; filename="resume-${language}.pdf"`);
  headers.set("Cache-Control", RESUME_CACHE_CONTROL);
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Resume-Source", "supabase");

  const pdf = await readResumeFile(client, language);
  if (!pdf) {
    throw new ApiError(404, "RESUME_NOT_FOUND", "Requested resume was not found.");
  }
  // TS 6 tipa Uint8Array<ArrayBufferLike> e o BodyInit da lib DOM espera
  // ArrayBuffer concreto; o runtime aceita o buffer — cast explícito.
  return new Response(pdf as unknown as BodyInit, { status: 200, headers });
}
