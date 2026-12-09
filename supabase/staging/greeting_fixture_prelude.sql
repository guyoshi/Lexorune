-- Minimal synthetic PostgreSQL fixture, not the full Supabase stack.
do $$ begin if current_database()<>'lexorune_greeting_fixture' then raise exception 'disposable greeting database required';end if;end $$;
create role anon nologin;
create role authenticated nologin;
create schema auth;
create schema lexorune_private;
create function auth.uid() returns uuid language sql stable set search_path='' as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated;
create table public.curriculum_worlds(id text primary key,enabled boolean not null,curriculum_version text not null);
create table public.curriculum_phases(id text primary key);
insert into public.curriculum_worlds values('island',true,'0.1.0');
insert into public.curriculum_phases values('island.greet');
create table public.adventures(id uuid primary key,user_id uuid not null,target_locale text not null,unique(id,user_id));
insert into public.adventures values
 ('d1000000-0000-4000-8000-000000000001','d2000000-0000-4000-8000-000000000001','en-GB'),
 ('d1000000-0000-4000-8000-000000000002','d2000000-0000-4000-8000-000000000002','es-MX');
-- Stand-in route gate: validates ownership, not actual pack/graph requirements.
create function public.lexorune_locale_route(p_adventure_id uuid)
returns table(phase_id text,state text) language sql stable security definer set search_path='' as $$
 select 'island.greet'::text,'available'::text from public.adventures a where a.id=p_adventure_id and a.user_id=auth.uid()
$$;
revoke all on function public.lexorune_locale_route(uuid) from public,anon;
grant execute on function public.lexorune_locale_route(uuid) to authenticated;
-- Current trigger dependency; no spelling exceptions needed for these fixtures.
create table lexorune_private.island_minor_spelling(language text,entered text,canonical text);
