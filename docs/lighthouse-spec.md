# Spec — Issues do Lighthouse

Roda analisada: Lighthouse 13.5.0, `fetchTime` 2026-12-02T17:36:47Z, URL
`http://localhost:5173/` (Home, desktop, throttle simulado), CPU ~3819
benchmark.

**Aviso de contexto**: o run foi contra o **servidor de desenvolvimento do
Vite**, não contra o build de produção. Em dev o Vite serve módulos
não-minificados, sem code splitting, sem gzip e com um request por arquivo
(126 requests / 98 scripts / ~17 MB; `resource-summary` mostra **0
stylesheets** — em dev o CSS entra via JS de styled-components e o
`remixicon.css` é servido como script). Métricas de performance desses runs
são para triagem, não para reprova. O relatório chegou em duas partes; a
máquina tinha **Kaspersky e extensões** injetando tráfego (react-devtools,
ghostery etc. aparecem no treemap — ver Issue 1). Ações que dependem de
métrica devem ser revalidadas com: `npm run build` + `npx vite preview
--host 127.0.0.1` + Lighthouse contra o preview, e contra o site publicado.

## Atualização 02/12 — execução (supersede as pendências no fim do arquivo)

Board: `docs/lighthouse-board.md` · Runs novos: `docs/lighthouse-preview.json`
(preview do build via `npx --yes serve dist -s` — válido) e `docs/lighthouse-production.json`
(INVÁLIDO — P0-01 abaixo). Scores: dev [53/94/77/100] → preview do build [**89/100/77\*/92**]. \* BP do preview reprova só por ruído KIS (`is-on-https`) e CORS previsto (origem :8082 fora da
allowlist da edge — não ocorre em produção).

Complemento do contexto de ambiente:

- **Console Ninja (extensão VS Code)** patcheia `node_modules/vite/bin/vite.js` e injeta
  ~70 KB de script inline ANTES do head em dev **e** no `vite preview` (doc 5KB→76KB) — é a
  causa real do `charset` reprovar: o `<meta charset>` da linha 4 cai no byte 70.689 do doc
  servido (o audit exige os 1024 primeiros). Medição local limpa: `npx --yes serve dist -s`
  (gzip + SPA fallback + header `text/html; charset=utf-8`, igual ao Pages).
- **P0-01 — domínio customizado squatado**: o Pages do repo responde
  `erik-efl.github.io/Portifolio` com 301 → `www.eriklima.me` (Server: GitHub.com; não há
  CNAME no repo — config do Pages Settings) → 301 `88vv2026.com` (Cloudflare) → 301
  `m.pulibet341.com` (site de apostas). Decisão do dono: domínio novo `erik-efl.com.br`
  (registrado; DNS ainda no parking do Porkbun em 02/12). Pendências: DNS (`A` →
  185.199.108/109/110/111.153, `CNAME` www → `erik-efl.github.io`), custom domain no
  Pages, envs do deploy `PORTFOLIO_SITE_URL=https://erik-efl.com.br` + `VITE_BASE_PATH` vazio.

Status das issues deste spec (evidência detalhada no board):

- **1, 11** (KIS) → arquivadas como ruído; inclui o achado novo do `charset` (Console
  Ninja, não é bug do app). Nos runs de produção https o KIS não ataca o document.
- **2, 4, 5** (artefatos de dev) → fechados pelo preview: byte-weight **759 KiB** (vs 17 MB),
  minificado/code-split, FCP 0.7 s, LCP 1.6 s, SpeedIndex 0.7 s, TTI 1.6 s.
- **3, 8** (edge `/api/rows`) → **CORRIGIDO**: `Promise.all` nas 7 leituras de
  `listContentRows` (`supabase/functions/api/content.ts`), ordem do contrato preservada;
  `npm run test:edge` 84/84 + `deno lint` limpo. Falta `supabase functions deploy api`
  (mudança vira real só no deploy) e o AC numérico de cold start no re-run de produção.
  Ações 2/3 da issue 8 (cold start/cache) continuam como opções se o p95 ainda reprovar.
- **6** (TBT 0) → confirmado no preview (TBT 0 ms).
- **7** (CLS) → preview mediu **0.141** (score 0.78), turno dentro do `<main>` — plausível:
  fallback estático no teto de 2,5 s (CORS bloqueou `/api/rows` no preview) + swap do icon
  font (123 KiB). PERF-03: re-medir em produção pós-P0-01; fix (min-height) só se persistir.
