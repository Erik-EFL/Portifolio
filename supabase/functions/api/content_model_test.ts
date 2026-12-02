import assert from "node:assert/strict";
import { composeSection, decomposeSection, TABLE_FOR_SECTION } from "./content-model.ts";

const navigationValue = [
  {
    language: "ptBR",
    items: [
      { name: "Inicio", link: "/" },
      { name: "Sobre", link: "/about" },
    ],
  },
  {
    language: "enUS",
    items: [{ name: "Home", link: "/" }],
  },
];

const homeValue = [
  {
    language: "ptBR",
    items: [
      {
        circle: "Sou",
        name: "Erik Ferreira Lima",
        title: "Desenvolvedor Front-end",
        description: [
          "Apaixonado por tecnologia e programação.",
          "Criatividade, empenho e dedicação.",
        ],
        link: "Sobre o desenvolvedor",
      },
    ],
  },
  {
    language: "enUS",
    items: [
      {
        circle: "I'm",
        name: "Erik Ferreira Lima",
        title: "Front-end Developer",
        description: ["Passionate about technology and programming."],
        link: "About the developer",
      },
    ],
  },
];

const skillsValue = [
  {
    title: "Soft Skills",
    skills: [
      { name: "Boa comunicação", translations: { enUS: "Good communication" } },
      { name: "Resiliencia" },
    ],
  },
  {
    title: "Linguagens",
    translations: { enUS: "Languages" },
    skills: [
      { name: "Javascript", level: 4 },
      { name: "Python", level: 3 },
    ],
  },
];

const skillsDetailsValue = [
  {
    title: "Front-end",
    skills: [
      { name: "React", level: 4 },
      { name: "Português", level: 5, translations: { enUS: "Portuguese" } },
    ],
  },
  {
    title: "Outras habilidades",
    translations: { enUS: "Other skills" },
    skills: [{ name: "Scrum" }],
  },
];

Deno.test("mapa de tabelas: seções → tabelas do schema", () => {
  assert.deepEqual(TABLE_FOR_SECTION.skillsDetails, "skills_details");
  assert.deepEqual(TABLE_FOR_SECTION.skills, "skills");
  assert.deepEqual(TABLE_FOR_SECTION.footerCopyright, "copyright");
  assert.deepEqual(TABLE_FOR_SECTION.navigation, "navigation");
});

Deno.test("navigation: decompose gera 1 linha por item/idioma e compõe o mesmo JSON", () => {
  const rows = decomposeSection("navigation", navigationValue);

  assert.equal(TABLE_FOR_SECTION.navigation, "navigation");
  assert.equal(rows.length, 3);
  assert.deepEqual(rows[0], { language: "ptBR", name: "Inicio", link: "/" });
  assert.deepEqual(rows[2], { language: "enUS", name: "Home", link: "/" });

  assert.deepEqual(composeSection("navigation", rows), navigationValue);
});

Deno.test("home: parágrafos viram description única (\\n\\n) e voltam como array", () => {
  const rows = decomposeSection("home", homeValue);

  assert.equal(TABLE_FOR_SECTION.home, "home");
  assert.equal(rows.length, 2);
  assert.equal(
    rows[0].description,
    "Apaixonado por tecnologia e programação.\n\nCriatividade, empenho e dedicação.",
  );
  assert.deepEqual(rows[0], {
    language: "ptBR",
    circle: "Sou",
    name: "Erik Ferreira Lima",
    title: "Desenvolvedor Front-end",
    description: "Apaixonado por tecnologia e programação.\n\nCriatividade, empenho e dedicação.",
    link: "Sobre o desenvolvedor",
  });

  assert.deepEqual(composeSection("home", rows), homeValue);
});

Deno.test("about: 1 linha por idioma com a descrição unida", () => {
  const aboutValue = [
    { language: "ptBR", items: [{ description: ["Parágrafo A", "Parágrafo B"] }] },
    { language: "enUS", items: [{ description: ["Paragraph A"] }] },
  ];
  const rows = decomposeSection("about", aboutValue);

  assert.deepEqual(rows[0], { language: "ptBR", description: "Parágrafo A\n\nParágrafo B" });
  assert.deepEqual(rows[1], { language: "enUS", description: "Paragraph A" });
  assert.deepEqual(composeSection("about", rows), aboutValue);
});

Deno.test("copyright: tabela copyright mantém 1 linha por idioma", () => {
  const value = [
    { language: "ptBR", items: [{ copyright: "© 2022 Erik" }] },
    { language: "enUS", items: [{ copyright: "© 2022 All rights by Erik" }] },
  ];
  const rows = decomposeSection("footerCopyright", value);
  assert.deepEqual(rows, [
    { language: "ptBR", copyright: "© 2022 Erik" },
    { language: "enUS", copyright: "© 2022 All rights by Erik" },
  ]);
  assert.deepEqual(composeSection("footerCopyright", rows), value);
});

