import assert from "node:assert/strict";
import {
  CONTENT_KEYS,
  createAdminSession,
  byteLength,
  InputValidationError,
  parseJsonBody,
  RequestTooLargeError,
  validateAnalyticsDays,
  validateCreateRows,
  validateDeleteIds,
  validatePageView,
  validatePdf,
  validateResumeLanguage,
  validateRowId,
  validateErrorReport,
  validateUpdateRow,
  validateVitalBeacon,
} from "./validation.ts";

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

Deno.test("conteúdo: aceita linhas válidas e preserva o JSON", () => {
  const rows = validateCreateRows([
    { key: "navigation", value: [{ label: "Home", href: "/" }] },
    { key: "skillsDetails", value: { enUS: [{ title: "TypeScript" }] } },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].key, "navigation");
});

Deno.test("conteúdo: recusa key desconhecida, duplicada e campos extra", () => {
  assert.throws(() => validateCreateRows([{ key: "arbitrary", value: {} }]));
  assert.throws(() =>
    validateCreateRows([
      { key: "home", value: {} },
      { key: "home", value: [] },
    ]),
  );
  assert.throws(() => validateUpdateRow({ _id: "row_1", key: "home", value: {}, extra: true }));
});

Deno.test("conteúdo: aceita todas as chaves configuradas", () => {
  const rows = validateCreateRows(CONTENT_KEYS.map((key) => ({ key, value: {} })));
  assert.deepEqual(rows.map((row) => row.key), CONTENT_KEYS);
});

Deno.test("conteúdo: recusa prototipo poluído e valor não estruturado", () => {
  assert.throws(() =>
    validateCreateRows([{ key: "home", value: JSON.parse('{"__proto__":{"admin":true}}') }]),
  );
  assert.throws(() => validateCreateRows([{ key: "home", value: "text" }]));
});

Deno.test("conteúdo: profundidade de JSON no limite (16) e recusa 17", () => {
  const makeNestedValue = (depth: number): unknown => {
    let value: unknown = true;
    for (let level = 0; level < depth; level += 1) value = { nested: value };
    return value;
  };

  assert.doesNotThrow(() => validateCreateRows([{ key: "home", value: makeNestedValue(16) }]));
  assert.throws(
    () => validateCreateRows([{ key: "home", value: makeNestedValue(17) }]),
    InputValidationError,
  );
});

Deno.test("conteúdo: teto de nós e de tamanho serializado", () => {
  assert.doesNotThrow(() =>
    validateCreateRows([{ key: "home", value: Array.from({ length: 7_999 }, () => null) }]),
  );
  assert.throws(
    () => validateCreateRows([{ key: "home", value: Array.from({ length: 8_000 }, () => null) }]),
    InputValidationError,
  );

  const atSizeLimit = [
    ...Array.from({ length: 4 }, () => "x".repeat(24_000)),
    "x".repeat(2_288),
  ];
  const overSizeLimit = [
    ...Array.from({ length: 4 }, () => "x".repeat(24_000)),
    "x".repeat(2_289),
  ];
  assert.equal(byteLength(JSON.stringify(atSizeLimit)), 96 * 1024);
  assert.doesNotThrow(() => validateCreateRows([{ key: "home", value: atSizeLimit }]));
  assert.throws(
    () => validateCreateRows([{ key: "home", value: overSizeLimit }]),
    InputValidationError,
  );
});

Deno.test("conteúdo: id persistido nas fronteiras de comprimento e caractere", () => {
  const maxId = "a".repeat(128);
  assert.equal(validateUpdateRow({ _id: maxId, key: "home", value: {} })._id, maxId);

  for (const id of ["", "a".repeat(129), "../other", 17, null]) {
    assert.throws(() => validateUpdateRow({ _id: id, key: "home", value: {} }), InputValidationError);
  }
});

Deno.test("conteúdo: ids de delete e de rota", () => {
  assert.deepEqual(validateDeleteIds(["row-1", "row_2"]), ["row-1", "row_2"]);
  assert.throws(() => validateDeleteIds(["row-1", "row-1"]));
  assert.equal(validateRowId("row_1"), "row_1");
  assert.throws(() => validateRowId("../other"));
});

Deno.test("currículos: idiomas fixos e assinatura de PDF", () => {
  assert.equal(validateResumeLanguage("ptBR"), "ptBR");
  assert.equal(validateResumeLanguage("enUS"), "enUS");
  assert.throws(() => validateResumeLanguage("frFR"));
  for (const language of ["", "ptbr", "en-us", " ptBR "]) {
    assert.throws(() => validateResumeLanguage(language), InputValidationError);
  }

  assert.equal(validatePdf(bytes("%PDF-")).length, 5);
  assert.equal(validatePdf(bytes("%PDF-1.7")).length, 8);
  assert.throws(() => validatePdf(bytes("not pdf")));
  assert.throws(() => validatePdf(bytes("%PDF")), InputValidationError);
  assert.throws(() => validatePdf(bytes("!PDF-")), InputValidationError);

  const atLimit = new Uint8Array(10 * 1024 * 1024);
  atLimit.set(bytes("%PDF-"));
  assert.equal(validatePdf(atLimit), atLimit);
  const overLimit = new Uint8Array(10 * 1024 * 1024 + 1);
  overLimit.set(bytes("%PDF-"));
  assert.throws(() => validatePdf(overLimit), RequestTooLargeError);
});

Deno.test("sessão: contrato normalizado da sessão admin", () => {
  assert.deepEqual(createAdminSession("Admin@Example.com"), {
    email: "admin@example.com",
    role: "admin",
  });
});