- **9** (remixicon 123 KiB) e **12** (shimmer `background-position-x`) → voluntárias (P4),
  com número real em mãos — no preview não reprovaram auditoria de animação.
- **13** (headers de segurança) → o domínio próprio (`erik-efl.com.br`) reabre o critério
  HSTS; o Pages segue sem headers customizáveis (meta CSP é a opção).
- **14, 15** → arquivadas (dev).
- **NOVO — LCP do perfil**: elemento LCP era o `perfil.webp` com `loading="lazy"` herdado do
  default do `<Image>` + load delay 3.424 s. **CORRIGIDO**: hero com `loading='eager'` +
  `fetchpriority='high'` (React 18.2 exige o atributo em minúsculo; prop adicionada ao
  componente base). Preview: load delay **650 ms**, LCP 1.6 s, discovery
  `priorityHinted=true`/`eagerlyLoaded=true`.
- **NOVO — a11y**: contraste 4.49:1 da nav mobile e `landmark-one-main` ausente.
  **CORRIGIDOS**: novo passo `grayscale[75] = #A6A6A6` (5.19:1) em `dark.textMuted` e
  `<main>` no `RootLayout`. Preview: a11y **100**.
- **NOVO — robots.txt ausente**: `/robots.txt` caía no fallback SPA (HTML → "128 errors").
  **CORRIGIDO**: plugin `robots` no `vite.config.mjs` gera o arquivo no build com o mesmo
  `%SITE_URL%` do sitemap (fonte única). Re-run pendente do deploy.

Ordem vigente (supersede a lista do fim do arquivo): **P0-01 (DNS/Pages/envs) → deploy da
edge → re-run de produção (conferir `finalDisplayedUrl`) → fechar SEO-01/PERF-02 numéricos →
PERF-03 se CLS ≥ 0.1**.

---

## Resumo da triagem

| #   | Issue (audit)                                                                        | Score             | Classificação                     | Prioridade        |
| --- | ------------------------------------------------------------------------------------ | ----------------- | --------------------------------- | ----------------- |
| 1   | `is-on-https` — "Does not use HTTPS" (21 requests inseguros)                         | 0                 | Ruído de ambiente (antivírus)     | Baixa             |
| 2   | `first-contentful-paint` 7.3 s                                                       | 0                 | Artefato de dev                   | Média (revalidar) |
| 3   | `largest-contentful-paint` 14.1 s                                                    | 0                 | Misto: dev + latência real da API | Alta              |
| 4   | `speed-index` 7.9 s                                                                  | 0                 | Artefato de dev                   | Média (revalidar) |
| 5   | `interactive` 14.1 s                                                                 | 0                 | Artefato de dev                   | Média (revalidar) |
| 6   | `total-blocking-time` 0 ms / `max-potential-fid` 20 ms                               | 1                 | OK (sinal positivo)               | —                 |
| 7   | `cumulative-layout-shift` 0.094 (0.91)                                               | 0.91              | Real (troca skeleton→conteúdo)    | Média             |
| 8   | Latência de servidor 2 917 ms (origem `supabase.co`, `/api/rows` ≈ 2.9 s)            | n/a (informativo) | **Real — principal achado**       | Alta              |
| 9   | Fonte de ícones com o arquivo inteiro: `remixicon.woff2` 125 KB, carregada a ~730 ms | n/a               | Real (produção inclui)            | Média             |
| 10  | 126 requests / 98 scripts / 17 MB transferidos                                       | n/a               | Artefato de dev                   | Baixa (revalidar) |
| 11  | Script do Kaspersky (274 KB http) entre os maiores custos de execução                | n/a               | Ruído de ambiente                 | Baixa             |
| 12  | `non-composited-animations` — 7 elementos animando `background-position-x`           | n/a               | Real (melhora de render)          | Média             |
| 13  | Headers de segurança ausentes: CSP/HSTS/COOP/XFO/TrustedTypes                        | n/a               | Real, limitado pelo GitHub Pages  | Baixa             |
| 14  | 1 long task de 199 ms ("Unattributable")                                             | n/a               | Artefato de dev                   | Baixa             |
| 15  | Source maps válidos (avisos triviais)                                                | 1                 | OK                                | —                 |

## Detalhe por issue

### 1. `is-on-https` (score 0) — ruído de ambiente

