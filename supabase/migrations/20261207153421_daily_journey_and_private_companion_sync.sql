-- Coordination only. These rows never authorise curriculum access or mastery.
create table public.daily_journey_sync(
 adventure_id uuid not null, user_id uuid not null default auth.uid(), target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 route_version text not null check(route_version='0.1.0'), study_day date not null,
 slots bigint[] not null default '{}' check(cardinality(slots)<=17280),
 review text not null default 'pending' check(review in ('pending','skipped','done')),
 quick_done boolean not null default false, celebrated boolean not null default false, welcome_seen boolean not null default false,
 primary key(adventure_id,target_locale,route_version,study_day),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.daily_journey_sync enable row level security;
revoke all on public.daily_journey_sync from public,anon,authenticated;
grant select,insert,update on public.daily_journey_sync to authenticated;
create policy daily_owner on public.daily_journey_sync for all to authenticated
 using (user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=daily_journey_sync.target_locale));
create or replace function public.lexorune_merge_daily(p_adventure uuid,p_locale text,p_day date,p_slots bigint[],p_review text,p_quick boolean,p_celebrated boolean,p_welcome boolean)
returns public.daily_journey_sync language plpgsql security invoker set search_path='' as $$
declare v public.daily_journey_sync; lo bigint; hi bigint;
begin
 if auth.uid() is null or p_day is null or p_day < current_date-2 or p_day > current_date+1 or p_review not in ('pending','skipped','done') or cardinality(p_slots)>17280 then raise exception 'invalid daily state' using errcode='22023';end if;
 -- local day may differ from UTC by up to 14 hours; only union real 5-second UTC buckets.
 lo:=floor(extract(epoch from (p_day::timestamp at time zone 'UTC')-interval '14 hours')/5);
 hi:=least(floor(extract(epoch from (p_day::timestamp at time zone 'UTC')+interval '38 hours')/5),floor(extract(epoch from now())/5)+2);
 insert into public.daily_journey_sync(adventure_id,target_locale,route_version,study_day,slots,review,quick_done,celebrated,welcome_seen)
 values(p_adventure,p_locale,'0.1.0',p_day,array(select distinct s from unnest(coalesce(p_slots,'{}')) s where s between lo and hi order by s limit 17280),p_review,coalesce(p_quick,false),coalesce(p_celebrated,false),coalesce(p_welcome,false))
 on conflict(adventure_id,target_locale,route_version,study_day) do update set
 slots=array(select distinct s from unnest(daily_journey_sync.slots||excluded.slots) s where s between lo and hi order by s limit 17280),
 review=case when daily_journey_sync.review='done' or excluded.review='done' then 'done' when daily_journey_sync.review='skipped' or excluded.review='skipped' then 'skipped' else 'pending' end,
 quick_done=daily_journey_sync.quick_done or excluded.quick_done,celebrated=daily_journey_sync.celebrated or excluded.celebrated,welcome_seen=daily_journey_sync.welcome_seen or excluded.welcome_seen
 returning * into v;return v;
end $$;
revoke all on function public.lexorune_merge_daily(uuid,text,date,bigint[],text,boolean,boolean,boolean) from public,anon;
grant execute on function public.lexorune_merge_daily(uuid,text,date,bigint[],text,boolean,boolean,boolean) to authenticated;
create or replace function public.lexorune_claim_daily_celebration(p_adventure uuid,p_locale text,p_day date)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.daily_journey_sync set celebrated=true where adventure_id=p_adventure and target_locale=p_locale and route_version='0.1.0' and study_day=p_day and not celebrated;
 return found;
end $$;
revoke all on function public.lexorune_claim_daily_celebration(uuid,text,date) from public,anon;
grant execute on function public.lexorune_claim_daily_celebration(uuid,text,date) to authenticated;

-- CAS protects device drafts and explicit Lexo imports against stale writes/deletion resurrection.
create table public.learner_sync_documents(
 adventure_id uuid not null, user_id uuid not null default auth.uid(), target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 kind text not null check(kind ~ '^(review:[0-9]{4}-[0-9]{2}-[0-9]{2}|lexo:(pt-BR|en-GB))$'),
 revision bigint not null default 1 check(revision>=1), payload jsonb not null check(jsonb_typeof(payload)='object' and octet_length(payload::text)<=48000),
 primary key(adventure_id,target_locale,kind),foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.learner_sync_documents enable row level security;
revoke all on public.learner_sync_documents from public,anon,authenticated;
grant select,insert,update on public.learner_sync_documents to authenticated;
create policy sync_document_owner on public.learner_sync_documents for all to authenticated
 using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()) and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=learner_sync_documents.target_locale));
create or replace function public.lexorune_write_sync_document(p_adventure uuid,p_locale text,p_kind text,p_revision bigint,p_payload jsonb)
returns bigint language plpgsql security invoker set search_path='' as $$
declare v bigint;
begin
 if p_revision=0 then
 insert into public.learner_sync_documents(adventure_id,target_locale,kind,payload) values(p_adventure,p_locale,p_kind,p_payload)
 on conflict do nothing returning revision into v;
 else
 update public.learner_sync_documents set payload=p_payload,revision=revision+1 where adventure_id=p_adventure and target_locale=p_locale and kind=p_kind and revision=p_revision returning revision into v;
 end if;
 return v;
end $$;
revoke all on function public.lexorune_write_sync_document(uuid,text,text,bigint,jsonb) from public,anon;
grant execute on function public.lexorune_write_sync_document(uuid,text,text,bigint,jsonb) to authenticated;
;
