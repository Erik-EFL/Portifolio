#!/usr/bin/env deno
/**
 * Povoa as tabelas normalizadas do conteúdo (0003_content_tables.sql) a partir
 * do espelho jsonb (`content_rows`) e, para o que faltar lá, do fallback
 * estático (`src/constant/Data/data.json`).
 *
 *   deno run --allow-net --allow-read --allow-env scripts/seed-content-tables.ts --dry-run
 *   deno run --allow-net --allow-read --allow-env scripts/seed-content-tables.ts
 *
 * Lê SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY) do
 * ambiente e, na falta, do `.env` da raiz. Nunca imprime a chave.
 *
 * Opções:
 *   --only=skills,skillsDetails  povoa só essas seções (resto fica intacto)
 *
 * As regras de decomposição (jsonb → linhas) são importadas do backend, não
 * duplicadas aqui: compose/decompose vivem em supabase/functions/api/content-model.ts.
 */
import {
  createSupabaseClient,
  readSupabaseConfig
} from '../supabase/functions/api/supabase-client.ts'
import {
  decomposeSection,
  SECTIONS,
  SKILL_SECTIONS,
  TABLE_FOR_SECTION
} from '../supabase/functions/api/content-model.ts'
import { validateCreateRows } from '../supabase/functions/api/validation.ts'

const args = new Set(Deno.args)
const dryRun = args.has('--dry-run')

/** `--only=a,b` filtra as seções povoadas; sem a flag, todas. */
const onlyArg = Deno.args.find(arg => arg.startsWith('--only='))
const only = onlyArg
  ? onlyArg
      .slice('--only='.length)
      .split(',')
      .map(key => key.trim())
      .filter(Boolean)
  : undefined

async function readRootEnv(): Promise<Record<string, string>> {
  try {
    const raw = await Deno.readTextFile(new URL('../.env', import.meta.url))
    const values: Record<string, string> = {}
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('='))
        continue
      const separator = trimmed.indexOf('=')
      values[trimmed.slice(0, separator).trim()] = trimmed
        .slice(separator + 1)
        .trim()
        .replace(/^["']|["']$/g, '')
    }
    return values
  } catch {
    return {}
  }
}

const rootEnv = await readRootEnv()
const env = (name: string): string =>
  Deno.env.get(name)?.trim() || rootEnv[name] || ''

const supabaseUrl = env('SUPABASE_URL')
const serviceKey =
  env('SUPABASE_SERVICE_ROLE_KEY') || env('SUPABASE_SECRET_KEY')

if (!supabaseUrl || !serviceKey) {
  console.error(
    'Faltam SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_SECRET_KEY): ' +
      'defina no ambiente ou no .env da raiz.'
  )
  Deno.exit(1)
}

// O config precisa das duas envs nomeadas que o cliente consome.
const withEnv = async <T>(fn: () => T): Promise<T> => {
  Deno.env.set('SUPABASE_URL', supabaseUrl)
  Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', serviceKey)
  return fn()
}

interface SectionSource {
  where: 'content_rows' | 'data.json'
  value: unknown
}

const staticData: Record<string, unknown> = JSON.parse(
  await Deno.readTextFile(
    new URL('../src/constant/Data/data.json', import.meta.url)
  )
)

await withEnv(async () => {
  const client = createSupabaseClient(readSupabaseConfig())
  if (!client.configured) {
    console.error('Cliente do Supabase sem configuração.')
    Deno.exit(1)
  }

  // Fonte jsonb: content_rows pode estar incompleta em relação ao data.json.
  const mirrorRows = await client.listRows('content_rows').catch(error => {
    console.warn(
      'content_rows indisponível (' +
        (error instanceof Error ? error.message : String(error)) +
        '): usando o fallback estático para todas as seções.'
    )
    return []
  })
  const mirrorValue = new Map<string, unknown>()
  for (const row of mirrorRows) {
    if (typeof row.key !== 'string') continue
    mirrorValue.set(row.key, row.value)
  }

  const isSkillSection = (key: string): boolean =>
    (SKILL_SECTIONS as readonly string[]).includes(key)

  const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value)

  /** Contrato atual das seções de skills: lista única de categorias. */
  const isSingleListSkillValue = (value: unknown): boolean =>
    Array.isArray(value) &&
    value.every(
      item =>
        isRecord(item) &&
        typeof item.title === 'string' &&
        Array.isArray(item.skills)
    )

  let seeded = 0
  for (const key of SECTIONS) {
    if (only && !only.includes(key)) continue
    seeded += 1

    const mirrorHasValue = mirrorValue.has(key)
    let source: SectionSource | undefined = mirrorHasValue
      ? { where: 'content_rows', value: mirrorValue.get(key) }
      : staticData[key] !== undefined
      ? { where: 'data.json', value: staticData[key] }
      : undefined

    // O espelho é uma captura da migração appbackend: as seções de skills nele
    // estão no formato antigo (blocos {language, items}), que o decompose atual
    // (lista única) não entende — rodaria com 0 linhas e apagaria a tabela. O
    // conteúdo curado no fallback estático (formato novo, com traduções) é a
    // fonte correta nesses casos.
    if (
      isSkillSection(key) &&
      mirrorHasValue &&
      !isSingleListSkillValue(mirrorValue.get(key))
    ) {
      console.warn(
        `${key}: espelho em formato antigo (blocos por idioma) não alimenta a tabela — usando o fallback estático.`
      )
      source =
        staticData[key] !== undefined
          ? { where: 'data.json', value: staticData[key] }
          : undefined
    }

    if (!source) {
      console.warn(
        `${key}: sem fonte (nem espelho, nem fallback estático). Pulando.`
      )
      continue
    }

    if (isSkillSection(key) && !isSingleListSkillValue(source.value)) {
      console.warn(
        `${key} (${source.where}): value não é a lista única de categorias — pulando.`
      )
      continue
    }

    let rows: Record<string, unknown>[]
    try {
      validateCreateRows([{ key, value: source.value }])
      rows = decomposeSection(key, source.value) as unknown as Record<
        string,
        unknown
      >[]
    } catch (error) {
      console.warn(
        `${key} (${source.where}): value inválido para o contrato — ` +
          (error instanceof Error ? error.message : String(error)) +
          '. Pulando.'
      )
      continue
    }

    if (
      rows.length === 0 &&
      Array.isArray(source.value) &&
      source.value.length > 0
    ) {
      console.warn(
        `${key} (${source.where}): ${source.value.length} entradas produziram 0 linhas — nada a gravar.`
      )
      continue
    }

    const table = TABLE_FOR_SECTION[key as keyof typeof TABLE_FOR_SECTION]
    console.log(
      `${key}: ${rows.length} linha(s) para ${table} (fonte: ${source.where})`
    )
    if (dryRun) continue

    await client.deleteAllRows(table)
    await client.insertRows(table, rows)
  }

  if (only && seeded === 0) {
    console.error(
      `Nenhuma seção válida em --only (${only.join(', ')}). ` +
        `Use nomes de ${SECTIONS.join(', ')}.`
    )
    Deno.exit(1)
  }

  console.log(dryRun ? '--dry-run: nada foi gravado.' : 'Povoamento concluído.')
})
