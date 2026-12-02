import assert from "node:assert/strict";
import {
  SupabaseError,
  createSupabaseClient,
  readSupabaseConfig,
  type SupabaseConfig,
} from "./supabase-client.ts";
import type { EnvSource } from "./env.ts";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

const envSource = (values: Record<string, string | undefined>): EnvSource => ({
  get: (name: string) => values[name],
});

const CONFIG: SupabaseConfig = {
  url: "https://projeto.supabase.co",
  serviceKey: "sb_secret_teste",
  bucket: "resume",
  analyticsTable: "analytics_daily",
};

interface Call {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string;
}

/** `fetch` falso: registra as chamadas e devolve respostas na ordem dada. */
function createFetch(responses: Array<() => Response | Promise<Response>>) {
  const calls: Call[] = [];
  let index = 0;

  const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const headers: Record<string, string> = {};
    new Headers(init?.headers).forEach((value, key) => {
      headers[key] = value;
    });
    calls.push({
      url: String(input),
      method: init?.method ?? "GET",
      headers,
      body: typeof init?.body === "string" ? init.body : undefined,
    });
    const next = responses[index++];
    if (!next) throw new Error("fetch chamado mais vezes que o esperado");
    return next();
  }) as typeof fetch;

  return { fakeFetch, calls };
}

const json = (body: unknown, status = 200): (() => Response) =>
  () =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "content-type": "application/json" },
    });

const noContent = () => () => new Response(null, { status: 204 });

Deno.test("readSupabaseConfig: rejeita chave publicável e URL inválida", () => {
  assert.equal(
    readSupabaseConfig(envSource({ SUPABASE_URL: "https://x.supabase.co", SUPABASE_KEY: "sb_publishable_x" })),
    null,
  );
  assert.equal(
    readSupabaseConfig(envSource({ SUPABASE_URL: "nao-e-url", SUPABASE_SECRET_KEY: "k" })),
    null,
  );
  assert.equal(
    readSupabaseConfig(envSource({ SUPABASE_URL: "ftp://x.supabase.co", SUPABASE_SECRET_KEY: "k" })),
    null,
  );
});

Deno.test("readSupabaseConfig: aceita SERVICE_ROLE, normaliza URL e aplica padrões", () => {
  const config = readSupabaseConfig(
    envSource({
      SUPABASE_URL: "  https://projeto.supabase.co/  ",
      SUPABASE_SERVICE_ROLE_KEY: " k ",
    }),
  );
  assert.deepEqual(config, {
    url: "https://projeto.supabase.co",
    serviceKey: "k",
    bucket: "resume",
    analyticsTable: "analytics_daily",
  });
});

Deno.test("readSupabaseConfig: respeita override de bucket e analytics", () => {
  const config = readSupabaseConfig(
    envSource({
      SUPABASE_URL: "https://projeto.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "legacy",
      SUPABASE_STORAGE_BUCKET: "curriculos",
      SUPABASE_ANALYTICS_TABLE: "acessos",
    }),
  );
  assert.equal(config?.bucket, "curriculos");
  assert.equal(config?.analyticsTable, "acessos");
});

Deno.test("cliente: escritas/lidas sem configuração não tocam a rede", async () => {
  const { fakeFetch, calls } = createFetch([]);
  const client = createSupabaseClient(null, fakeFetch);

  await client.insertRows("navigation", [{ language: "ptBR" }]);
  await client.deleteAllRows("navigation");
  await client.uploadObject("resumes/ptBR.pdf", bytes("x"), "application/pdf");

  assert.equal(client.configured, false);
  assert.equal(calls.length, 0);
  await assert.rejects(
    () => client.listRows("navigation"),
    (error: unknown) => {
      assert.ok(error instanceof SupabaseError);
      assert.equal(error.code, "SUPABASE_NOT_CONFIGURED");
      return true;
    },
  );
  await assert.rejects(
    () => client.callRpc("record_page_view", {}),
    (error: unknown) => error instanceof SupabaseError,
  );
});

