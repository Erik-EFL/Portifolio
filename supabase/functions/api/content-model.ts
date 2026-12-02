import type { ContentKey, JsonValue, ResumeLanguage } from "./validation.ts";

/**
 * Modelo relacional do conteúdo (6 tabelas do Postgres) <-> contrato JSON que o
 * front e o painel já consomem.
 *
 * Tabelas (colunas = os ids do schema desenhado no painel):
 *   navigation(language, name, link)            — 1 linha por item/idioma
 *   footer(language, name, link)                — 1 linha por item/idioma
 *   copyright(language, copyright)              — 1 linha por idioma
 *   home(language, circle, name, title, description, link) — 1 linha/idioma
 *   about(language, description)                — 1 linha por idioma
 *   skills(language, category, category_index, skill_index, skill_name, level)
 *                                               — seção skills (soft skills)
 *   skills_details(mesmas colunas)              — seção skillsDetails (técnicas)
 *
 * `id` (bigint identity) é a chave de ordenação de cada tabela; `description`
 * guarda os parágrafos separados por linha em branco; habilidades sem nível
 * deixam `level` nulo. Na API, cada tabela compõe a sua seção. Sem coluna
 * artificial de discriminação: o CSV de import no Table Editor é exatamente o
 * schema do painel.
 */

export const SECTIONS: readonly ContentKey[] = [
  "navigation",
  "footer",
  "footerCopyright",
  "home",
  "about",
  "skills",
  "skillsDetails",
];

/** Seções que vivem em tabela própria de schema skill (lista única de categorias). */
export const SKILL_SECTIONS: readonly ContentKey[] = ["skills", "skillsDetails"];

/**
 * Uma tabela por seção: `skills` (seção de soft skills) e `skills_details`
 * (seção técnica `skillsDetails`) têm o MESMO schema de colunas, sem coluna
 * artificial de discriminação — é o que torna o import de CSV no Table Editor
 * trivial.
 */
export type TableSection =
  | "navigation"
  | "footer"
  | "copyright"
  | "home"
  | "about"
  | "skills"
  | "skills_details";

export const TABLE_FOR_SECTION: Record<ContentKey, TableSection> = {
  navigation: "navigation",
  footer: "footer",
  footerCopyright: "copyright",
  home: "home",
  about: "about",
  skills: "skills",
  skillsDetails: "skills_details",
};

