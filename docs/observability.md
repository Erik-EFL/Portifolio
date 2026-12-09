# Observabilidade da aplicação

Estado a partir de 09/12/2026 — tudo self-hosted no Supabase (nenhuma conta
externa) e um probe no GitHub Actions. O gate único do cliente continua sendo
`PORTFOLIO_ANALYTICS` (page-view, beacons de erro e web vitals ligam/desligam
juntos) e o DNT do navegador é respeitado.

## Visão geral

| Camada                           | O que é coletado                                                                                                       | Onde vive                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Erros do cliente (front + admin) | `window.onerror`, `unhandledrejection`, falhas de query/mutation (react-query), ErrorBoundary, `captureError()` manual | `telemetry_errors`                              |
| Core Web Vitals reais            | LCP, CLS, INP, FCP, TTFB por rota/visitante                                                                            | `telemetry_web_vitals`                          |
| Mutações do admin                | quem (email validado), o quê (ação/seções), resultado, duração                                                         | `admin_audit_log`                               |
| Disponibilidade                  | HTTP + contrato de `/api/rows` e HTML do site                                                                          | GitHub Actions (`.github/workflows/uptime.yml`) |
| Infra (grátis, sem código)       | latency/error rate da edge, Postgres logs, `pg_stat_statements`                                                        | Dashboard Supabase → Logs & Analytics           |

## Backend (Edge Function `api`)

Rotas novas, públicas e validadas (mesma tese do pageview: validação é a única
barreira — campos fechados, tamanhos pequenos):

- `POST /errors` — `{"source":"front"|"admin","name","message","stack?","path?","extra?"}`
  (message ≤ 2000 chars, stack ≤ 8192, extra JSON ≤ 4 KB; extra inválido é
  descartado, não derruba o relatório). O `fingerprint` de agrupamento é
  computado NO SERVIDOR (`sha256(source|name|message)`), nunca confiado ao
  cliente.
- `POST /vitals` — `{"source","metric","value","rating?","path?","visitorId"}`
  (métricas `LCP|CLS|INP|FCP|TTFB`, valor 0–60000, rating `good|
needs-improvement|poor`, visitorId no formato UUID do pageview).

Auditoria: as rotas `/session` (GET), `/rows` (POST/PUT/DELETE) e
`/resumes/<idioma>` (POST) escrevem em `admin_audit_log` por tentativa:
`outcome` `ok` (2xx) / `rejected` (4xx de negócio) / `failed` (5xx +
inesperado), com email quando o JWT passou da validação, `sections`,
`row_count`, `duration_ms` e `detail` (código/mensagem/truncados). A escrita é
best-effort — uma falha de audit não pode mascarar o resultado real da
operação; só sai `console.warn` no log da edge.

## Cliente (`src/telemetry/`)

- `beacon.ts` — gate único (produção ou `PORTFOLIO_ANALYTICS=on`, DNT, API
  configurada) + `postBeacon()` fire-and-forget com `keepalive` e timeout de
  4 s. Telemetria nunca atrasa nem quebra a página.
- `capture.ts` — `initTelemetry(source)` instala os listeners globais (uma vez
  por boot, em `main.tsx`); `captureError(error, meta)` para relatos manuais.
  Throttle: ≤ 1 envio por fingerprint a cada 5 min e teto de 20 por sessão —
  o mesmo erro não vira tempestade (nem com retry do react-query).
- `web-vitals.ts` — `import('web-vitals')` dinâmico (chunk separado; o import
  falhando vira ausência de dado, não erro) e beacon com o mesmo visitorId
  anônimo da contagem de acessos.
- Fontes etiquetadas: `initTelemetry(resolveTelemetrySource(...))` — `/admin`
  no pathname → `admin`, resto do site → `front`. O pathname vem com o
  basename (`/Portifolio/admin`) e o prefixo é descartado antes de etiquetar.
- Hooks centrais: `QueryCache.onError`/`MutationCache.onError` no `queryClient`
  (erros tratados não chegam aos listeners globais) e `componentDidCatch` do
  `ErrorBoundary` (com component stack no `extra`).

## Banco (migração `0005_observability.sql`)

Três tabelas service-role only (RLS ligado, SEM policies — leitura anon é
vazio, padrão das analytics) + índices:

- `telemetry_errors` — PK uuid, index `(fingerprint, created_at desc)`;
- `telemetry_web_vitals` — index `(metric, created_at desc)`;
- `admin_audit_log` — index `(action, created_at desc)`.

Retenção: `select public.purge_observability(30);` (service role apenas) apaga
registros mais antigos que N dias nas três tabelas. Rodar quando quiser
(SQL Editor ou `supabase db query ... --yes`); não há cron automático no
free tier.

### Consultas úteis

```sql
-- Erros agrupados (o "issue list" de pobre):
select fingerprint, source, name, message, count(*) as hits, max(created_at) as last_seen
  from public.telemetry_errors group by 1,2,3,4 order by hits desc limit 10;

-- Web vitals por métrica (P75 e % pobre = a régua do board do Lighthouse):
select metric, count(*),
       percentile_cont(0.75) within group (order by value) as p75,
       count(*) filter (where rating = 'poor')::float / count(*) as poor_share
  from public.telemetry_web_vitals group by metric order by metric;

-- Trilha do admin (últimas ações; 403 subindo = email fora de ADMIN_EMAILS):
select created_at, action, outcome, email, sections, row_count, status_code, detail
  from public.admin_audit_log order by created_at desc limit 50;
```

## Alertas e rotina

- **Uptime**: `uptime.yml` roda de hora em hora no default branch (schedule do
  GitHub não roda em branch de feature) e ao vivo por workflow_dispatch. Falha
  = e-mail do dono do repo (rota padrão de notificação das Actions). O probe
  da edge confere o CONTRATO (7 seções com os `_id`s esperados), não só o 200 —
  deploy preso no CDN ou schema drift não passa. Nota: workflows agendados
  ficam desativados depois de 60 dias sem push no repo.
- **Diário/mensal**: abrir as consultas acima no SQL Editor e o pane
  Logs & Analytics do Supabase (edge latency/errors, Postgres slow queries).
- **Falso alarme do scanner**: `sb_secret_` aparece no bundle como comparação
  de FORMATO dentro do supabase-js (`startsWith`), não como valor — o
  segredo real nunca vai ao cliente.

## O que ficou de fora (upgrade posterior)

- Sentry (ou similar) por cima dos beacons: agrupamento maduro, source maps
  com upload no build, alertas por Slack. Os beacons continuam como fallback
  local e fonte no banco.
- Rate limiting real dos beacons públicos (hoje só validação, como no
  pageview) e cron agendado de retenção.