Os 21 "requests inseguros" são todos `gc.kis.v2.scr.kaspersky-labs.com`
(beacons do Kaspersky injetados no navegador local) além do próprio host
`http://localhost:5173`. Nenhum asset do app é HTTP; a única chamada externa
do negócio, `https://vwrnwqiehcyoilyreyvq.supabase.co`, usa H2/HTTPS.

Ação: nenhuma no app. Para limpar o ruído nos próximos runs, rodar o
Lighthouse sem o monitor web do Kaspersky ou em janela do Chrome sem
extensões (`chrome-flags="--incognito"` não basta se o Kaspersky engancha o
processo — desativar o WebAV para o teste).

### 2/4/5. FCP 7.3 s, Speed Index 7.9 s, TTI 14.1 s (scores 0) — artefato de dev

Em dev cada arquivo do projeto é um request transformado na hora (o run
mostra ~98 scripts); sem minificação, sem comprimir. O TBT mediu 0 ms e a
execução de script total ~0.4 s — a página NÃO é pesada de CPU; o tempo é
rede + orquestração do Vite. No mundo sem throttle, a mesma página: FCP
**754 ms**, Speed Index **1 904 ms**, LCP 3.5 s (dominado pela API,
Issues 3/8). Essas métricas devem ser revalidadas contra o build de
produção antes de qualquer otimização.

Ação: re-run contra `vite preview` (build) e contra
`https://erik-efl.github.io/Portifolio` antes de tomar decisão de
otimização.

### 3. LCP 14.1 s + 8. Latência da API 2.9 s — o ponto real e acionável

As métricas fecham o diagnóstico no elemento e na causa:

- `/api/rows` (edge Supabase): request em ~755 ms, resposta a ~3 674 ms —
  **2 919 ms** para 4 KB de JSON. `network-server-latency` confirma a origem:
  `supabase.co` **2 917 ms** vs 11 ms do próprio localhost.
- `metrics`: `lcpLoadDelay` **13 994 ms** — o elemento LCP espera dados, não
  rede local. Na observação sem throttle, `observedLargestContentfulPaint`
  = **3 511 ms**, casa com o fim do request `/api/rows` (3 674 ms):
  **o LCP é o conteúdo da Home que espera `/api/rows`.**
- Causa provável: cold start da Edge Function + round-trips do PostgREST em
  série (a API compõe as 7 seções em loop, uma leitura por tabela —
  `listContentRows` em `supabase/functions/api/content.ts`).

Ações candidatas (nessa ordem):

1. **Paralelizar as leituras das 7 tabelas** na edge (`Promise.all` nos
   `listRows`) — corta o tempo de composição em ~6x sem tocar o front.
2. Reduzir cold start: a função é única (`api`); avaliar `isolate`/mínima
   instância ou um ping de aquecimento; medir p95 real do endpoint.
3. Caching do `/api/rows` (Cache-Control curto + `stale-while-revalidate` ou
   cache no front em `sessionStorage` para o primeiro paint) — mas manter o
   contrato de fallback estático já existente.
4. Re-medir o LCP em produção para separar o que é latência da API do que
   é artefato de dev.

### 6. TBT 0 ms / maxFID 20 ms — sinal positivo

Nenhum trabalho de bloqueio de thread na janela FCP→TTI. Nada a fazer; os
bundlers de produção devem manter isso (o bundle tem hydrations leves).

### 7. CLS 0.094 — o card da Home troca de conteúdo

`layout-shifts` aponta 11 shifts; os três maiores são o **mesmo elemento** —
a caixa de conteúdo da Home (`body > div#root > section > section`,
"Sou Erik Ferreira Lima / Desenvolvedor Front-end", 372×555 no viewport do
run): 0.0677 + 0.0157 + 0.0090 ≈ **0.072**; o resto é ruído (<0.001). É o
swap do skeleton/fallback pelo conteúdo quando `/api/rows` responde (ou aos
2,5 s do teto do skeleton). O card primário e a barra de navegação mobile
também deslocam levemente.

Ações candidatas:

1. Reservar/estabilizar altura do bloco de conteúdo da Home (min-height
   próxima do estado final) enquanto os rows não chegam.
2. Revalidar o CLS no run de produção após a melhora da Issue 8.

### 9. Ícones: `remixicon.woff2` inteiro (125 KB) para poucos glifos

