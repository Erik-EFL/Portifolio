import assert from "node:assert/strict";
import {
  createContentRows,
  deleteContentRows,
  getContentRow,
  listContentRows,
  updateContentRow,
} from "./content.ts";
import { createSupabaseClient, type SupabaseClient, type SupabaseConfig } from "./supabase-client.ts";
import { ApiError } from "./errors.ts";

const CONFIG: SupabaseConfig = {
  url: "https://projeto.supabase.co",
  serviceKey: "sb_secret_teste",
  bucket: "resume",
  analyticsTable: "analytics_daily",
};

interface Call {
  url: string;
  method: string;
  body?: string;
}

function createFetch() {
  const calls: Call[] = [];
  /** Comportamento mínimo de PostgREST: DELETE limpa, POST insere, GET lista. */
  const tables = new Map<string, Record<string, unknown>[]>();
  const fakeFetch = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = new URL(String(input));
    calls.push({
      url: url.pathname + url.search,
      method: init?.method ?? "GET",
      body: typeof init?.body === "string" ? init.body : undefined,
    });
    const table = decodeURIComponent(url.pathname.replace("/rest/v1/", ""));
    const method = init?.method ?? "GET";

    if (method === "GET") {
      return new Response(JSON.stringify(tables.get(table) ?? []), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    if (method === "POST") {
      const raw = init?.body;
      const rows = JSON.parse(typeof raw === "string" ? raw : "[]") as Record<string, unknown>[];
      const current = tables.get(table) ?? [];
      current.push(...rows);
      tables.set(table, current);
      return new Response(null, { status: 201 });
    }
    if (method === "DELETE") {
      const filter = url.search; // ?section=eq.skills etc.
      const match = filter.match(/([A-Za-z_]+)=eq\.([^&]+)/);
      if (!match) {
        tables.set(table, []);
      } else {
        const column = decodeURIComponent(match[1]);
        const value = decodeURIComponent(match[2]);
        tables.set(
          table,
          (tables.get(table) ?? []).filter((row) => row[column] !== value),
        );
      }
      return new Response(null, { status: 204 });
    }
    if (method === "PATCH") {
      return new Response(null, { status: 204 });
    }
    return new Response("unexpected", { status: 500 });
  }) as typeof fetch;

  return { fakeFetch, calls, tables };
}

const client = (fetchImpl: typeof fetch): SupabaseClient => createSupabaseClient(CONFIG, fetchImpl);

const navigationRows = [
  { id: 1, language: "ptBR", name: "Inicio", link: "/" },
  { id: 2, language: "ptBR", name: "Sobre", link: "/about" },
  { id: 3, language: "enUS", name: "Home", link: "/" },
];

Deno.test("listContentRows: compõe as 7 seções com o mesmo jsonb do contrato", async () => {
  const { fakeFetch, tables } = createFetch();
  tables.set("navigation", navigationRows);
  tables.set("footer", []);
  tables.set("copyright", [{ id: 1, language: "ptBR", copyright: "© 2022 Erik" }]);
  tables.set("home", [
    {
      id: 1,
      language: "ptBR",
      circle: "Sou",
      name: "Erik Ferreira Lima",
      title: "Desenvolvedor Front-end",
      description: "Parágrafo 1\n\nParágrafo 2",
      link: "Sobre o desenvolvedor",
    },
  ]);
  tables.set("about", [{ id: 1, language: "ptBR", description: "Sobre mim." }]);
  tables.set("skills", [
    {
      id: 1,
      section: "skills",
      language: "ptBR",
      category: "Soft Skills",
      category_index: 0,
      skill_index: 0,
      skill_name: "Boa comunicação",
      level: null,
    },
  ]);

  const rows = await listContentRows(client(fakeFetch));

  assert.deepEqual(
    rows.map((row) => row.key),
    ["navigation", "footer", "footerCopyright", "home", "about", "skills", "skillsDetails"],
  );
  assert.deepEqual(
    rows.map((row) => row._id),
    rows.map((row) => row.key),
    "_id = chave da seção",
  );
  assert.deepEqual(rows[0].value, [
    {
      language: "ptBR",
      items: [
        { name: "Inicio", link: "/" },
        { name: "Sobre", link: "/about" },
      ],
    },
    { language: "enUS", items: [{ name: "Home", link: "/" }] },
  ]);
  assert.deepEqual(rows[2].value, [
    { language: "ptBR", items: [{ copyright: "© 2022 Erik" }] },
  ]);
  assert.deepEqual(rows[3].value, [
    {
      language: "ptBR",
      items: [
        {
          circle: "Sou",
          name: "Erik Ferreira Lima",
          title: "Desenvolvedor Front-end",
          description: ["Parágrafo 1", "Parágrafo 2"],
          link: "Sobre o desenvolvedor",
        },
      ],
    },
  ]);
  assert.deepEqual(rows[5].value, [
    { title: "Soft Skills", skills: [{ name: "Boa comunicação" }] },
  ]);
  assert.deepEqual(rows[6].value, []);
});