Deno.test("corpo JSON: parse com teto e UTF-8 rígido", () => {
  assert.deepEqual(parseJsonBody(bytes('{"ok":true}')), { ok: true });
  assert.throws(() => parseJsonBody(new Uint8Array(128 * 1024 + 1)), RequestTooLargeError);
  assert.throws(() => parseJsonBody(new Uint8Array([0xff])), InputValidationError);
  assert.throws(() => parseJsonBody(undefined), InputValidationError);
  assert.throws(() => parseJsonBody(new Uint8Array(0)), InputValidationError);
  assert.throws(() => parseJsonBody(bytes('{"incomplete":')), InputValidationError);
});

const validPageView = {
  path: "skills",
  language: "enUS",
  visitorId: "3f0a1b2c-9d4e-4a55-8b1f-2c3d4e5f6a7b",
} as const;

Deno.test("pageview: aceita rota, idioma e visitante conhecidos", () => {
  assert.deepEqual(validatePageView(validPageView), validPageView);
  assert.throws(() => validatePageView({ ...validPageView, path: "admin" }), InputValidationError);
  assert.throws(() => validatePageView({ ...validPageView, path: "/skills" }), InputValidationError);
  assert.throws(() => validatePageView({ ...validPageView, language: "esES" }), InputValidationError);
  assert.throws(() => validatePageView({ ...validPageView, visitorId: "curto" }), InputValidationError);
  assert.throws(
    () => validatePageView({ ...validPageView, visitorId: "a".repeat(65) }),
    InputValidationError,
  );
  assert.throws(() => validatePageView({ ...validPageView, extra: 1 }), InputValidationError);
  assert.throws(() => validatePageView([validPageView]), InputValidationError);
  assert.throws(() => validatePageView(null), InputValidationError);
});

Deno.test("analytics: janela de dias", () => {
  assert.equal(validateAnalyticsDays(null), 30);
  assert.equal(validateAnalyticsDays("  "), 30);
  assert.equal(validateAnalyticsDays("7"), 7);
  assert.equal(validateAnalyticsDays("90"), 90);
  assert.throws(() => validateAnalyticsDays("0"), InputValidationError);
  assert.throws(() => validateAnalyticsDays("91"), InputValidationError);
  assert.throws(() => validateAnalyticsDays("trinta"), InputValidationError);
  assert.throws(() => validateAnalyticsDays("-5"), InputValidationError);
});

const validErrorReport = {
  source: "front",
  name: "Error",
  message: "Failed to load module script",
  stack: "at load (app.js:1)",
  path: "/Portifolio/",
} as const;

Deno.test("telemetria: relatório de erro aceita campos conhecidos e trunca o longo", () => {
  const report = validateErrorReport({ ...validErrorReport, extra: { release: "v1" } });
  assert.equal(report.source, "front");
  assert.equal(report.message, "Failed to load module script");
  assert.equal(report.stack, "at load (app.js:1)");
  assert.equal(report.path, "/Portifolio/");
  assert.deepEqual(report.extra, { release: "v1" });

  const minimal = validateErrorReport({ source: "admin", message: "boom" });
  assert.equal(minimal.name, "Error");
  assert.equal(minimal.stack, undefined);
  assert.equal(minimal.path, undefined);
  assert.equal(minimal.extra, undefined);

  const huge = validateErrorReport({
    source: "front",
    message: "b".repeat(5_000),
    stack: "s".repeat(10_000),
  });
  assert.equal(huge.message.length, 2_000);
  assert.equal(huge.stack?.length, 8_192);
});

Deno.test("telemetria: relatório de erro recusa payload aberto e descarta extra inválido", () => {
  assert.throws(() => validateErrorReport(null), InputValidationError);
  assert.throws(() => validateErrorReport([validErrorReport]), InputValidationError);
  assert.throws(() => validateErrorReport({ source: "desconhecido", message: "x" }), InputValidationError);
  assert.throws(() => validateErrorReport({ source: "front", message: "   " }), InputValidationError);
  assert.throws(() => validateErrorReport({ source: "front", message: "x", sobra: true }), InputValidationError);
  assert.throws(() => validateErrorReport({ source: "front", message: "x", path: 5 }), InputValidationError);
  assert.throws(() => validateErrorReport({ source: "front", message: "x", name: 7 }), InputValidationError);

  assert.throws(
    () => validateErrorReport({ ...validErrorReport, stack: { proto: true } }),
    InputValidationError,
  );
  const badExtra = validateErrorReport({ source: "front", message: "x", extra: { constructor: 1 } });
  assert.equal(badExtra.extra, undefined, "extra inválido é descartado, não derruba o relatório");
});

const validVital = {
  source: "front",
  metric: "CLS",
  value: 0.02,
  rating: "good",
  path: "/",
  visitorId: "3f0a1b2c-9d4e-4a55-8b1f-2c3d4e5f6a7b",
} as const;

Deno.test("telemetria: beacon de vital aceita métricas conhecidas", () => {
  assert.equal(validateVitalBeacon(validVital).metric, "CLS");
  assert.equal(validateVitalBeacon({ ...validVital, metric: "INP" }).metric, "INP");
  const semRating = validateVitalBeacon({ ...validVital, rating: undefined });
  assert.equal(semRating.rating, undefined);
  const teto = validateVitalBeacon({ ...validVital, metric: "TTFB", value: 60_000 });
  assert.equal(teto.value, 60_000);
});

Deno.test("telemetria: beacon de vital recusa lista fechada e intervalo", () => {
  assert.throws(() => validateVitalBeacon({ ...validVital, metric: "FPS" }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, value: -1 }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, value: 60_001 }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, value: "12" }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, rating: "otima" }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, visitorId: "curto" }), InputValidationError);
  assert.throws(() => validateVitalBeacon({ ...validVital, source: "painel" }), InputValidationError);
  assert.throws(() => validateVitalBeacon(null), InputValidationError);
});