O app carrega o arquivo completo da fonte Remix Icon em runtime; os ícones
usados são poucos (header/footer/admin). O custo é fixo em produção (o CSS
importa o arquivo `remixicon.css` completo, 120 KB, e o woff2).

Ações candidatas (escolher uma):

1. Migrar os ícones usados para componentes `@remixicon/react` com
   tree-shake (SVG inline, zero runtime de fonte).
2. Ou subset da fonte (só os codepoints usados) com `wastify`-like/unicode
   range.
3. Ou manter — 125 KB comprimidos (~50 KB gz) uma vez, com cache forte;
   decidir com o run de produção em mãos.

### 10. 98 scripts / 17 MB — artefato de dev

Assinatura clara do Vite dev (request por módulo + deps não otimizadas:
`react-dom` 2.6 MB, `@fortawesome` 2.7 MB, `react-icons_bi` 2.5 MB,
`supabase-js` 2.4 MB...). O build de produção tem code splitting + minify
(`dist/` com chunks pequenos). Ação: nenhuma no app; re-validar com o run
em produção.

### 11. Kaspersky entre os scripts mais caros — ruído

274 KB injetados que não são do projeto; desligar o monitor no próximo run.

### 12. `non-composited-animations` — 7 elementos com `background-position-x`

7 elementos animam `background-position-x` (animação `bTrirp`, classes
`sc-gtsusp`/`sc-bdnzMm` — decorado/shimmer). Animação não compositável:
despacha para a main thread. O audit não atribuiu CLS a eles (elementos
zero-pixel no run), mas a troca é barata e segura: animar `transform:
translateX` num pseudo-elemento com gradiente deslocado, ou `opacity`.
Revalidar visual depois.

### 13. Headers de segurança ausentes (CSP/HSTS/COOP/XFO/TrustedTypes)

`csp-xss`, `has-hsts`, `origin-isolation`, `clickjacking-mitigation` e
`trusted-types-xss` marcam High/informativo: sem CSP em enforcement, sem
HSTS, sem COOP, sem frame-ancestors/XFO, sem Trusted Types. Limitação
estrutural: o **GitHub Pages não permite headers customizados** — não há
onde setar `Content-Security-Policy`/`Strict-Transport-Security`/`COOP` por
header. Ações candidatas:

1. Meta CSP no `index.html` — cobre parte do modelo (sem `frame-ancestors`,
   que não vale em meta); avaliar custo/benefício antes.
2. Se migrar de host (Cloudflare Pages/Vercel), os headers voltam a ser
   configuráveis — anotar como critério do próximo deploy.
3. HSTS só faz sentido com domínio próprio; hoje o Pages força HTTPS no
   `*.github.io` mesmo sem o header.

Baixa prioridade: site estático com pouca superfície de XSS (sem input de
terceiro renderizando HTML) e API detrás de função validada.

### 14/15. Long task 199 ms e source maps — OK/dev

A única long task é a carga dos deps em dev ("Unattributable",
`main-thread-tasks`: maior task real do app 198 ms inicial; TBT ainda 0
porque não bloqueia input na janela critica). Source maps dev presentes
(aviso trivial de `.sourcesContent` faltando num dep + erros de mapas das
extensões). Nada a fazer.

## Pendências do próprio run

Não vieram: `total-byte-weight` (tabela), `uses-long-cache-ttl`,
`unused-css-rules`, `unused-javascript`, `render-blocking-resources`,
`dom-size` e as categorias consolidadas (Performance/A11y/Best-Practices/
SEO). Re-rodar completo — melhor diretamente no preview do build ou no site
publicado, que é o alvo do usuário final.

## Ordem de execução sugerida

1. Re-run completo de Lighthouse contra `vite preview` (build de produção)
   — separa artefato de dev do problema real. Salvar o JSON em `docs/`.
2. Edge: paralelizar os `listRows` de `composeSectionByKey` (Issue 3/8) +
   medir p95 do endpoint antes/depois.
3. CLS: estabilizar min-height do bloco principal vs skeleton (Issue 7).
4. Ícones: decidir subset/tree-shake com o número de produção (Issue 9).
5. Shimmer: trocar `background-position-x` por animação compositável
   (Issue 12).
6. Headers de segurança: anotar como critério do próximo deploy (Issue 13).
7. Limpar ambiente (sem Kaspersky/extensões) para os próximos runs.
