-- Modelo relacional do conteúdo do portfólio.
--
-- Rodar no SQL Editor do projeto (Database > SQL Editor > New query) ou com
-- `psql "$SUPABASE_DB_URL" -f supabase/migrations/0003_content_tables.sql`.
--
-- Substitui o espelho jsonb (`content_rows`, uma linha jsonb por seção) por
-- 6 tabelas normalizadas — mesmos ids de coluna do schema desenhado no painel:
--
--   navigation(language, name, link)                         1 linha por item/idioma
--   footer(language, name, link)                             1 linha por item/idioma
--   copyright(language, copyright)                           1 linha por idioma
--   home(language, circle, name, title, description, link)   1 linha por idioma
--   about(language, description)                             1 linha por idioma
--   skills(language, section, category, category_index,
--          skill_index, skill_name, level)                   1 linha por habilidade/idioma
--
-- Extras em relação ao painel: `id` (identity) = chave de ordenação; em
-- `skills`, `section` separa as duas seções que compartilham a tabela
-- ('skills' | 'skillsDetails') e `level` nulo marca habilidade sem nível.
-- `description` guarda os parágrafos separados por linha em branco (\n\n).
--
-- A tabela `content_rows` NÃO é descartada aqui: ela é a fonte do
-- povoamento (`npm run supabase:seed-tables`) e pode ser removida depois.

begin;

create table if not exists public.navigation (
  id bigint generated always as identity primary key,
  language text not null,
  name text not null,
  link text not null
);

create table if not exists public.footer (
  id bigint generated always as identity primary key,
  language text not null,
  name text not null,
  link text not null
);

create table if not exists public.copyright (
  id bigint generated always as identity primary key,
  language text not null,
  copyright text not null
);

create table if not exists public.home (
  id bigint generated always as identity primary key,
  language text not null,
  circle text not null,
  name text not null,
  title text not null,
  description text not null default '',
  link text not null
);

create table if not exists public.about (
  id bigint generated always as identity primary key,
  language text not null,
  description text not null default ''
);

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  section text not null,
  language text not null,
  category text not null,
  category_index integer not null,
  skill_index integer not null,
  skill_name text not null,
  level integer
);

-- Sem policy de propósito: só a service role (Edge Functions) lê e grava.
alter table public.navigation enable row level security;
alter table public.footer    enable row level security;
alter table public.copyright enable row level security;
alter table public.home      enable row level security;
alter table public.about     enable row level security;
alter table public.skills    enable row level security;

comment on table public.navigation is
  'Conteúdo: navegação (1 linha por item, ptBR/enUS). Consumida pela Edge Function `api`.';
comment on table public.footer is
  'Conteúdo: links do footer (1 linha por item, ptBR/enUS).';
comment on table public.copyright is
  'Conteúdo: copyright do footer (1 linha por idioma; seção footerCopyright na API).';
comment on table public.home is
  'Conteúdo: hero da home (1 linha por idioma; description = parágrafos com \\n\\n).';
comment on table public.about is
  'Conteúdo: texto do about (1 linha por idioma; description = parágrafos com \\n\\n).';
comment on table public.skills is
  'Conteúdo: habilidades das seções skills e skillsDetails (1 linha por habilidade/idioma; level nulo = sem nível).';

commit;

-- Conferência rápida:
--   select 'navigation' t, count(*) from public.navigation
--   union all select 'footer', count(*) from public.footer
--   union all select 'copyright', count(*) from public.copyright
--   union all select 'home', count(*) from public.home
--   union all select 'about', count(*) from public.about
--   union all select 'skills', count(*) from public.skills;
