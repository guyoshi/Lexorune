-- Staging only. Apply to a disposable database first. No production migration or enablement.
-- Separate purpose/consent from personal memory. Initial collection gate is OFF.
begin;
create schema lexorune_quality_private;
revoke all on schema lexorune_quality_private from public,anon,authenticated;
grant usage on schema lexorune_quality_private to authenticated,service_role;

create table lexorune_quality_private.config(singleton boolean primary key default true check(singleton),enabled boolean not null default false);
insert into lexorune_quality_private.config(singleton,enabled) values(true,false);
create table lexorune_quality_private.consent(
 user_id uuid primary key references public.profiles(user_id) on delete cascade,
 consented_at timestamptz not null default now(),policy_version text not null check(policy_version='quality-v1')
);
create table lexorune_quality_private.samples(
 receipt_id uuid primary key references public.island_study_receipts(id) on delete cascade deferrable initially deferred,
 user_id uuid not null references lexorune_quality_private.consent(user_id) on delete cascade,
 phase text not null,variant text not null check(variant in ('en-GB','en-US','es-ES','es-MX')),
 mode text not null check(mode in ('practice','transfer','retention')),
 step text not null,revision text not null,
 answer text not null check(length(answer) between 1 and 80),
 result text not null default 'pending' check(result in ('pending','correct','incorrect','note')),
 decision text not null default 'pending' check(decision in ('pending','valid','spelling','wrong')),
 created_at timestamptz not null default now()
);
create index quality_samples_expiry on lexorune_quality_private.samples(created_at);
create index quality_samples_account_day on lexorune_quality_private.samples(user_id,created_at);
alter table lexorune_quality_private.config enable row level security;
alter table lexorune_quality_private.consent enable row level security;
alter table lexorune_quality_private.samples enable row level security;
revoke all on all tables in schema lexorune_quality_private from public,anon,authenticated;
grant select on lexorune_quality_private.config to service_role;
grant select,update(decision),delete on lexorune_quality_private.samples to service_role;

-- The only learner-facing API: read own status, explicit opt-in, or revoke and erase.
-- The exposed wrapper is invoker; privileged implementation is in a non-exposed schema.
create function lexorune_quality_private.consent_v1(p_enabled boolean default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); eligible boolean; available boolean; accepted boolean;
begin
 if u is null then raise exception 'not authorized' using errcode='42501';end if;
 select exists(select 1 from public.profiles where user_id=u and birth_date is not null and birth_date<=current_date-interval '18 years') into eligible;
 select enabled into available from lexorune_quality_private.config where singleton for share;
 if p_enabled is false then
  delete from lexorune_quality_private.consent where user_id=u;
 elsif p_enabled is true then
  if not eligible or not coalesce(available,false) then raise exception 'pilot unavailable' using errcode='42501';end if;
  insert into lexorune_quality_private.consent(user_id,policy_version) values(u,'quality-v1') on conflict(user_id) do nothing;
 end if;
 select exists(select 1 from lexorune_quality_private.consent where user_id=u) into accepted;
 return jsonb_build_object('eligible',eligible,'available',coalesce(available,false),'consented',accepted);
end $$;
revoke all on function lexorune_quality_private.consent_v1(boolean) from public,anon,authenticated;
grant execute on function lexorune_quality_private.consent_v1(boolean) to authenticated;
create function public.lexorune_quality_consent_v1(p_enabled boolean default null) returns jsonb
language sql security invoker set search_path='' as $$select lexorune_quality_private.consent_v1(p_enabled)$$;
revoke all on function public.lexorune_quality_consent_v1(boolean) from public,anon,authenticated;
grant execute on function public.lexorune_quality_consent_v1(boolean) to authenticated;

-- First pilot: closed greeting/parting expressions only. Never retain arbitrary text,
-- names, numbers, links, identifiers, voice, chat, or personalised activities.
-- This conservative allowlist intentionally misses novel words; expand only after editorial/privacy review.
create function lexorune_quality_private.safe_greeting(p_answer text) returns text
language plpgsql immutable set search_path='' as $$
declare a text;w text;
allowed text[]:=array['hola','holá','holla','hello','helo','hi','hey','good','god','morning','morining','mornin','afternoon','evening','night','goodbye','bye','by','see','you','later','soon','take','care','have','a','nice','day','buen','buenos','bueno','buena','buenas','día','dia','días','dias','tarde','tardes','noche','noches','adiós','adios','chao','chau','hasta','luego','pronto','mañana','manana','que','tengas','tenga','un','una','nos','vemos','saludos','adeus','olá','ola','tchau','bom','boa','noite'];
begin
 if p_answer is null or length(p_answer)>80 or p_answer !~ '^[[:alpha:] .,!¡?¿]+$' then return null;end if;
 a:=btrim(regexp_replace(regexp_replace(lower(normalize(p_answer,NFC)),'[.!?¡¿,]','','g'),'[[:space:]]+',' ','g'));
 if a='' or cardinality(string_to_array(a,' '))>8 then return null;end if;
 foreach w in array string_to_array(a,' ') loop
  if not(w=any(allowed)) then return null;end if;
 end loop;
 return a;
