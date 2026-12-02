-- Analytics no Postgres + conteúdo como fonte única no Supabase.
--
-- Rodar no SQL Editor do projeto (Database > SQL Editor > New query) ou com
-- `psql "$SUPABASE_DB_URL" -f supabase/migrations/0002_analytics_postgres.sql`.
--
-- Parte 1 substitui o Firestore: contadores diários e visitantes por dia.
-- Parte 2 torna `content_rows` a fonte primária (o appbackend.io sai do projeto)

begin;

-- ============ Parte 1: analytics (antes: Firestore server-only) ============

create table if not exists public.analytics_daily (
  date date primary key,
  views bigint not null default 0,
  visitors bigint not null default 0,
  paths jsonb not null default '{}'::jsonb,
  languages jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- PK `<data>_<visitorId>`: o INSERT que não conflita é a primeira visita do
-- navegador no dia — é assim que "visitantes únicos" não infla.
create table if not exists public.analytics_visitor_days (
  id text primary key,
  date date not null,
  visitor_id text not null,
  created_at timestamptz not null default now()
);

-- Sem policy de propósito: só a service role (Edge Functions) lê e grava.
alter table public.analytics_daily enable row level security;
alter table public.analytics_visitor_days enable row level security;

-- Incremento atômico em uma chamada: a função recebe valores JÁ VALIDADOS pela
-- Edge Function (`record_page_view` no RPC), então quem chama é a service_role.
create or replace function public.record_page_view(
  p_date date,
  p_path text,
  p_language text,
  p_visitor_id text
)
returns void
language plpgsql
volatile
as $$
declare
  first_visit boolean;
begin
  insert into public.analytics_visitor_days (id, date, visitor_id)
  values (p_date::text || '_' || p_visitor_id, p_date, p_visitor_id)
  on conflict (id) do nothing;
  -- FOUND = insert entrou (sem conflito): primeira visita do dia.
  first_visit := FOUND;

  insert into public.analytics_daily (date, views, visitors, paths, languages)
  values (
    p_date,
    1,
    case when first_visit then 1 else 0 end,
    jsonb_build_object(p_path, 1),
    jsonb_build_object(p_language, 1)
  )
  on conflict (date) do update
    set views = analytics_daily.views + 1,
        visitors = analytics_daily.visitors + (excluded.visitors),
        paths = jsonb_set(
          analytics_daily.paths,
          array[p_path],
          to_jsonb(coalesce((analytics_daily.paths ->> p_path)::bigint, 0) + 1)
        ),
        languages = jsonb_set(
          analytics_daily.languages,
          array[p_language],
          to_jsonb(coalesce((analytics_daily.languages ->> p_language)::bigint, 0) + 1)
        ),
        updated_at = now();
end;
$$;

-- RPC só pela service role. Sem isso, o anon poderia inflar contadores
-- diretamente, pulando a validação da Edge Function.
revoke execute on function public.record_page_view(date, text, text, text) from public;
revoke execute on function public.record_page_view(date, text, text, text) from anon;
revoke execute on function public.record_page_view(date, text, text, text) from authenticated;
grant execute on function public.record_page_view(date, text, text, text) to service_role;

-- ============ Parte 2: content_rows vira a fonte única (adiós appbackend) ====

comment on table public.content_rows is
  'Conteúdo do portfólio (fonte única; antes era espelho do appbackend.io). Gravação só pela service role das Edge Functions.';

-- Opcional: leitura pública direta do Postgres pelo front (sem passar pela
-- function). O site continua lendo via function por padrão; descomente junto
-- com o uso de PORTFOLIO_SUPABASE_URL/PORTFOLIO_SUPABASE_ANON_KEY no front:
-- create policy "conteudo leitura publica"
--   on public.content_rows for select to anon using (true);

commit;

-- Conferência rápida:
--   select count(*), min(date), max(date) from public.analytics_daily;
--   select id, key, updated_at from public.content_rows order by key;
