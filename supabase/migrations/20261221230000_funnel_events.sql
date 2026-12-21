-- P03-06 (I-105): funil mínimo da porta de entrada. Sem nome, e-mail, texto livre, voz, id de conta ou dado de menor.
-- O visitante é um UUID aleatório do navegador, não cruza com auth.users nem com ferramenta de anúncio.
-- Gravação anônima só pela função abaixo (RLS sem política = tabela fechada). Leitura só por service_role (Studio, função de dono).
-- Retenção: 400 dias, apagados por lexorune_funnel_purge(). Exclusão: o visitante pode pedir apagamento pelo UUID do navegador.
create table if not exists public.funnel_events(
 id bigint generated always as identity primary key,
 visitor uuid not null,
 event text not null check(event in('demo_started','first_answer','mission_completed','account_created','review_completed')),
 source text check(source is null or source~'^[a-z0-9][a-z0-9_-]{0,39}$'),
 app_version text check(app_version is null or app_version~'^\d{1,3}\.\d{1,3}\.\d{1,3}$'),
 locale text check(locale is null or locale in('en-GB','en-US','es-ES','es-MX')),
 elapsed_ms integer check(elapsed_ms is null or elapsed_ms between 0 and 3600000),
 created_at timestamptz not null default now()
);
alter table public.funnel_events enable row level security;
revoke all on public.funnel_events from public,anon,authenticated;
create unique index if not exists funnel_events_once on public.funnel_events(visitor,event) where event in('demo_started','first_answer','account_created');
create index if not exists funnel_events_day on public.funnel_events(created_at,event);

create or replace function public.lexorune_funnel_record(p_event text,p_visitor uuid,p_source text,p_version text,p_locale text,p_elapsed_ms integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if p_event is null or p_visitor is null then return;end if;
 -- Teto simples contra abuso: 60 eventos por visitante por dia.
 if (select count(*) from public.funnel_events where visitor=p_visitor and created_at>now()-interval '1 day')>=60 then return;end if;
 insert into public.funnel_events(visitor,event,source,app_version,locale,elapsed_ms) values(p_visitor,p_event,p_source,p_version,p_locale,p_elapsed_ms) on conflict do nothing;
exception when check_violation then return;
end $$;
revoke all on function public.lexorune_funnel_record(text,uuid,text,text,text,integer) from public;
grant execute on function public.lexorune_funnel_record(text,uuid,text,text,text,integer) to anon,authenticated;

-- Funil por origem. Retorno de coorte: visitantes cujo primeiro evento foi há ≥1 dia e voltaram em outro dia.
create or replace function public.lexorune_funnel_summary(p_days integer default 30)
returns jsonb language sql stable security invoker set search_path='' as $$
 with w as (select * from public.funnel_events where created_at>=now()-make_interval(days=>greatest(1,least(coalesce(p_days,30),400)))),
 by_event as (select coalesce(source,'direto') as source,event,count(distinct visitor) as visitors from w group by 1,2),
 first_day as (select visitor,min(created_at::date) as d0 from w group by visitor),
 ret as (select count(*) filter(where exists(select 1 from w x where x.visitor=f.visitor and x.created_at::date>f.d0)) as returned,count(*) as cohort from first_day f where f.d0<current_date),
 timing as (select percentile_cont(0.5) within group(order by elapsed_ms) as median_first_answer_ms from w where event='first_answer' and elapsed_ms is not null)
 select jsonb_build_object('days',p_days,
  'events',coalesce((select jsonb_agg(jsonb_build_object('source',source,'event',event,'visitors',visitors)) from by_event),'[]'::jsonb),
  'cohort',(select jsonb_build_object('visitors',cohort,'returned',returned) from ret),
  'medianFirstAnswerMs',(select median_first_answer_ms from timing));
$$;
revoke all on function public.lexorune_funnel_summary(integer) from public,anon,authenticated;
grant execute on function public.lexorune_funnel_summary(integer) to service_role;

create or replace function public.lexorune_funnel_purge() returns integer language sql security invoker set search_path='' as $$
 with d as (delete from public.funnel_events where created_at<now()-interval '400 days' returning 1) select count(*)::integer from d;
$$;
revoke all on function public.lexorune_funnel_purge() from public,anon,authenticated;
grant execute on function public.lexorune_funnel_purge() to service_role;
