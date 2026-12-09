-- Synthetic PostgreSQL schema for isolated quality SQL regression.
-- No connection to production; CI creates a disposable service.
create role anon;
create role authenticated;
create role service_role bypassrls;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
grant usage on schema auth to authenticated;
grant execute on function auth.uid() to authenticated;
create table public.profiles(user_id uuid primary key,birth_date date);
create table public.island_study_runs(id uuid primary key,user_id uuid not null,phase_id text not null,target_locale text not null,mode text not null,route_version text not null,activity_policy text not null,created_at timestamptz not null default now(),completed_at timestamptz);
create table public.island_study_receipts(id uuid primary key,user_id uuid not null default auth.uid(),run_id uuid not null references public.island_study_runs(id) on delete cascade,step_id text not null,answer text,result text,feedback_note text,created_at timestamptz not null default now());
grant insert on public.island_study_receipts to authenticated;
grant select on public.island_study_runs,public.island_study_receipts to service_role;
create schema lexorune_private;
-- Minimal grading fixture; not a replacement for the production grading engine.
create function lexorune_private.grade_island_receipt() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.user_id is distinct from auth.uid() or not exists(select 1 from public.island_study_runs r where r.id=new.run_id and r.user_id=new.user_id) or new.step_id<>'island.greet.recall.morning' then raise exception 'invalid receipt' using errcode='42501';end if;
 new.result:=case when new.answer in ('Buenos días','Buenos dias') then 'correct' else 'incorrect' end;
 new.feedback_note:=case when new.answer='Buenos dias' then 'spelling' else null end;
 new.answer:=null;return new;
end $$;
create trigger grade_receipt before insert on public.island_study_receipts for each row execute function lexorune_private.grade_island_receipt();
