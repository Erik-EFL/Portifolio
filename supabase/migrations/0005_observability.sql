-- Observabilidade da aplicação (front + painel admin + edge):
--   telemetry_errors     — erros capturados no cliente (front e admin);
--   telemetry_web_vitals — Core Web Vitals medidos em navegação real;
--   admin_audit_log      — trilha de mutações administrativas (antes invisíveis).
--
-- Rodar no SQL Editor do projeto ou com
-- `supabase db query "$(cat supabase/migrations/0005_observability.sql)" --yes --project-ref <ref>`.
--
-- Todas as tabelas seguem o padrão das analytics (0002): RLS ligado, SEM
-- policies — só a service role das Edge Functions lê e grava. A chave anon lê
-- vazio e nunca escreve; os endpoint públicos (/errors, /vitals) validam o
-- payload na Edge Function antes de gravar.

begin;

-- ============ Parte 1: erros do cliente ============
create table if not exists public.telemetry_errors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Hash SHA-256 de `source|name|message`: agrupa ocorrências do mesmo erro
  -- sem guardar texto arbitrário gerado pelo cliente.
  fingerprint text not null,
  source text not null,
  name text not null,
  message text not null,
  stack text,
  path text,
  extra jsonb,
  user_agent text,
  constraint telemetry_errors_source_check check (source in ('front', 'admin'))
);
create index if not exists telemetry_errors_fingerprint_idx
  on public.telemetry_errors (fingerprint, created_at desc);

-- ============ Parte 2: Core Web Vitals reais ============
create table if not exists public.telemetry_web_vitals (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  metric text not null,
  value double precision not null,
  rating text,
  path text,
  source text not null,
  visitor_id text,
  user_agent text,
  constraint telemetry_web_vitals_metric_check
    check (metric in ('LCP', 'CLS', 'INP', 'FCP', 'TTFB')),
  constraint telemetry_web_vitals_rating_check
    check (rating in ('good', 'needs-improvement', 'poor')),
  constraint telemetry_web_vitals_source_check check (source in ('front', 'admin')),
  constraint telemetry_web_vitals_value_check check (value >= 0 and value <= 60000)
);
create index if not exists telemetry_web_vitals_metric_idx
  on public.telemetry_web_vitals (metric, created_at desc);

-- ============ Parte 3: trilha administrativa ============
create table if not exists public.admin_audit_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  action text not null,
  outcome text not null,
  email text, -- null em token inválido: o email só é conhecido depois da validação
  status_code integer,
  sections jsonb,
  row_count integer,
  duration_ms integer,
  detail jsonb,
  constraint admin_audit_log_action_check
    check (action in ('session', 'content_rows', 'resume')),
  constraint admin_audit_log_outcome_check check (outcome in ('ok', 'rejected', 'failed'))
);
create index if not exists admin_audit_log_created_idx
  on public.admin_audit_log (action, created_at desc);

alter table public.telemetry_errors enable row level security;
alter table public.telemetry_web_vitals enable row level security;
alter table public.admin_audit_log enable row level security;

comment on table public.telemetry_errors is
  'Erros capturados no cliente (front e admin), gravados pela service role da Edge Function a partir do POST /errors validado.';
comment on table public.telemetry_web_vitals is
  'Core Web Vitals (LCP/CLS/INP/FCP/TTFB) medidos em navegação real, gravados pela service role da Edge Function a partir do POST /vitals validado.';
comment on table public.admin_audit_log is
  'Trilha de mutações da API de administração: quem (email validado), o quê (ação/seções), resultado e duração. Gravado pela própria Edge Function nas rotas mutantes.';

-- ============ Parte 4: limpeza (janela de retenção) ============
-- Sem cron gratuito garantido: a limpeza é um RPC que a service role chama
-- manualmente (SQL Editor ou `supabase db query "select public.purge_observability(30);" --yes`).
create or replace function public.purge_observability(p_retention_days integer)
returns table (purged_errors bigint, purged_vitals bigint, purged_audit bigint)
language plpgsql
volatile
as $$
begin
  with removed as (
    delete from public.telemetry_errors
    where created_at < now() - make_interval(days => p_retention_days)
    returning 1
  )
  select count(*) into purged_errors from removed;

  with removed as (
    delete from public.telemetry_web_vitals
    where created_at < now() - make_interval(days => p_retention_days)
    returning 1
  )
  select count(*) into purged_vitals from removed;

  with removed as (
    delete from public.admin_audit_log
    where created_at < now() - make_interval(days => p_retention_days)
    returning 1
  )
  select count(*) into purged_audit from removed;
end;
$$;

revoke execute on function public.purge_observability(integer) from public;
revoke execute on function public.purge_observability(integer) from anon;
revoke execute on function public.purge_observability(integer) from authenticated;
grant execute on function public.purge_observability(integer) to service_role;

commit;

-- Consultas úteis:
--   select fingerprint, source, message, count(*) as hits, max(created_at) as last_seen
--     from public.telemetry_errors group by 1, 2, 3 order by hits desc limit 10;
--   select metric, count(*),
--          percentile_cont(0.75) within group (order by value) as p75,
--          count(*) filter (where rating = 'poor') as poor
--     from public.telemetry_web_vitals group by metric order by metric;
--   select created_at, action, outcome, email, sections, row_count, status_code, detail
--     from public.admin_audit_log order by created_at desc limit 50;
--   select source, count(*), coalesce(avg(value), 0) from public.telemetry_web_vitals group by 1;
