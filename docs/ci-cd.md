# CI/CD — mapa do fluxo

Três anéis de verificação, do mais rápido ao mais completo. Nada importante
roda em só um lugar: o que roda localmente é espelho do que roda na Actions,
com exceções documentadas abaixo.

## 1. Local — a cada commit

`.husky/pre-commit` (husky v9): só os arquivos staged.

- `lint-staged` (eslint --fix + prettier nos staged)
- typecheck do projeto inteiro (`tsc --noEmit`)

Tudo via `node <path-direto>` (nunca shims de `.bin`): o Windows bloqueia o
`cygpath.exe` do Git de Program Files (WDAC, WinError 4551) e o script-shell
do npm é o git-bash — shims quebram fora dos terminais configure.

## 2. Local — a cada push

`.husky/pre-push`: espelho do job **Build** da Actions, sem coverage/e2e.

1. `tsc --noEmit`
2. `eslint src --ext .ts,.tsx --max-warnings 0`
3. `vitest run` (suíte completa do front)
4. `deno test` (backend) — **pulado silenciosamente com aviso** se `deno` não
   estiver no PATH do shell do hook; o job edge da Actions cobre o mesmo par
   lint+test
5. `vite build` (produção, sem envs — fallback estático ok)

Bypass de emergência: `git push --no-verify` — a Actions continua sendo a
rede de segurança total (o deploy do Pages só sai com Build+E2E verdes).

Roda tudo manualmente quando quiser (fora do hook, os terminais Hermes dão
conta dos npm scripts):

- `npm run verify` — exatamente a cadeia do pre-push (typecheck, lint, test,
  test:edge, build)
- `npm run verify:full` — verify + e2e (Playwright), o espelho do que a
  Actions faz antes de publicar

## 3. GitHub Actions — `.github/workflows/deploy.yml`

Gatilhos: `push` em `main` e todo `pull_request`.

| Job                                             | O que roda                                                                                                                                                                                                          | Notas                                                                                                   |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **build**                                       | typecheck → lint → `test:coverage` (thresholds: statements 90 / branches 83 / functions 89 / lines 91 — em `vite.config.mjs`) → build com secrets `PORTFOLIO_*` → fallback SPA (`cp dist/index.html dist/404.html`) | Sobem artifact `production-files` e o `coverage`                                                        |
| **e2e** (precisa de build)                      | Playwright Chromium                                                                                                                                                                                                 | Browser cached por `hashFiles('package-lock.json')` — só baixa de novo quando o `@playwright/test` muda |
| **edge**                                        | `deno lint` + `deno test` (`supabase/functions/api`)                                                                                                                                                                | Independente dos jobs do front                                                                          |
| **deploy** (precisa de build+e2e, main push só) | Push do `dist` no branch `gh-pages` (peaceiris, `permissions: contents: write` no job)                                                                                                                              | Fonte do Pages = `gh-pages`, path `/`                                                                   |

`concurrency` no workflow: group `ci-deploy-<ref>`, com
`cancel-in-progress` **apenas para PRs** — main nunca é cancelado (cortar o
deploy no meio pode interromper o push para `gh-pages`).

Cada job baixa o cache npm do setup-node; nenhum job lê `.env*` — os
secrets do repo são `PORTFOLIO_SUPABASE_URL`,
`PORTFOLIO_SUPABASE_ANON_KEY` e `PORTFOLIO_ADMIN_API_URL` (ver
`docs/lighthouse-board.md` / skill `supabase-edge-portfolio` para o wiring
completo e o troubleshooting de envs).

## Políticas que o fluxo carrega

- **Piso de cobertura**: os thresholds de `vite.config.mjs` são o piso real
  medido; suba o número junto com os testes (nunca baixe para dar verde —
  teste antes do que muda a métrica).
- Um erro que passa no pre-push vai ser pego pela Actions no máximo no
  `push` seguinte; nenhum dos dois lados dispensa o outro.
- O `e2e` é o único que não roda nas garras locais do dia a dia (browsers,
  tempo) — por isso o `verify:full` existe para rodá-lo manualmente antes
  de abrir PR.
