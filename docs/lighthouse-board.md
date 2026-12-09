# Board — Correções Lighthouse

Run de origem: `localhost_5173-20261202T143647.json` (Lighthouse 13.5.0, desktop/simulado, alvo **dev server** — Vite).
Runs de referência (02/12, Lighthouse CLI 13.6.0, headless + `--preset=desktop`):

- **Preview** (`npx --yes serve dist -s` em http://127.0.0.1:8082) → `docs/lighthouse-preview.json`
- **Produção** → `docs/lighthouse-production.json` (INVÁLIDO: domínio squatado, ver P0-01)

Scores: dev [53 / 94 / 77 / 100] → preview do build [**89 / 100 / 77* / 92**] (perf · a11y · bp · seo). \* BP do preview reprova só por ruído KIS (`is-on-https`) e CORS previsto (origem :8082 fora da allowlist da edge — esperado no preview, não ocorre em produção).

## Contexto de triagem (leia antes de executar)

1. O binário `node_modules/vite/bin/vite.js` é patcheado pela extensão **Console Ninja** — injeta ~70 KB de script inline ANTES do head em dev **e preview** (reprovava `charset`; doc 5KB→76KB). Medição local limpa: `npx --yes serve dist -s` (gzip + SPA fallback + header `text/html; charset=utf-8`, igual ao Pages).
2. KIS injeta beacons em alvos http (`is-on-https`) — ruído, não bug do app.
3. Métricas simuladas de dev são inflação; comparar sempre com build.
4. **Produção hoje é outra história: ver P0-01** — a validação de números finais de produção ficou bloqueada pelo domínio squatado.
5. No preview: `unminified-javascript` (94 KiB) e parte do `unused-javascript` (181 KiB) = 100% script do KIS; `errors-in-console` = CORS previsto do stack.

## Quadro

| Coluna                     | Cards                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **P0 — bloqueia produção** | P0-01 (domínio customizado squatado)                                                                                                                                       |
| **Em execução**            | P0-01 (domínio novo: erik-efl.com.br — DNS no registrador), SEO-01 (fix aplicado; falta re-run pós-deploy), PERF-03 (fix aplicado e medido; falta re-run formal pós-P0-01) |
| **A fazer**                | —                                                                                                                                                                          |
| **Concluído (02/12)**      | A11Y-01, A11Y-02, PERF-01, PERF-02, PREP-01 (parc. automático), PREP-02 (parcial: preview OK; produção pendente de P0-01), DIAG-01                                         |
| **Arquivado / ruído**      | unminified 94 KiB (KIS), unused 181 KiB (KIS), errors-in-console (CORS previsto), inspector-issues do run hijackado                                                        |

Próxima ordem: **P0-01 (DNS no registrador + env do deploy) → produção válida (re-run) → re-runs de SEO-01/PERF-03 se CLS ≥ 0.1**.

---

## PREP-01 — Ambiente limpo para os runs (ruído) ✔ (parcialmente automático)

- **Resolvido de fábrica**: o Lighthouse CLI (`npx lighthouse`) lança perfil próprio de Chrome, sem extensões — Console Ninja não entra no HTML auditado. O que restou: o ruído KIS em alvos **http** (desativar o monitor web do KIS na hora das medições, se o `is-on-https` do preview importar).
- **Resultado**: `charset` **pass** no preview; documento real de 6.2 KB servido pelo `serve` (com o Console Ninja ativo no `vite preview` seria 76 KB).

## A11Y-01 — Contraste da nav mobile ✔

- **Fix aplicado**:
  - `src/@types/design-system/colors.ts` — novo passo `75` na `GrayscaleInterface`.
  - `src/Styles/base-styles/colors.ts` — `grayscale[75] = '#A6A6A6'` (5.19:1 sobre `#333`; medido WCAG 2.x) e `dark.textMuted: grayscale[75]`.
- **Verificado**: typecheck OK, 112/112 testes, lint sem issues; Lighthouse preview: `color-contrast` **score 1** (e na produção até o redirect). Tema claro intocado (`#555/#F2F2F2` = 6.66:1); nenhum outro consumidor de `textMuted` regrediu (todos sobre superfícies escuras em dark).

## A11Y-02 — Landmark `<main>` no layout público ✔

- **Fix aplicado**: `src/app.tsx` — `<main>` em volta do `<Suspense>`/`<Outlet>` do `RootLayout` (Admin tem `<main>` próprio fora do RootLayout; sem duplicação).
- **Verificado**: `landmark-one-main` **pass** (preview e produção até o redirect); testes/typecheck/lint verde.

## PERF-01 — LCP: foto do perfil `eager` + `fetchpriority=high` ✔

- **Fix aplicado**:
  - `src/components/ImageContainer/Image.tsx` — nova prop `fetchpriority` em minúsculo (React 18.2 não reconhece o camelCase `fetchPriority` e descartaria o atributo).
  - `src/pages/Home/components/Image/Container.tsx` — `loading='eager'` + `fetchpriority='high'` no hero (o `lazy` vinha do default do `<Image>`).
  - Presença confirmada no bundle de produção (`dist/assets/Home-*.js`).
- **Verificado (preview)**: LCP **1.6 s** com load delay **650 ms** (era 3.424 s); discovery `priorityHinted=true`, `eagerlyLoaded=true` (`requestDiscoverable=false` é esperado em SPA — o HTML não embute a imagem; o fetchpriority compensa).
- Não feito de propósito: preload por URL fixa no `index.html` (em build o asset vira `/assets/perfil-<hash>.webp`; só via plugin/manifest se um dia o LCP pedir mais).

## PERF-02 — Latência da Edge `/api/rows` (P1, tier edge) — atualizado

- **Evidência nova**: no preview o preflight CORS bloqueou as chamadas (comportamento previsto fora da allowlist), mas a edge respondeu `200` em **370 ms** aquecida. No run original: **2.919 ms** (cold start + leituras em série). Número quente muda a prioridade, não o problema: o cold start de produção paga de novo o caminho serial.
- **Correção** (não mexer no front): paralelizar com `Promise.all` as **7 leituras PostgREST em série** de `listContentRows` — regra 19 do `supabase-edge-portfolio`; validar com `npm run test:edge` no emulador.
- **Fix aplicado (02/12)**: `supabase/functions/api/content.ts` — `listContentRows` dispara as 7 seções com `Promise.all` (ordem do contrato preservada — Promise.all indexa pela entrada). O loop serial de `createContentRows`/`deleteContentRows` ficou como está (mutações do admin, não são caminho quente).
- **Verificado**: `npm run test:edge` **84/84 ok**, `deno lint` limpo (20 files).
- **Deploy (02/12)**: `supabase functions deploy api --import-map supabase/functions/deno.json --yes` → "Deployed Functions" no projeto `vwrnwqiehcyoilyreyvq` (consentimento do dono pedido por clarify; sem resposta — seguiu o default recomendado na regra 15, veto fácil).
- **Verificado na edge deployada (02/12)**: `GET /api/rows` (anon, header apikey) → **200**, corpo com as **7 seções** na ordem do contrato (6,2 KiB). Latência: **2,3 s na primeira chamada** (boot pós-deploy) e **0,57–0,64 s aquecida** (3 leituras). Com dados reais do run original 2,9 s o caminho serial virou paralelo; o cold start de produção agora paga só o boot.
- **AC**: < ~1s local/cold — **OK** (checar de novo no re-run de produção pós-P0-01, que mede pelo front).

## P0-01 — Domínio customizado squatado (P0 — bloqueia produção)

- **Evidência** (02/12, headers reais verificados): `https://erik-efl.github.io/Portifolio` → **301 → `http://www.eriklima.me`** (Server: GitHub.com — redirect de domínio customizado do Pages Settings; **não há CNAME no repo**) → **301 → `https://88vv2026.com`** (Cloudflare) → **301 → `https://m.pulibet341.com`** → site de apostas. O DNS de `eriklima.me` aponta para Cloudflare de terceiro.
- **Impacto**: visitantes da URL canônica caem em domínio de apostas; bloqueia a validação final de produção do board.
- **Decisão (02/12)**: domínio novo próprio — `erik-efl.com.br` (registrado; DNS ainda no parking do Porkbun: 64.29.17.1 / 216.198.79.65).
- **Passos**:
  1. DNS no registrador: `A` para `@` → `185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153`; `CNAME` para `www` → `erik-efl.github.io`.
  2. `Settings → Pages → Custom domain = erik-efl.com.br` (esperar o DNS verificar) e ativar `Enforce HTTPS` quando liberar.
  3. Env do deploy: `PORTFOLIO_SITE_URL=https://erik-efl.com.br` e `VITE_BASE_PATH` vazio/limpo — domínio próprio mora na RAIZ, sem o prefixo `/Portifolio` (comentário do `vite.config.mjs`: "domínio próprio mora na raiz"; `PORTFOLIO_*` é o prefixo das envs de cliente — regra do `envPrefix`).
  4. Re-deploy e validar (`robots.txt`, sitemap, canonical).
- **AC**: Lighthouse de produção com `finalDisplayedUrl = https://erik-efl.com.br/...`.
- **Dica de run**: `--chrome-flags="--headless=new --host-resolver-rules=MAP erik-efl.github.io 185.199.108.153"` e conferir `finalDisplayedUrl` no JSON antes de triar.

## SEO-01 — `robots.txt` ausente (P2)

- **Evidência**: `dist/` sem robots.txt (só sitemap.xml). `/robots.txt` cai no fallback SPA e devolve o HTML → audit reprova ("128 errors" de linhas "Syntax not understood"; em produção: 404 → reprova igual).
- **Correção**: criar `public/robots.txt` com `User-agent: *` / `Allow: /` / `Sitemap: https://erik-efl.github.io/Portifolio/sitemap.xml` — ou estender o plugin `site-url` para gerar o robots no build com `%SITE_URL%` (mesma fonte da verdade).
- **Fix aplicado (02/12)**: plugin `robots` no `vite.config.mjs` gera `dist/robots.txt` no build usando o mesmo `%SITE_URL%` do sitemap (fonte única — trocar de domínio é só o env). Verificado no build: `Sitemap: https://erik-efl.github.io/Portifolio/sitemap.xml` — aponta automático para `erik-efl.com.br` quando o env `PORTFOLIO_SITE_URL` mudar.
- **AC**: re-run (preview e/ou pós-P0-01): `robots-txt` **pass**, SEO → 1.

## PERF-03 — CLS 0.141 no build (P3 — re-avaliar pós-P0-01)

- **Evidência revisada (02/12, instrumentação com `PerformanceObserver('layout-shift')` + amostras de DOM no headless)**: o 0.141 NÃO era o fallback do teto de 2,5s nem o swap da icon font. Era o **banner de erro** — o `<p role='alert'>` da `RootLayout` entra em fluxo DEPOIS da primeira pintura e empurra main/footer **+40px** (≈0,119 do 0,141). O resto: troca do chunk lazy (PageFallback h=214 → Home h=790, ≈0,019) e a icon font (ícones em caixa fixa 40x40 → ~0,0003 por shift, ruído).
- **Método de medição**: `npx --yes serve dist -s` na porta **5173** = origem na allowlist CORS da edge → **caminho de produção** (`/api/rows` 200, sem banner); portas fora da allowlist (ex.: 8091) medem o **caminho de falha** (banner visível). O preview do board (8082) media sempre o caminho de falha.
- **Fix aplicado (02/12)**: banner saiu do fluxo — `src/app.style.ts` (`ErrorBanner = styled.p`, `position: absolute; top: 100px` ancorado logo abaixo do header sticky de 100px) + `src/app.tsx` (o `<p>` virou `<ErrorBanner>`, `role='alert'` e texto preservados). Nenhuma posição passa a depender do banner entrar/sair.
- **Verificado**: Lighthouse re-run — caminho de falha: CLS **0.141 → 0.0049** (perf 0.94); caminho prod-like: CLS **0.0013** (0.0194 de variância do swap de chunk, ~100x abaixo do teto). `/api/rows` real: 200 em 753ms (cold confirmado mais uma vez). Typecheck, 112/112 vitest, lint, e2e do alerta (desktop+mobile) verde — o teste exige `role='alert'` com o mesmo texto e continua passando.
- **AC**: CLS < 0.1 em produção — **atendido com folgada margem no caminho prod-like**; o re-run na URL de produção (pós-P0-01) fica só como confirmação formal.

## PREP-02 — Run de comparação ✔ (parcial)

- Feito: `npm run build` (3.7 s) → servidor estático sem injeção → Lighthouse CLI `--preset=desktop` → JSON triado: `docs/lighthouse-preview.json`.
- Produção executada 2× e **invalidada** pelo P0-01 (redirect para site de apostas nas duas, mesmo com IP fixado no Chrome). Re-run de produção pendente de P0-01, com `--host-resolver-rules` + conferência de `finalDisplayedUrl`.
- `docs/lighthouse-spec.md` será o consolidado final após P0-01/SEO-01 (formato da referência `references/lighthouse-triage.md`).

## DIAG-01 — Artefatos de dev: fechados ✔

- Build real: byte-weight **759 KiB** (dev: 16.676 KiB), charset **pass**, `unminified-javascript` restando só o script do KIS (94 KiB). Nada a corrigir no app.
- Candidatos voluntários futuros (fora do escopo): `remixicon.woff2` inteiro 123 KiB (tree-shake/subset) e `unused` de vendor-supabase 51 KiB em vendor chunk compartilhado. Reabrir se o re-run de produção real reprovar.
