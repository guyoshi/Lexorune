create table public.studio_validation (
 admin_id uuid not null references auth.users(id) on delete cascade,
 build_id text not null check(length(build_id) between 1 and 80),
 test_key text not null check(test_key ~ '^[a-z0-9-]{1,60}$'),
 device text not null check(device in ('desktop','android-browser','android-pwa','ios-browser','ios-pwa')),
 variant text not null check(variant in ('all','en-GB','en-US','es-ES','es-MX')),
 status text not null check(status in ('passed','failed','blocked','pending')),
 note text not null default '' check(length(note)<=500),
 updated_at timestamptz not null default now(),
 primary key(admin_id,build_id,test_key,device,variant)
);
alter table public.studio_validation enable row level security;
revoke all on public.studio_validation from public, anon, authenticated;
grant select,insert,update on public.studio_validation to service_role;
create function public.studio_metrics(p_admin uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
 with study as (select user_id,created_at,completed_at from public.island_study_runs where user_id<>p_admin),
 reviews as (select user_id,created_at from public.lesson_review_attempts where user_id<>p_admin),
 activity as (select user_id,created_at from study union all select user_id,created_at from reviews),
 days as (select generate_series((now() at time zone 'UTC')::date-6,(now() at time zone 'UTC')::date,interval '1 day')::date as day)
 select jsonb_build_object(
 'profiles',(select count(*) from public.profiles where user_id<>p_admin),
 'onboarded',(select count(*) from public.profiles where user_id<>p_admin and onboarding_complete),
 'active7',(select count(distinct user_id) from activity where created_at>=now()-interval '7 days'),
 'started7',(select count(*) from study where created_at>=now()-interval '7 days'),
 'completed7',(select count(*) from study where completed_at>=now()-interval '7 days'),
 'review7',(select count(*) from reviews where created_at>=now()-interval '7 days'),
 'daily',(select jsonb_agg(jsonb_build_object('day',d.day,'active',(select count(distinct user_id) from activity a where (a.created_at at time zone 'UTC')::date=d.day),'reviews',(select count(*) from reviews r where (r.created_at at time zone 'UTC')::date=d.day)) order by d.day) from days d)
 );
$$;
revoke all on function public.studio_metrics(uuid) from public,anon,authenticated;
grant execute on function public.studio_metrics(uuid) to service_role;