Deno.test("getContentRow: seção válida compõe; id inválido é 404", async () => {
  const { fakeFetch } = createFetch();
  const row = await getContentRow(client(fakeFetch), "home");
  assert.equal(row.key, "home");
  assert.equal(row._id, "home");

  await assert.rejects(
    () => getContentRow(client(fakeFetch), "nao-existe"),
    (error: unknown) =>
      error instanceof ApiError && error.status === 404 && error.code === "ROW_NOT_FOUND",
  );
});

Deno.test("updateContentRow: reescreve as linhas da seção (DELETE + POST)", async () => {
  const { fakeFetch, calls, tables } = createFetch();
  tables.set("navigation", navigationRows);

  const result = await updateContentRow(client(fakeFetch), {
    _id: "navigation",
    key: "navigation",
    value: [{ language: "ptBR", items: [{ name: "Início", link: "/" }] }] as never,
  });

  assert.deepEqual(result, {
    _id: "navigation",
    key: "navigation",
    value: [{ language: "ptBR", items: [{ name: "Início", link: "/" }] }],
  });
  const deletes = calls.filter((call) => call.method === "DELETE");
  const inserts = calls.filter((call) => call.method === "POST");
  assert.deepEqual(deletes.map((call) => `${call.method} ${call.url}`), [
    "DELETE /rest/v1/navigation?id=not.is.null",
  ]);
  assert.equal(inserts.length, 1);
  assert.deepEqual(JSON.parse(inserts[0].body ?? "[]"), [
    { language: "ptBR", name: "Início", link: "/" },
  ]);
});

Deno.test("updateContentRow: skills limpa a própria tabela (skillsDetails é outra tabela)", async () => {
  const { fakeFetch, calls, tables } = createFetch();
  tables.set("skills", [
    {
      id: 1,
      language: "ptBR",
      category: "Soft Skills",
      category_index: 0,
      skill_index: 0,
      skill_name: "Boa comunicação",
      level: null,
    },
  ]);
  tables.set("skills_details", [
    {
      id: 1,
      language: "ptBR",
      category: "Front-end",
      category_index: 0,
      skill_index: 0,
      skill_name: "React",
      level: 4,
    },
  ]);

  await updateContentRow(client(fakeFetch), {
    _id: "skills",
    key: "skills",
    value: [{ title: "Soft Skills", skills: [] }] as never,
  });

  const deleteCall = calls.find((call) => call.method === "DELETE");
  assert.ok(deleteCall, "espera o DELETE da tabela");
  assert.match(deleteCall.url, /\/rest\/v1\/skills\?id=not\.is\.null$/);
  assert.deepEqual(tables.get("skills_details")?.length, 1, "skills_details fica intacta");
  assert.deepEqual(tables.get("skills") ?? [], []);
});

Deno.test("createContentRows: grava e devolve os ids de seção", async () => {
  const { fakeFetch, tables } = createFetch();
  tables.set("about", []);

  const created = await createContentRows(client(fakeFetch), [
    {
      key: "about",
      value: [
        { language: "ptBR", items: [{ description: ["Novo texto"] }] },
      ] as never,
    },
  ]);

  assert.deepEqual(created, [
    {
      _id: "about",
      key: "about",
      value: [{ language: "ptBR", items: [{ description: ["Novo texto"] }] }],
    },
  ]);
  assert.deepEqual(tables.get("about"), [{ language: "ptBR", description: "Novo texto" }]);
});

Deno.test("deleteContentRows: ids de seção removem as linhas", async () => {
  const { fakeFetch, tables } = createFetch();
  tables.set("navigation", navigationRows);
  tables.set("skills", [
    {
      id: 1,
      section: "skills",
      language: "ptBR",
      category: "C",
      category_index: 0,
      skill_index: 0,
      skill_name: "S",
      level: null,
    },
  ]);

  await deleteContentRows(client(fakeFetch), ["navigation", "skills"]);

  assert.deepEqual(tables.get("navigation"), []);
  assert.deepEqual(tables.get("skills") ?? [], []);
});
