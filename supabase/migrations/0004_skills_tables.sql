-- Correção do modelo de skills: em vez de UMA tabela compartilhada com a coluna
-- `section`, separamos em duas tabelas com o MESMO schema desenhado no painel —
-- assim o import de CSV no Table Editor funciona sem coluna artificial.
--
--   skills          → seção `skills`      (soft skills; level costuma ser nulo)
--   skills_details  → seção `skillsDetails` (técnicas, com level)
--
-- Rodar no SQL Editor ou com `psql "$SUPABASE_DB_URL" -f .../0004_skills_tables.sql`.
-- A migração 0003 cria a tabela antiga quando ainda não existe (por isso o
-- `to_regclass` abaixo em vez de rename direto).

begin;

do $$
begin
  if to_regclass('public.skills') is not null then
    alter table public.skills rename to skills_details;
  end if;
end $$;

create table if not exists public.skills_details (
  id bigint generated always as identity primary key,
  language text not null,
  category text not null,
  category_index integer not null,
  skill_index integer not null,
  skill_name text not null,
  level integer
);

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  language text not null,
  category text not null,
  category_index integer not null,
  skill_index integer not null,
  skill_name text not null,
  level integer
);

alter table public.skills        enable row level security;
alter table public.skills_details enable row level security;

comment on table public.skills is
  'Conteúdo: seção skills (soft skills; level nulo = sem nível). 1 linha por habilidade/idioma.';
comment on table public.skills_details is
  'Conteúdo: seção skillsDetails (técnicas). 1 linha por habilidade/idioma; level nulo = sem nível.';

commit;

-- IMPORTANTE: as linhas que já existiam em `skills` (da migração 0003 ou de
-- imports anteriores) foram renomeadas junto para `skills_details`. Se elas
-- eram da seção soft (`skills`), mova-as antes de importar:
--   insert into public.skills (language, category, category_index, skill_index, skill_name, level)
--   select language, category, category_index, skill_index, skill_name, level from public.skills_details;
--   truncate table public.skills_details;
-- Ou, mais simples: `truncate table public.skills_details;` e rode o seeder
-- (`npm run supabase:seed-tables`), que povoa as duas tabelas do espelho jsonb.