Deno.test("cliente: listagem pagina e leva as duas credenciais", async () => {
  const page = (ids: number[]) => json(ids.map((id) => ({ id, language: "ptBR" })));
  const { fakeFetch, calls } = createFetch([
    page(Array.from({ length: 1000 }, (_, index) => index + 1)),
    page([1001, 1002]),
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  const rows = await client.listRows("navigation");

  assert.equal(rows.length, 1002);
  assert.equal(rows[1001].id, 1002);
  assert.equal(calls[0].headers.apikey, "sb_secret_teste");
  assert.equal(calls[0].headers.authorization, "Bearer sb_secret_teste");
  assert.match(calls[1].url, /rest\/v1\/navigation\?select=\*&order=id\.asc&limit=1000&offset=1000$/);
});

Deno.test("cliente: inserção é POST em lote com return=minimal", async () => {
  const { fakeFetch, calls } = createFetch([noContent()]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await client.insertRows("home", [
    { language: "ptBR", circle: "Sou", name: "Erik" },
    { language: "enUS", circle: "I'm", name: "Erik" },
  ]);

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].url, "https://projeto.supabase.co/rest/v1/home");
  assert.match(calls[0].headers.prefer, /return=minimal/);
  const body = JSON.parse(calls[0].body ?? "[]") as Array<Record<string, unknown>>;
  assert.equal(body.length, 2);
  assert.deepEqual(body[0], { language: "ptBR", circle: "Sou", name: "Erik" });
});

Deno.test("cliente: inserção de lista vazia não chama a rede", async () => {
  const { fakeFetch, calls } = createFetch([]);
  const client = createSupabaseClient(CONFIG, fakeFetch);
  await client.insertRows("about", []);
  assert.equal(calls.length, 0);
});

Deno.test("cliente: DELETE por tabela filtra IDs não nulos para limpar tudo", async () => {
  const { fakeFetch, calls } = createFetch([noContent()]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await client.deleteAllRows("navigation");

  assert.equal(calls.length, 1);
  assert.equal(calls[0].method, "DELETE");
  assert.equal(calls[0].url, "https://projeto.supabase.co/rest/v1/navigation?id=not.is.null");
});

Deno.test("cliente: DELETE com filtro codifica coluna e valor", async () => {
  const { fakeFetch, calls } = createFetch([noContent()]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await client.deleteRowsBy("skills", "section", "skillsDetails");

  assert.equal(calls[0].method, "DELETE");
  assert.equal(calls[0].url, "https://projeto.supabase.co/rest/v1/skills?section=eq.skillsDetails");
});

Deno.test("cliente: RPC chama o endpoint de função do PostgREST", async () => {
  const { fakeFetch, calls } = createFetch([noContent()]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await client.callRpc("record_page_view", { p_date: "2026-11-26", p_visitor_id: "v1" });

  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].url, "https://projeto.supabase.co/rest/v1/rpc/record_page_view");
  assert.deepEqual(JSON.parse(calls[0].body ?? "{}"), {
    p_date: "2026-11-26",
    p_visitor_id: "v1",
  });
});

Deno.test("cliente: leitura diária de analytics filtra por data e ordena", async () => {
  const { fakeFetch, calls } = createFetch([
    json([
      { date: "2026-11-26", views: 4, visitors: 2, paths: { home: 4 }, languages: { ptBR: 4 } },
    ]),
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  const rows = await client.listDailyAnalytics("2026-11-01", 30);

  assert.equal(rows[0].date, "2026-11-26");
  assert.equal(rows[0].views, 4);
  assert.match(
    calls[0].url,
    /rest\/v1\/analytics_daily\?select=date,views,visitors,paths,languages&date=gte\.2026-11-01&order=date\.asc&limit=30$/,
  );
});

Deno.test("cliente: resposta inválida em erro 502", async () => {
  const { fakeFetch } = createFetch([json({ erro: true })]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await assert.rejects(
    () => client.listRows("navigation"),
    (error: unknown) => {
      assert.ok(error instanceof SupabaseError);
      assert.equal(error.status, 502);
      assert.equal(error.code, "SUPABASE_INVALID_RESPONSE");
      return true;
    },
  );
});

Deno.test("cliente: propaga status e mensagem do Supabase", async () => {
  const { fakeFetch } = createFetch([
    json({ message: 'relation "skills" does not exist' }, 404),
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await assert.rejects(
    () => client.listRows("skills"),
    (error: unknown) => {
      assert.ok(error instanceof SupabaseError);
      assert.equal(error.status, 404);
      assert.match(error.message, /skills/);
      return true;
    },
  );
});

Deno.test("cliente: falha de rede vira indisponibilidade", async () => {
  const { fakeFetch } = createFetch([
    () => {
      throw new TypeError("fetch failed");
    },
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await assert.rejects(
    () => client.listRows("skills"),
    (error: unknown) => {
      assert.ok(error instanceof SupabaseError);
      assert.equal(error.status, 502);
      assert.equal(error.code, "SUPABASE_UNAVAILABLE");
      return true;
    },
  );
});

Deno.test("cliente: envia objeto para o bucket com upsert", async () => {
  const { fakeFetch, calls } = createFetch([json({ Key: "resumes/ptBR.pdf" }, 200)]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  await client.uploadObject("resumes/ptBR.pdf", bytes("%PDF-1.4"), "application/pdf");

  const [call] = calls;
  assert.equal(call.method, "POST");
  assert.equal(call.url, "https://projeto.supabase.co/storage/v1/object/resume/resumes/ptBR.pdf");
  assert.equal(call.headers["x-upsert"], "true");
  assert.equal(call.headers["content-type"], "application/pdf");
});

Deno.test("cliente: baixa objeto", async () => {
  const { fakeFetch } = createFetch([
    () => new Response(bytes("%PDF-1.4") as unknown as BodyInit, { status: 200 }),
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  const body = await client.downloadObject("resumes/enUS.pdf");

  assert.equal(new TextDecoder().decode(body), "%PDF-1.4");
});

Deno.test("cliente: lista nomes do bucket e descarta o que não tem nome", async () => {
  const { fakeFetch, calls } = createFetch([
    json([{ name: "resumes/ptBR.pdf" }, { name: "resumes/enUS.pdf" }, { id: "x" }, 1]),
  ]);
  const client = createSupabaseClient(CONFIG, fakeFetch);

  assert.deepEqual(await client.listObjectNames("resumes"), [
    "resumes/ptBR.pdf",
    "resumes/enUS.pdf",
  ]);
  assert.match(calls[0].url, /\/storage\/v1\/object\/list\/resume$/);
  assert.equal(JSON.parse(String(calls[0].body)).prefix, "resumes");
});
