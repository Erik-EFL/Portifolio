import assert from "node:assert/strict";
import {
  listResumeAvailability,
  readResumeFile,
  resumeDownloadResponse,
  saveResumeFile,
} from "./resumes.ts";
import { createSupabaseClient, type SupabaseConfig } from "./supabase-client.ts";
import { ApiError } from "./errors.ts";

const CONFIG: SupabaseConfig = {
  url: "https://projeto.supabase.co",
  serviceKey: "sb_secret_teste",
  bucket: "resume",
  analyticsTable: "analytics_daily",
};

function createFetch(responses: Array<() => Response | Promise<Response>>) {
  let index = 0;
  const fakeFetch = (async () => {
    const next = responses[index++];
    if (!next) throw new Error("fetch chamado mais vezes que o esperado");
    return next();
  }) as typeof fetch;
  return { fakeFetch };
}

const json = (body: unknown, status = 200): (() => Response) =>
  () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });

const client = (fetchImpl: typeof fetch) => createSupabaseClient(CONFIG, fetchImpl);

Deno.test("disponibilidade: soma o que está no bucket", async () => {
  const { fakeFetch } = createFetch([json([{ name: "ptBR.pdf" }, { name: "resumes/enUS.pdf" }])]);

  const availability = await listResumeAvailability(client(fakeFetch));

  assert.deepEqual(availability, { ptBR: true, enUS: true });
});

Deno.test("disponibilidade: Storage fora do ar é 502 RESUME_STORAGE_UNAVAILABLE", async () => {
  const { fakeFetch } = createFetch([
    () => {
      throw new TypeError("fetch failed");
    },
  ]);

  await assert.rejects(
    () => listResumeAvailability(client(fakeFetch)),
    (error: unknown) =>
      error instanceof ApiError &&
      error.status === 502 &&
      error.code === "RESUME_STORAGE_UNAVAILABLE",
  );
});

Deno.test("save: grava com upsert; falha de gravação é erro (fonte principal)", async () => {
  const { fakeFetch } = createFetch([json({ Key: "resumes/ptBR.pdf" })]);
  await saveResumeFile(client(fakeFetch), "ptBR", new TextEncoder().encode("%PDF-1.4"));

  const { fakeFetch: failing } = createFetch([json({ message: "boom" }, 500)]);
  await assert.rejects(
    () => saveResumeFile(client(failing), "ptBR", new TextEncoder().encode("%PDF-1.4")),
    (error: unknown) => error instanceof ApiError && error.code === "RESUME_STORAGE_UNAVAILABLE",
  );
});

Deno.test("read: objeto ausente é null; erro real é indisponibilidade", async () => {
  const { fakeFetch } = createFetch([json({ message: "not found" }, 404)]);
  assert.equal(await readResumeFile(client(fakeFetch), "enUS"), null);

  const { fakeFetch: unavailable } = createFetch([json({ message: "boom" }, 500)]);
  await assert.rejects(
    () => readResumeFile(client(unavailable), "enUS"),
    (error: unknown) => error instanceof ApiError && error.code === "RESUME_STORAGE_UNAVAILABLE",
  );
});

Deno.test("download público: resposta com headers de cache e origem", async () => {
  const pdfBytes = new TextEncoder().encode("%PDF-1.4");
  const { fakeFetch } = createFetch([
    () =>
      new Response(new Uint8Array(pdfBytes).buffer as ArrayBuffer, {
        status: 200,
        headers: { "content-type": "application/pdf" },
      }),
  ]);

  const response = await resumeDownloadResponse(client(fakeFetch), "ptBR", new Headers());

  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Content-Type"), "application/pdf");
  assert.equal(response.headers.get("Content-Disposition"), 'attachment; filename="resume-ptBR.pdf"');
  assert.equal(response.headers.get("Cache-Control"), "public, max-age=300");
  assert.equal(response.headers.get("X-Resume-Source"), "supabase");
  const actual = new Uint8Array(await response.arrayBuffer());
  assert.equal(new TextDecoder().decode(actual), "%PDF-1.4");
});

Deno.test("download público: 404 RESUME_NOT_FOUND quando não há PDF (sem 502)", async () => {
  const { fakeFetch } = createFetch([json({ message: "not found" }, 404)]);
  await assert.rejects(
    () => resumeDownloadResponse(client(fakeFetch), "enUS"),
    (error: unknown) =>
      error instanceof ApiError && error.status === 404 && error.code === "RESUME_NOT_FOUND",
  );
});

Deno.test("storage sem configuração: 503 explícito", async () => {
  const unconfigured = createSupabaseClient(null);
  await assert.rejects(
    () => listResumeAvailability(unconfigured),
    (error: unknown) => error instanceof ApiError && error.status === 503,
  );
});