Deno.test("skills: uma tabela alimenta skills (sem nível) com traduções", () => {
  const rows = decomposeSection("skills", skillsValue);

  // ptBR + enUS para toda habilidade da categoria que expõe inglês:
  // "Resiliencia" não tem tradução — a linha enUS já nasce com o nome em pt
  // (compose mostra igual, sem o campo translations).
  assert.deepEqual(rows[0], {
    language: "ptBR",
    category: "Soft Skills",
    category_index: 0,
    skill_index: 0,
    skill_name: "Boa comunicação",
    level: null,
  });
  assert.deepEqual(rows[1], {
    language: "enUS",
    category: "Soft Skills",
    category_index: 0,
    skill_index: 0,
    skill_name: "Good communication",
    level: null,
  });
  assert.deepEqual(rows[2], {
    language: "ptBR",
    category: "Soft Skills",
    category_index: 0,
    skill_index: 1,
    skill_name: "Resiliencia",
    level: null,
  });
  assert.deepEqual(rows[3], {
    language: "enUS",
    category: "Soft Skills",
    category_index: 0,
    skill_index: 1,
    skill_name: "Resiliencia",
    level: null,
  });
  // Categoria "Linguagens" tem tradução de título: linha enUS com título traduzido.
  assert.deepEqual(rows[4], {
    language: "ptBR",
    category: "Linguagens",
    category_index: 1,
    skill_index: 0,
    skill_name: "Javascript",
    level: 4,
  });
  assert.deepEqual(rows[5], {
    language: "enUS",
    category: "Languages",
    category_index: 1,
    skill_index: 0,
    skill_name: "Javascript",
    level: 4,
  });

  const composed = composeSection("skills", rows);
  assert.deepEqual(composed, skillsValue, "roundtrip skills → tabela → JSON");
});

Deno.test("skillsDetails: categorias com nível reconstituem com level e traduções", () => {
  const rows = decomposeSection("skillsDetails", skillsDetailsValue);
  const composed = composeSection("skillsDetails", rows);

  assert.deepEqual(composed, skillsDetailsValue);
});

Deno.test("skills: cada tabela compõe a própria seção (sem coluna de discriminação)", () => {
  const rowsSkills = decomposeSection("skills", skillsValue);
  const rowsDetails = decomposeSection("skillsDetails", skillsDetailsValue);

  assert.deepEqual(composeSection("skills", rowsSkills), skillsValue);
  assert.deepEqual(composeSection("skillsDetails", rowsDetails), skillsDetailsValue);
  // Misturar tudo numa lista seria o modelo antigo: agora cada tabela é uma seção.
  const mixed = [...rowsSkills, ...rowsDetails];
  assert.deepEqual(composeSection("skills", mixed.slice(0, rowsSkills.length)), skillsValue);
});

Deno.test("skills: enUS ausente cai no nome/título do ptBR", () => {
  // Só ptBR (usuário apagou a linha enUS no editor de tabelas).
  const rows = decomposeSection("skills", skillsValue).filter(
    (row) => row.language === "ptBR",
  );
  const composed = composeSection("skills", rows) as Array<Record<string, unknown>>;

  assert.deepEqual(composed[0], {
    title: "Soft Skills",
    skills: [
      // Sem linha enUS: nome igual em ambos — sem translations no item.
      { name: "Boa comunicação" },
      { name: "Resiliencia" },
    ],
  });
  assert.deepEqual(composed[1], {
    title: "Linguagens",
    skills: [
      { name: "Javascript", level: 4 },
      { name: "Python", level: 3 },
    ],
  });
});

Deno.test("compose com língua ausente nas seções localizadas: blocos na ordem das linhas", () => {
  const rows = [
    { language: "enUS", name: "Home", link: "/" },
    { language: "ptBR", name: "Inicio", link: "/" },
  ];
  const composed = composeSection("navigation", rows) as Array<Record<string, unknown>>;

  assert.deepEqual(composed, [
    { language: "enUS", items: [{ name: "Home", link: "/" }] },
    { language: "ptBR", items: [{ name: "Inicio", link: "/" }] },
  ]);
});

Deno.test("decompose recusa value fora do contrato", () => {
  assert.throws(() => decomposeSection("navigation", "não é array"));
  assert.throws(() => decomposeSection("navigation", [{ items: [] }]));
  assert.throws(() => decomposeSection("navigation", [{ language: "ptBR" }]));
  assert.throws(() => decomposeSection("home", [{ language: "ptBR", items: [{}] }]));
});