end $$;
revoke all on function lexorune_quality_private.safe_greeting(text) from public,anon,authenticated;

-- BEFORE grading: capture only an eligible, short allowlisted sample inside the same
-- transaction. The canonical grader still validates and nulls NEW.answer. Failed
-- inserts roll back this sample. AFTER grading: retain only the authoritative outcome.
create function lexorune_quality_private.capture_before() returns trigger
language plpgsql security definer set search_path='' as $$
declare r record; a text; u uuid:=auth.uid(); available boolean;
begin
 if u is null or new.user_id is distinct from u then return new;end if;
 select enabled into available from lexorune_quality_private.config where singleton for share;
 if not coalesce(available,false) then return new;end if;
 perform 1 from lexorune_quality_private.consent where user_id=u and policy_version='quality-v1' for update;
 if not found then return new;end if;
 if not exists(select 1 from public.profiles where user_id=u and birth_date is not null and birth_date<=current_date-interval '18 years') then return new;end if;
 select phase_id,target_locale,mode,route_version,activity_policy into r from public.island_study_runs where id=new.run_id and user_id=u;
 if not found or r.phase_id<>'island.greet' or r.target_locale not in ('en-GB','en-US','es-ES','es-MX') then return new;end if;
 if new.step_id !~ '^island\.greet\.(recall|transfer|retention)\.(hello|morning|bye)$' then return new;end if;
 a:=lexorune_quality_private.safe_greeting(new.answer);
 if a is null then return new;end if;
 -- Bounded per-account volume; consent row already locked exclusively.
 -- Serialises the daily quota with revocation; no tracking in the dashboard.
 if (select count(*) from lexorune_quality_private.samples where user_id=u and created_at>=now()-interval '1 day')>=30 then return new;end if;
 insert into lexorune_quality_private.samples(receipt_id,user_id,phase,variant,mode,step,revision,answer)
 values(new.id,u,r.phase_id,r.target_locale,r.mode,new.step_id,'legacy:'||r.route_version||':'||r.activity_policy,a) on conflict(receipt_id) do nothing;
 return new;
exception when others then return new;
end $$;
create function lexorune_quality_private.capture_after() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.result='incorrect' or new.feedback_note='spelling' or (new.result='correct' and random()<0.05) then
  update lexorune_quality_private.samples set result=case when new.feedback_note='spelling' then 'note' else new.result end where receipt_id=new.id and result='pending';
 else
  delete from lexorune_quality_private.samples where receipt_id=new.id and result='pending';
 end if;
 return new;
exception when others then return new;
end $$;
revoke all on function lexorune_quality_private.capture_before(),lexorune_quality_private.capture_after() from public,anon,authenticated;
create trigger "00_quality_capture_before" before insert on public.island_study_receipts for each row execute function lexorune_quality_private.capture_before();
create trigger "zz_quality_capture_after" after insert on public.island_study_receipts for each row execute function lexorune_quality_private.capture_after();
-- Reject installation if the canonical grader precedes capture. Trigger order is name order in PostgreSQL.
do $$begin
 if not exists(select 1 from pg_trigger where tgrelid='public.island_study_receipts'::regclass and not tgisinternal and tgname>'00_quality_capture_before' and tgfoid='lexorune_private.grade_island_receipt()'::regprocedure and (tgtype & 2)=2 and (tgtype & 4)=4) then
  raise exception 'verify receipt grading order before enabling quality pilot';
 end if;
end$$;

create function lexorune_quality_private.group_key(p_phase text,p_variant text,p_mode text,p_step text,p_revision text,p_answer text,p_result text) returns text
language sql immutable set search_path='' as $$select md5(jsonb_build_array(p_phase,p_variant,p_mode,p_step,p_revision,p_answer,p_result)::text)$$;
revoke all on function lexorune_quality_private.group_key(text,text,text,text,text,text,text) from public,anon,authenticated;
grant execute on function lexorune_quality_private.group_key(text,text,text,text,text,text,text) to service_role;

