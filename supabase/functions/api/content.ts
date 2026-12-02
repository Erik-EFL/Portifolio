import { ApiError } from "./errors.ts";
import {
  createSupabaseClient,
  readSupabaseConfig,
  type SupabaseClient,
} from "./supabase-client.ts";
import { runtimeEnv } from "./env.ts";
import type { EnvSource } from "./env.ts";
import {
  composeSection,
  decomposeSection,
  SECTIONS,
  TABLE_FOR_SECTION,
} from "./content-model.ts";
import type { ContentKey, ContentRow, PersistedContentRow } from "./validation.ts";
import { validateRowId, validateCreateRows } from "./validation.ts";

/**
 * O conteúdo é relacional: uma linha por item/idioma nas tabelas `navigation`,
 * `footer`, `copyright`, `home`, `about` e `skills` (esta última compartilhada
 * pelas seções `skills` e `skillsDetails` via coluna `section`). A API mantém o
 * contrato anterior — `{ _id, key, value }` com o `value` jsonb por seção —
 * compostos a partir das tabelas; gravações reescrevem as linhas da seção.
 *
 * `_id` agora é a própria chave da seção (`home`, `skills`, ...): a seção é a
 * unidade de escrita e as linhas da tabela são derivadas do `value`.
 */

const SECTION_SET: ReadonlySet<string> = new Set(SECTIONS);

export function requireSupabaseClient(env: EnvSource = runtimeEnv): SupabaseClient {
  const client = createSupabaseClient(readSupabaseConfig(env));
  if (!client.configured) {
    throw new ApiError(
      503,
      "CONTENT_SERVICE_NOT_CONFIGURED",
      "Content service is not configured.",
    );
  }
  return client;
}

function sectionForId(id: string): ContentKey {
  const parsed = validateRowId(id) as ContentKey;
  if (!SECTION_SET.has(parsed)) {
    throw new ApiError(404, "ROW_NOT_FOUND", "Requested content row was not found.");
  }
  return parsed;
}

/** Composição validada: o valor composto deve obedecer o contrato do front. */
function validatedSectionRow(key: ContentKey, value: unknown): ContentRow {
  try {
    const [row] = validateCreateRows([{ key, value }]);
    return row;
  } catch {
    throw new ApiError(
      502,
      "CONTENT_INVALID_STATE",
      `Section ${key} rows do not compose a valid content value.`,
    );
  }
}

async function composeSectionByKey(
  client: SupabaseClient,
  key: ContentKey,
): Promise<ContentRow> {
  const table = TABLE_FOR_SECTION[key];
  const rows = await client.listRows(table);
  const value = composeSection(key, rows);
  return validatedSectionRow(key, value);
}

export async function listContentRows(client: SupabaseClient): Promise<PersistedContentRow[]> {
  // Caminho quente do site (o front lê o conteúdo do site em UMA chamada):
  // cada seção é uma leitura PostgREST independente, então dispara as 7 em
  // paralelo — em série eram 7 RTTs encadeados dentro da mesma função e o
  // cold start hosted pagava todos em fila (2,9s medidos no run do site).
  // Promise.all preserva a ordem de `SECTIONS`, então o contrato não muda.
  const rows = await Promise.all(
    SECTIONS.map(async (key: ContentKey) => ({
      ...(await composeSectionByKey(client, key)),
      _id: key,
    })),
  );
  return rows;
}

export async function getContentRow(client: SupabaseClient, id: string): Promise<PersistedContentRow> {
  const key = sectionForId(id);
  const row = await composeSectionByKey(client, key);
  return { ...row, _id: key };
}

/**
 * Reescreve as linhas da seção a partir do `value` jsonb (DELETE + POST). A
 * janela entre as duas chamadas é milissegundos; uma falha no POST deixa a
 * seção vazia e o próximo GET responde 502 CONTENT_INVALID_STATE — visível, em
 * vez de conteúdo antigo mascarando o erro.
 */
async function rewriteSection(client: SupabaseClient, key: ContentKey, value: unknown): Promise<void> {
  const table = TABLE_FOR_SECTION[key];
  const rows = decomposeSection(key, value);

  await client.deleteAllRows(table);
  await client.insertRows(table, rows as Record<string, unknown>[]);
}

export async function createContentRows(
  client: SupabaseClient,
  rows: ContentRow[],
): Promise<PersistedContentRow[]> {
  for (const row of rows) {
    await rewriteSection(client, row.key, row.value);
  }
  return rows.map((row) => ({ ...row, _id: row.key }));
}

export async function updateContentRow(
  client: SupabaseClient,
  row: PersistedContentRow,
): Promise<PersistedContentRow> {
  await rewriteSection(client, row.key, row.value);
  return { ...row, _id: row.key };
}

export async function deleteContentRows(client: SupabaseClient, ids: string[]): Promise<void> {
  for (const id of ids) {
    const key = sectionForId(id);
    await client.deleteAllRows(TABLE_FOR_SECTION[key]);
  }
}

export { readSupabaseConfig };