const DESCRIPTION_SEPARATOR = "\n\n";
const LANGUAGES: readonly ResumeLanguage[] = ["ptBR", "enUS"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isText = (value: unknown): value is string => typeof value === "string";
const isLanguage = (value: unknown): value is ResumeLanguage =>
  value === "ptBR" || value === "enUS";

/** Linhas de tabela: colunas soltas (uma linha = uma tupla). Valores restritos
 * na gravação (string/number/null), mas a leitura aceita o PostgREST cru. */
export type TableRow = Record<string, unknown>;
/** Linhas do contrato do front: { _id, key, value } com `value` jsonb. */
export interface ComposedRow {
  _id: ContentKey;
  key: ContentKey;
  value: JsonValue;
}

const splitParagraphs = (text: unknown): string[] =>
  isText(text) && text.trim() !== ""
    ? text.split(/\n\n+/).filter((paragraph) => paragraph.trim() !== "")
    : [];

const joinParagraphs = (paragraphs: unknown[]): string =>
  paragraphs.filter(isText).join(DESCRIPTION_SEPARATOR);

/**
 * Quebra o `value` jsonb (contrato do front) nas linhas da tabela da seção.
 * Sempre gera as duas línguas nas tabelas de skills (fallback no compose), e
 * apenas as línguas presentes no value para as demais.
 */
export function decomposeSection(key: ContentKey, value: unknown): TableRow[] {
  if (!Array.isArray(value)) {
    throw new Error(`Section ${key} must be a JSON array.`);
  }

  switch (key) {
    case "navigation":
    case "footer": {
      const rows: TableRow[] = [];
      for (const bloc of value) {
        const language = blocLanguage(key, bloc);
        for (const item of blocItems(key, bloc)) {
          rows.push({
            language,
            name: text(item.name, `navigation/footer item name`),
            link: text(item.link, `${key} item link`),
          });
        }
      }
      return rows;
    }
    case "footerCopyright": {
      const rows: TableRow[] = [];
      for (const bloc of value) {
        const language = blocLanguage(key, bloc);
        for (const item of blocItems(key, bloc)) {
          rows.push({ language, copyright: text(item.copyright, "copyright") });
        }
      }
      return rows;
    }
    case "home": {
      const rows: TableRow[] = [];
      for (const bloc of value) {
        const language = blocLanguage(key, bloc);
        for (const item of blocItems(key, bloc)) {
          rows.push({
            language,
            circle: text(item.circle, "home circle"),
            name: text(item.name, "home name"),
            title: text(item.title, "home title"),
            description: joinParagraphs(
              Array.isArray(item.description) ? item.description : [],
            ),
            link: text(item.link, "home link"),
          });
        }
      }
      return rows;
    }
    case "about": {
      const rows: TableRow[] = [];
      for (const bloc of value) {
        const language = blocLanguage(key, bloc);
        for (const item of blocItems(key, bloc)) {
          rows.push({
            language,
            description: joinParagraphs(
              Array.isArray(item.description) ? item.description : [],
            ),
          });
        }
      }
      return rows;
    }
    case "skills":
    case "skillsDetails":
      return rowsForSkillSection(key, value);
    default: {
      const exhaustive: never = key;
      throw new Error(`Unknown section: ${String(exhaustive)}`);
    }
  }
}

/** Reconstitui o `value` jsonb da seção a partir das linhas da sua tabela. */
export function composeSection(key: ContentKey, rows: readonly TableRow[]): JsonValue {
  switch (key) {
    case "navigation":
    case "footer":
    case "footerCopyright":
    case "home":
    case "about":
      return composeLocalizedSection(key, rows);
    case "skills":
    case "skillsDetails":
      return composeSkillSection(key, rows);
    default: {
      const exhaustive: never = key;
      throw new Error(`Unknown section: ${String(exhaustive)}`);
    }
  }
}

// ---------- seções localizadas (uma linha por idioma/item) -----------------

function composeLocalizedSection(key: ContentKey, rows: readonly TableRow[]): JsonValue {
  const blocs: Array<Record<string, JsonValue>> = [];
  const byLanguage = new Map<ResumeLanguage, Array<Record<string, JsonValue>>>();

  for (const row of rows) {
    const language = asLanguage(row.language);
    if (!language) continue;
    let items = byLanguage.get(language);
    if (!items) {
      items = [];
      byLanguage.set(language, items);
      blocs.push({ language, items: items as unknown as JsonValue });
    }
    switch (key) {
      case "navigation":
      case "footer":
        items.push({
          name: text(row.name, "item name"),
          link: text(row.link, "item link"),
        });
        break;
      case "footerCopyright":
        items.push({ copyright: text(row.copyright, "copyright") });
        break;
      case "home":
        items.push({
          circle: text(row.circle, "home circle"),
          name: text(row.name, "home name"),
          title: text(row.title, "home title"),
          description: splitParagraphs(row.description),
          link: text(row.link, "home link"),
        });
        break;
      case "about":
        items.push({ description: splitParagraphs(row.description) });
        break;
      default:
        break;
    }
  }

  return blocs as unknown as JsonValue;
}

// ---------- seções de skills (skills → tabelas skills / skills_details) ----

function rowsForSkillSection(_key: ContentKey, value: readonly unknown[]): TableRow[] {
  const rows: TableRow[] = [];
  let categoryIndex = 0;

  for (const category of value) {
    if (!isRecord(category)) continue;
    const skills = Array.isArray(category.skills) ? category.skills : [];
    const languages = languagesForCategory(category, skills);

    skills.forEach((skill: unknown, skillIndex: number) => {
      if (!isRecord(skill)) return;
      const level = typeof skill.level === "number" ? skill.level : null;
      for (const language of LANGUAGES) {
        if (!languages.has(language)) continue;
        rows.push({
          language,
          category: categoryTitle(category, language),
          category_index: categoryIndex,
          skill_index: skillIndex,
          skill_name: skillName(skill, language),
          level,
        });
      }
    });
    categoryIndex += 1;
  }
  return rows;
}

/**
 * Línguas que a categoria expõe: sempre ptBR; enUS entra quando há tradução
 * de título ou de qualquer habilidade. Assim uma categoria sem tradução
 * nenhuma não gera linhas enUS duplicadas — o compose cai no fallback.
 */
function languagesForCategory(
  category: Record<string, unknown>,
  skills: readonly unknown[],
): Set<ResumeLanguage> {
  const languages = new Set<ResumeLanguage>(["ptBR"]);
  const categoryHasEn = hasEnTranslation(category.translations);
  if (categoryHasEn) languages.add("enUS");
  for (const skill of skills) {
    if (isRecord(skill) && hasEnTranslation(skill.translations)) {
      languages.add("enUS");
    }
  }
  return languages;
}

const hasEnTranslation = (translations: unknown): translations is Record<string, string> =>
  isRecord(translations) && isText(translations.enUS) && translations.enUS.trim() !== "";

function categoryTitle(category: Record<string, unknown>, language: ResumeLanguage): string {
  const title = text(category.title, "category title");
  if (language === "enUS") {
    if (hasEnTranslation(category.translations)) return category.translations.enUS;
    return title;
  }
  return title;
}

function skillName(skill: Record<string, unknown>, language: ResumeLanguage): string {
  const name = text(skill.name, "skill name");
  if (language === "enUS" && hasEnTranslation(skill.translations)) {
    return skill.translations.enUS;
  }
  return name;
}

function composeSkillSection(_key: ContentKey, rows: readonly TableRow[]): JsonValue {
  // A tabela inteira pertence à seção: cada tabela (skills / skills_details)
  // compõe a sua própria lista de categorias, ordenada por category_index.
  const categories: Array<Record<string, JsonValue>> = [];

  const indexOf = (row: TableRow): number => Number(row.category_index ?? 0);
  const categoryIndexes = [...new Set(rows.map(indexOf))].sort((a, b) => a - b);

  for (const categoryIndex of categoryIndexes) {
    const categoryRows = rows
      .filter((row) => indexOf(row) === categoryIndex)
      .sort((a, b) => Number(a.skill_index ?? 0) - Number(b.skill_index ?? 0));

    const titleRows = rowsByLanguage(categoryRows);
    const title = text(titleRows.ptBR?.category ?? titleRows.enUS?.category ?? "", "category title");
    const enTitle = text(titleRows.enUS?.category ?? title, "category title");

    const skills: Array<Record<string, JsonValue>> = [];
    const skillIndexes = [
      ...new Set(categoryRows.map((row) => Number(row.skill_index ?? 0))),
    ].sort((a, b) => a - b);

    for (const skillIndex of skillIndexes) {
      const skillRows = rowsByLanguage(
        categoryRows.filter((row) => Number(row.skill_index ?? 0) === skillIndex),
      );
      const ptRow = skillRows.ptBR ?? skillRows.enUS;
      const enRow = skillRows.enUS ?? skillRows.ptBR;
      if (!ptRow && !enRow) continue;

      const name = text(ptRow?.skill_name ?? enRow?.skill_name, "skill name");
      const enName = text(enRow?.skill_name ?? ptRow?.skill_name, "skill name");
      const rawLevel = ptRow?.level ?? enRow?.level;
      const level = typeof rawLevel === "number" ? rawLevel : null;

      const item: Record<string, JsonValue> = { name };
      if (enName !== name) item.translations = { enUS: enName };
      if (level !== null) item.level = Number(level);
      skills.push(item as unknown as Record<string, JsonValue>);
    }

    const category: Record<string, JsonValue> = { title, skills: skills as unknown as JsonValue };
    if (enTitle !== title) {
      category.translations = { enUS: enTitle };
    }
    categories.push(category as unknown as Record<string, JsonValue>);
  }

  return categories as unknown as JsonValue;
}

function rowsByLanguage(rows: readonly TableRow[]): Partial<Record<ResumeLanguage, TableRow>> {
  const byLanguage: Partial<Record<ResumeLanguage, TableRow>> = {};
  for (const row of rows) {
    const language = asLanguage(row.language);
    if (language && !byLanguage[language]) byLanguage[language] = row;
  }
  return byLanguage;
}

// ---------- helpers --------------------------------------------------------

const blocLanguage = (key: ContentKey, bloc: unknown): ResumeLanguage => {
  const language = isRecord(bloc) ? bloc.language : undefined;
  if (!isLanguage(language)) {
    throw new Error(`Section ${key} has a bloc without a known language.`);
  }
  return language;
};

const blocItems = (key: ContentKey, bloc: unknown): readonly Record<string, unknown>[] => {
  const items = isRecord(bloc) ? bloc.items : undefined;
  if (!Array.isArray(items)) {
    throw new Error(`Section ${key} bloc has no items array.`);
  }
  return items.filter(isRecord);
};

function text(value: unknown, label: string): string {
  if (!isText(value)) throw new Error(`${label} must be a string.`);
  return value;
}

function asLanguage(value: unknown): ResumeLanguage | undefined {
  return isLanguage(value) ? value : undefined;
}