-- Metrics use existing receipts, not newly collected text. Counts represent only
-- qualifying groups in the last 30 days. Inactivity is a proxy, not proven abandonment.
create function public.studio_quality_snapshot(p_admin uuid) returns jsonb
language sql stable security invoker set search_path='' as $$
 with run_counts as (
  select r.id,r.user_id,r.phase_id,r.target_locale,r.mode,r.completed_at,r.created_at,
   count(q.id) filter(where q.result in ('correct','incorrect')) as attempts,
   count(q.id) filter(where q.result='correct') as correct,
   count(q.id) filter(where q.feedback_note='spelling') as notes,
   count(q.id) filter(where q.result='incorrect') as incorrect,
   count(q.id) filter(where q.result in ('correct','incorrect'))-count(distinct q.step_id) filter(where q.result in ('correct','incorrect')) as repeated,
   coalesce(max(q.created_at),r.created_at) as last_activity
  from public.island_study_runs r left join public.island_study_receipts q on q.run_id=r.id
  where r.user_id<>p_admin and r.created_at>=now()-interval '30 days'
  group by r.id,r.user_id,r.phase_id,r.target_locale,r.mode,r.completed_at,r.created_at
 ), grouped as (
  select phase_id phase,target_locale variant,mode,count(distinct user_id) people,sum(attempts) attempts,
   sum(correct) correct,sum(notes) notes,sum(incorrect) incorrect,sum(repeated) repeated,count(*) runs,
   count(*) filter(where completed_at is null and last_activity<now()-interval '24 hours') inactive
  from run_counts group by phase_id,target_locale,mode
 ), samples_grouped as (
  select lexorune_quality_private.group_key(s.phase,s.variant,s.mode,s.step,s.revision,s.answer,s.result) key,
    s.phase,s.variant,s.mode,s.step,s.revision,s.answer,s.result,count(*) occurrences,
    case when count(distinct s.decision)=1 then min(s.decision) else 'pending' end decision
  from lexorune_quality_private.samples s
  where s.user_id<>p_admin and s.created_at>=now()-interval '90 days' and s.result<>'pending'
  group by s.phase,s.variant,s.mode,s.step,s.revision,s.answer,s.result
  having count(distinct s.user_id)>=5
  order by count(*) desc, s.phase,s.variant,s.step,s.answer,s.mode,s.revision,s.result
  limit 150
 )
 select jsonb_build_object('days',30,'enabled',(select enabled from lexorune_quality_private.config where singleton),
 'suppressed',exists(select 1 from grouped where people<5),
 'rows',coalesce((select jsonb_agg(to_jsonb(g)-'people' order by phase,variant,mode) from grouped g where people>=5),'[]'::jsonb),
 'samples',coalesce((select jsonb_agg(to_jsonb(s) order by occurrences desc,key) from samples_grouped s),'[]'::jsonb));
$$;
revoke all on function public.studio_quality_snapshot(uuid) from public,anon,authenticated;
grant execute on function public.studio_quality_snapshot(uuid) to service_role;

-- Editorial classification only. Never changes answer keys, previous grades, or progression.
create function public.studio_quality_classify(p_admin uuid,p_key text,p_decision text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 if p_key !~ '^[a-f0-9]{32}$' or p_decision not in ('pending','valid','spelling','wrong') then return false;end if;
 if (select count(distinct s.user_id) from lexorune_quality_private.samples s where s.user_id<>p_admin and s.created_at>=now()-interval '90 days' and s.result<>'pending' and lexorune_quality_private.group_key(s.phase,s.variant,s.mode,s.step,s.revision,s.answer,s.result)=p_key)<5 then return false;end if;
 update lexorune_quality_private.samples s set decision=p_decision where s.user_id<>p_admin and s.created_at>=now()-interval '90 days' and s.result<>'pending' and lexorune_quality_private.group_key(s.phase,s.variant,s.mode,s.step,s.revision,s.answer,s.result)=p_key;
 return found;
end $$;
revoke all on function public.studio_quality_classify(uuid,text,text) from public,anon,authenticated;
grant execute on function public.studio_quality_classify(uuid,text,text) to service_role;

create function lexorune_quality_private.purge_expired() returns bigint
language plpgsql security invoker set search_path='' as $$
declare n bigint;begin
 delete from lexorune_quality_private.samples where created_at<now()-interval '90 days' or (result='pending' and created_at<now()-interval '1 day');
 get diagnostics n=row_count;return n;
end$$;
revoke all on function lexorune_quality_private.purge_expired() from public,anon,authenticated;
grant execute on function lexorune_quality_private.purge_expired() to service_role;
-- Do not flip config.enabled until a verified daily purge, consent/withdrawal,
-- API isolation, reset cascade, and age eligibility tests pass.
commit;
