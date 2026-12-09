<h1 align="center"> ☀️ Portfolio 🔎</h1>

[![CI/CD](https://github.com/Erik-EFL/Portifolio/actions/workflows/deploy.yml/badge.svg)](https://github.com/Erik-EFL/Portifolio/actions/workflows/deploy.yml)

<div align="center" style=''>

![Preview](Carousel.gif)

</div>

## 📓 Sobre

O projeto foi desenvolvido com o intuito de mostrar meus projetos e habilidades.

<details>
  <summary>Sobre o desenvolvimento</summary>
  <br />

Para o desenvolvimento do projeto, utilizei o framework ReactJS, com o objetivo de praticar e aprender mais sobre a biblioteca. O projeto foi desenvolvido com o intuito de mostrar meus projetos e habilidades, além de ser um portfólio pessoal.
Além do outras bibliotecas, como o React Router Dom, para a navegação entre as páginas, e o React Icons, para a utilização de ícones, styled-components, para a estilização dos componentes entre outras bibliotecas.

  <br />
</details>

### Habilidades utilizadas durante o desenvolvimento 💻

<details>
  <summary> 🦾 Habilidades</summary>
  <br />

- Desenvolvimento de aplicações React
- Desenvolvimento de portfólio
- Desenvolvimento de aplicações responsivas
- Desenvolvimento de aplicações com React Hooks
- Desenvolvimento de aplicações com React Router
- Metodologia ágil(Kanban)

  <br />
</details>

<details>
  <summary> 🖥️ Tecnologias</summary>
  <br />

- React.js
  - Components Funcional
  - Hooks
  - React Router
- HTML5
- CSS3
- JavaScript
- Material-ui
- Styled-components
- Git
- GitHub-pages
- Vercel

  <br />
</details>

<details>
  <summary> 🖥️ Implementações futuras 🖥️</summary>
  <br />

- Front-end
  - Aplicar atomic design
  - Criar easter eggs na página
  - ~~Criar uma página de contato/ About me~~ (feito: `/about`)
  - ~~Criar area de admin~~ (feito: `/admin`, com login Supabase)
  - ~~Aplicar testes unitários~~ (feito: Vitest, ver "Testes")
- Back-end

  - ~~Criar uma api para armazenar os dados dos projetos~~ (feito: Supabase Edge Functions + Postgres)
  - Criar testes de integração
  - ~~Criar testes E2E~~ (feito: Playwright, ver "Testes")
  - ~~Aplicar testes unitários~~ (feito: Vitest no front; `deno test` no backend)

    <br />
  </details>

## 🗂️ Estrutura

```text
src/
  app.tsx                 rotas (code splitting por rota) + layout raiz
  pages/                  Home, About, Skills, Projects, Admin, error-page
  components/             Header, Footer, Mobile (barra inferior), Cards,
                          Skeleton, Toggle, Input, ErrorBoundary
  store/language.store.ts Zustand + react-query: idioma e conteúdo do portfólio
  services/               admin-api (tabela de conteúdo), portfolio-data
                          (merge + localização), supabase-auth
  context/theme.context   tema claro/escuro persistido em localStorage
  Styles/                 tokens (grayscale/goldenPalette/semantic), temas e
                          GlobalStyle
  constant/Data/data.json conteúdo estático usado como fallback da API
e2e/                      testes de ponta a ponta (Playwright)
supabase/
  functions/api/          backend: Edge Function única (Deno) — rows, resumes,
                          analytics, session
  migrations/             SQL do projeto (conteúdo, analytics, bucket)
```

As seções de texto (`home`, `about`, `navigation`, ...) guardam um bloco por
idioma. **Skills não**: `skills` e `skillsDetails` têm uma lista única — o texto
base em português vale também para o inglês e a tradução é opcional, embutida na
própria entrada (`{ name: 'Boa comunicação', translations: { enUS: 'Good
communication' } }`). Assim não existe "skill que só aparece em um idioma".

Uma linha que ainda esteja no formato antigo (dois blocos, um por idioma) é
migrada na leitura tomando o bloco **ptBR** como fonte da lista — os nomes de
skill/ferramenta já são em inglês, então a composição do enUS é ignorada (dele
só se aproveita o título da categoria). Tradução de nome, nesse formato, não é
inferida por índice: ela só existe quando está escrita em `translations`.

O conteúdo vem da API administrativa (`/rows`) e é mesclado **por cima** de
`src/constant/Data/data.json`. Se a API estiver fora, o site continua de pé com
o conteúdo estático — é o que os testes chamam de fallback. Depois de um login
bem-sucedido em `/admin`, o painel lê e grava essas mesmas linhas.

## 🧪 Testes

| Comando                 | O que roda                                                 |
| ----------------------- | ---------------------------------------------------------- |
| `npm run test`          | unitários (Vitest + Testing Library, jsdom)                |
| `npm run test:coverage` | unitários com cobertura e **piso que falha o build**       |
| `npm run test:edge`     | backend (`deno test` em `supabase/functions/`)             |
| `npm run test:e2e`      | ponta a ponta (Playwright: desktop 1400×900 e Pixel 5)     |
| `npm run test:e2e:ui`   | mesma suíte com a interface do Playwright                  |
| `npm run verify`        | typecheck + lint + testes + edge + build (o que a CI roda) |

- Os e2e sobem o build de produção (`vite build` + `vite preview` na :4173) e
  interceptam as APIs: a do admin responde 503 (para exercitar o fallback) e a
  do GitHub é stubbada, então nada depende de rede nem de rate limit.
- `e2e/a11y.spec.ts` roda o axe (WCAG 2 A/AA) em todas as páginas e falha em
  violações `serious`/`critical`. O iframe do YouTube (DOM de terceiro) fica
  fora do scan.
- O piso de cobertura (`vite.config.mjs`) é o número real medido: ~32% de
  linhas. Módulos só de estilo (`*.style.ts`, `*.styled.ts`, `src/Styles`) não
  entram no cálculo — não têm ramificação e são cobertos pelos e2e.
- O backend tem seus próprios testes (`npm run test:edge`, `deno test` em
  `supabase/functions/`; a CI roda também `deno lint`).

## 🔧 Scripts

```sh
npm run dev            # servidor de desenvolvimento (5173)
npm run build          # build de produção (dist/)
npm run preview        # serve o build (8080)
npm run typecheck      # tsc --noEmit (inclui e2e/)
npm run lint           # eslint, 0 warnings permitidos
npm run lint:fix       # eslint --fix
npm run format         # prettier
npm run test:edge      # deno test do backend (supabase/functions/api)
npm run supabase:sync  # migra/compara conteúdo do appbackend (legado) no espelho jsonb
npm run supabase:seed-tables  # povoa as tabelas normalizadas (content_rows/data.json → tabelas)
```

O hook de pré-commit (`.husky/pre-commit`) roda `lint-staged` (eslint --fix +
prettier nos arquivos staged) e `npm run typecheck` antes de cada commit.

## 🔍 SEO e compartilhamento

- **Endereço público em um lugar só**: `PORTFOLIO_SITE_URL` (default
  `https://erik-efl.github.io/Portifolio`). O build injeta esse valor em
  `canonical`, `og:url` e `og:image` (todos precisam ser absolutos) pelo plugin
  `site-url` do `vite.config.mjs`. Trocar de domínio = mudar a variável.
- **`public/og-image.png`** é o card 1200×630 do Open Graph. Regera com
  `node scripts/make-og-image.cjs` (usa Playwright para renderizar o HTML do
  card com a foto de `src/assets/Image/perfil.webp`).
- `og:image` em `.ico` ou caminho relativo é ignorado por WhatsApp/LinkedIn —
  por isso o card é PNG absoluto, com `og:image:width/height/alt`.
- **GitHub Pages em subpasta**: `VITE_BASE_PATH=/Portifolio/` no build do CI e
  `basename` do router tirado de `import.meta.env.BASE_URL`, senão
  `/Portifolio/about` cai no `errorElement`. Com domínio próprio, apague
  `VITE_BASE_PATH`.
- O CI copia `dist/index.html` para `dist/404.html`: sem isso, abrir
  `/Portifolio/about` direto devolve o 404 do GitHub (o app nunca carrega).
- `robots.txt` só é lido na **raiz do domínio**: em `usuario.github.io/projeto`
  ele é ignorado pelo crawler. Para um domínio próprio, coloque em `public/`.
- **Metas por rota**: cada página chama `usePageMeta(META, '/rota')`
  (`src/seo/`), que troca título, description, canonical, `og:*`, `twitter:*`,
  `html lang` (pt-BR/en) e `og:locale`. O `/admin` é `noindex, nofollow`.
- **Headings**: o `h1` da home é o nome (`Sou Erik Ferreira Lima`), o cargo é
  `h2`; `/skills` e `/projects` têm `h1` só para leitor de tela (o desenho não
  tem título visível), e os cards de skill vão de `h2` (categoria) a `h3` (item).
- **JSON-LD** `Person` + `WebSite` no `index.html` (nome, cargo, stack e
  `sameAs` dos perfis) — é o que permite o Google montar o painel da pessoa.
- **`dist/sitemap.xml`** é gerado no build pelo plugin `sitemap` (as 4 rotas
  públicas, com `lastmod`); em `public/` ele não poderia usar `PORTFOLIO_SITE_URL`.
  Envie em Search Console → Sitemaps, já que o `robots.txt` da subpasta é
  ignorado.

## 🎨 Tema e breakpoints

- As cores saem de tokens semânticos (`theme.semantic.surface`,
  `surfaceElevated`, `border`, `text`, `textMuted`, `accent`, `onAccent`,
  `scrollbar`), nunca de `theme.mode === 'dark' ? ...` espalhado. Para trocar
  uma cor, mexa em `src/Styles/base-styles/colors.ts`.
- O tema vive em `localStorage['theme']` (`'light' | 'dark'`) e é aplicado como
  `data-theme` no `<html>`, então o primeiro paint já sai certo.
- Idiomas: `ptBR` e `enUS`, guardados em `localStorage['language']`. Os textos
  vêm do conteúdo (não há i18next).
- Breakpoints: `640.2px` é o corte do mobile (barra inferior no lugar do menu do
  header); `900px` empilha o hero.

## 🚀 CI

`.github/workflows/deploy.yml` roda em push na `main` e em pull request:

- **Build**: `npm ci` → typecheck → lint → `test:coverage` (piso de cobertura) →
  build, com o `lcov` publicado como artefato.
- **E2E**: instala o chromium e roda `npm run test:e2e`; guarda o relatório se
  falhar.
- **Edge Functions**: setup-deno → `deno lint` + `deno test` em
  `supabase/functions/`.
- **Deploy**: depois de build e e2e, publica `dist/` no GitHub Pages.

  <br />

### 🤝 Colaboradores 💻

<br />
<table>
  <tr>
      <td align="center">
      <a href="https://github.com/erik-efl">
        <img src="https://avatars.githubusercontent.com/u/56979306?s=400&u=526ff856d28fc3ce1926f51be6aa1f947156b8bb&v=4" width="100px;" alt="Foto de Erik Ferreida de Lima"/><br>
        <sub>
          <b>Erik Lima</b>
        </sub>
      </a>
    </td>
  </tr>
</table>

<br />

##

## ⚙️ Status do Projeto 🛠️

```js
  let projeto {
    "status": "Em desenvolvimento"
  }
```

##

## Supabase: Auth, banco e Edge Functions

O backend inteiro vive no Supabase (não há mais Firebase):

| Funcionalidade                          | Serviço                                                 |
| --------------------------------------- | ------------------------------------------------------- |
| Login do admin (email/senha)            | Supabase Auth (`@supabase/supabase-js`)                 |
| Conteúdo do portfólio (`/api/rows`)     | Postgres — 6 tabelas normalizadas (ver modelo abaixo)   |
| Contadores de acesso (`/api/analytics`) | Postgres — `analytics_daily` + `analytics_visitor_days` |
| Currículos (PDF)                        | Storage — bucket privado `resume`                       |
| API `/api/*`                            | Edge Function única (`supabase/functions/api`, Deno)    |

A Edge Function é a única que fala com o banco (service role); o navegador
autentica no Supabase Auth e manda o JWT para a API, que verifica assinatura
(`SUPABASE_JWT_SECRET`, HS256 — ou JWKS em projetos com chave assimétrica),
exige **email confirmado** e confere o email em `ADMIN_EMAILS`. Ocultar rotas na
interface não é controle de acesso: toda escrita é autorizada no servidor.

Rotas da API (mesmo contrato da API anterior): `GET /api/session`,
`GET/POST/PUT/DELETE /api/rows` (+ `/:id`), `GET/POST /api/resumes/*`,
`GET /api/analytics`, `POST /api/analytics/pageview`.

### Preparar o projeto Supabase (uma vez)

1. No **SQL Editor**, rode as migrações em ordem: `supabase/migrations/0001_redundancia.sql`
   (se ainda não rodou), `0002_analytics_postgres.sql` (tabelas de analytics,
   função `record_page_view`), `0003_content_tables.sql` (modelo relacional do
   conteúdo) e `0004_skills_tables.sql` (duas tabelas de skills, sem coluna
   artificial de discriminação).
2. Em **Authentication → Providers**, habilite **Email** — o login do admin é
   email/senha. Confira também se o domínio do site (e
   `http://localhost:5173`) está em **Redirect URLs** para as verificações de
   email do GoTrue.
3. Em **Authentication → Users**, crie/convide o usuário administrador e
   **confirme o email** (a API exige confirmado). Adicione o email exato a
   `ADMIN_EMAILS` (passo 4 abaixo).
4. Defina os secrets da Edge Function (o `SUPABASE_SERVICE_ROLE_KEY` e o
   `SUPABASE_URL` já são injetados pelo runtime — nada para configurar):

   ```sh
   supabase link --project-ref <project-ref>
   supabase secrets set ADMIN_EMAILS=seu.email@exemplo.com
   supabase secrets set CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,https://erik-efl.github.io
   ```

   `ADMIN_EMAILS` é lista separada por vírgulas. `CORS_ALLOWED_ORIGINS` precisa
   conter as origens exatas (scheme, host e porta), sem caminho nem wildcard —
   inclua a origem final do site em produção (ex.: `https://erik-efl.github.io`).

5. Publique a Edge Function:

   ```sh
   supabase functions deploy api --import-map supabase/functions/deno.json
   ```

   O `--import-map` é obrigatório: sem ele o bundler do deploy não resolve o
   bare specifier `jose` (`Failed to bundle: Relative import path "jose"`).

   `supabase/config.toml` já define `verify_jwt = false` para a function `api`:
   o gate global de JWT do Supabase bloquearia os endpoints públicos
   (`/rows`, `/resumes`, pageview); a autenticação por rota fica no router.

6. No front, preencha no `.env` (ou `.env.local`):

   ```dotenv
   PORTFOLIO_SUPABASE_URL=https://<project-ref>.supabase.co
   PORTFOLIO_SUPABASE_ANON_KEY=<chave anon/publishable>
   PORTFOLIO_ADMIN_API_URL=https://<project-ref>.supabase.co/functions/v1/api
   ```

   `PORTFOLIO_*` são configuração pública do cliente (a chave anon é pública por
   desenho — quem autoriza escrita é o servidor). O `envPrefix: 'PORTFOLIO_'` do
   `vite.config.mjs` define o que o Vite publica no bundle: nunca coloque a
   service role (`sb_secret_...`) em `PORTFOLIO_*` (nem em outra env de cliente).

### Conteúdo: modelo relacional (6 tabelas)

O conteúdo saiu do JSON-blob por seção (`content_rows`) para tabelas
normalizadas, com os mesmos ids de coluna desenhados no painel:

| Tabela           | Colunas                                                            | Granularidade                                                   |
| ---------------- | ------------------------------------------------------------------ | --------------------------------------------------------------- |
| `navigation`     | language, name, link                                               | 1 linha por item/idioma                                         |
| `footer`         | language, name, link                                               | 1 linha por item/idioma                                         |
| `copyright`      | language, copyright                                                | 1 linha por idioma                                              |
| `home`           | language, circle, name, title, description, link                   | 1 linha por idioma                                              |
| `about`          | language, description                                              | 1 linha por idioma                                              |
| `skills`         | language, category, category_index, skill_index, skill_name, level | 1 linha por habilidade/idioma (seção soft skills)               |
| `skills_details` | mesmas colunas de `skills`                                         | 1 linha por habilidade/idioma (seção `skillsDetails`, técnicas) |

Cada seção tem a PRÓPRIA tabela, com o schema exato desenhado no painel — o
import de CSV no Table Editor entra direto, sem coluna artificial de
discriminação. Convenções: `id` (identity) é a chave de ordenação;
`description` guarda os parágrafos separados por linha em branco (`\n\n` — a
API devolve o array que o front já conhece); habilidade sem nível deixa `level`
nulo (as duas tabelas de skills têm a coluna, e o painel/CSV pode deixar
vazia). RLS ativa e sem policies: só a service role lê e grava.

A API continua respondendo o jsonb por seção (`{_id, key, value}`) composto
dessas tabelas — o painel e o site não mudaram:

- **GET /api/rows** devolve as 7 seções compostas (`_id` = chave da seção:
  `home`, `skills`, `skillsDetails`, ...);
- **POST/PUT /api/rows** reescrevem as linhas da seção a partir do `value`
  jsonb (DELETE das linhas da tabela + INSERT das novas, derivadas por
  `decomposeSection`); a unidade de escrita é a seção inteira;
- **DELETE /api/rows** com array de chaves de seção esvazia a tabela
  correspondente.

Povoamento (uma vez, depois de rodar as migrações): o script lê o espelho
`content_rows` (jsonb anterior) e, para o que faltar lá, o fallback estático
`data.json`, e grava as tabelas normalizadas:

```sh
npm run supabase:seed-tables            # aplica (com SUPABASE_URL + SERVICE_ROLE no .env)
npm run supabase:seed-tables -- --dry-run   # só relata
```

O `package.json` executa o script com deno (`scripts/seed-content-tables.ts`),
que importa as regras de decomposição do próprio backend
(`supabase/functions/api/content-model.ts`) — sem duplicação de lógica. Depois
do povoamento conferido, `content_rows` pode ser descartada.

### Analytics no Postgres (antes: Firestore)

- `record_page_view` é um RPC do Postgres que recebe os valores **já validados**
  pela function (`path`, `language`, `visitorId`): insere em
  `analytics_visitor_days` (PK `<data>_<visitorId>`; o conflito detecta
  revisita do mesmo navegador no dia) e incrementa atômico em `analytics_daily`
  (views, visitantes, e um jsonb por rota e por idioma), tudo em uma chamada.
  O execute da função está revogado para anon/authenticated — só a service role
  chama, senão alguém inflaria os contadores direto no PostgREST.
- A leitura (`GET /api/analytics?days=N`, janela 1–90, default 30) filtra
  `analytics_daily` por `date >= corte` e monta a série (dias sem acesso ficam
  com zero), igual ao comportamento anterior.

### Currículos no Storage

O bucket **privado** `resume` guarda `resumes/ptBR.pdf` e `resumes/enUS.pdf`.
O upload (`POST /api/resumes/<idioma>`, até 10 MB, PDF assinado) e o download
público (`GET /api/resumes/<idioma>`) passam pela function, que assina com a
service role — o navegador nunca fala com o Storage. O download devolve
`Cache-Control: public, max-age=300` e `X-Resume-Source: supabase`.

### Migração do conteúdo legado (appbackend.io)

Se ainda houver conteúdo no appbackend.io (serviço antigo, já fora do projeto),
copie primeiro para o espelho jsonb e depois pove as tabelas normalizadas:

```sh
# No .env ou ambiente: SUPABASE_URL (do projeto), SUPABASE_SECRET_KEY (service
# role, sb_secret_...) e APPBACKEND_COLLECTION_ID (12 caracteres do painel).
npm run supabase:sync -- --dry-run   # só relata o que diverge
npm run supabase:sync                # copia o que falta/diverge para content_rows
npm run supabase:sync -- --prune     # remove sobras
```

Depois, o mesmo `.env` alimenta o povoamento das tabelas de conteúdo (seção
anterior). Linhas órfãs do appbackend nunca chegam ao modelo relacional.

### Desenvolvimento e deploy

Use Node.js `20.19+`/`22.12+` (Vite) e Deno 2 (backend). Instale dependências na
raiz e preencha `.env` (ou `.env.local`) com os valores do projeto Supabase
(passo 6 acima).

**Dev contra o projeto hospedado** (o mais simples, não exige Docker): com os
secrets `ADMIN_EMAILS`/`CORS_ALLOWED_ORIGINS` definidos (`supabase secrets set`)
e a function publicada, `npm run dev` + login em `/admin` já exercem a API real.

**Dev local completo** (opcional):

```sh
supabase start          # exige Docker; sobe Postgres/Auth/Storage/API no 127.0.0.1
supabase functions serve api
```

E aponte o front para o local (`PORTFOLIO_ADMIN_API_URL=http://127.0.0.1:54321/functions/v1/api`
e os `PORTFOLIO_SUPABASE_*` da stack local — o `supabase start` os imprime). O router
da function rotiona igual local e hosted (desconta o prefixo `/functions/v1/api`).

Para publicar uma mudança no backend:

```sh
supabase functions deploy api
```

O front é publicado no GitHub Pages pelo `deploy.yml`. Em qualquer hospedagem
estática, configure a URL exata da function no front (`PORTFOLIO_ADMIN_API_URL`) e
inclua a origem final do site em `CORS_ALLOWED_ORIGINS` (um por ambiente, sem
curingas). Os logs ficam em **Dashboard → Edge Functions → api → Logs**.

`tsconfig.json` usa `module: ESNext` com `moduleResolution: bundler`, compatíveis com Vite.

### ©️ Aviso de direitos autorais

</br>

Esse projeto foi desenvolvido para propósitos de aprendizagem e divulgação de meus projetos, todo o código e documentação são da autoria de [Erik-EFL](https://github.com/Erik-EFL) e os direitos pertencem exclusivamente a [Erik-EFL](https://github.com/Erik-EFL). É permitido baixar ou clonar o repositório para fins de estudo. Contudo, não é permitido publicar cópias totais ou parciais. Este aviso não cobre bibliotecas, dependências ou marcas, estas estão sujeitas a suas respectivas licenças.
