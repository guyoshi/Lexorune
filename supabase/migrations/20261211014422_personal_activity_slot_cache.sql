begin;
create schema if not exists lexorune_personalisation_private;
revoke all on schema lexorune_personalisation_private from public,anon,authenticated;
grant usage on schema lexorune_personalisation_private to service_role;
create table public.learner_personal_slots(
 user_id uuid not null references public.learner_personal_memory(user_id) on delete cascade,
 fact text not null check(char_length(fact) between 8 and 120),
 fact_revision integer not null check(fact_revision>0),
 slot_id text not null check(slot_id='interest.activity.v1'),
 locale text not null check(locale in ('pt-BR','en-GB','en-US','es-ES','es-MX')),
 fragment text not null check(char_length(fragment) between 2 and 100 and fragment !~ '[[:cntrl:]<>@0-9;?!]'),
 created_at timestamptz not null default now(),primary key(user_id,fact,slot_id,locale)
);
alter table public.learner_personal_slots enable row level security;
revoke all on public.learner_personal_slots from public,anon,authenticated;
grant select on public.learner_personal_slots to authenticated;
create policy personal_slot_read on public.learner_personal_slots for select to authenticated using ((select auth.uid())=user_id and exists(select 1 from public.learner_personal_memory m where m.user_id=learner_personal_slots.user_id and m.personalisation_consent and m.revision=learner_personal_slots.fact_revision and learner_personal_slots.fact=any(string_to_array(coalesce(m.personal_memory->>'interests',''),'; '))));
-- Keep translations of unchanged confirmed facts; delete on edit, revocation or erasure.
create function lexorune_personalisation_private.invalidate_slots() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from public.learner_personal_slots s where s.user_id=new.user_id and (not new.personalisation_consent or not(s.fact=any(string_to_array(coalesce(new.personal_memory->>'interests',''),'; '))));
 update public.learner_personal_slots s set fact_revision=new.revision where s.user_id=new.user_id and new.personalisation_consent;
 return new;
end $$;
revoke all on function lexorune_personalisation_private.invalidate_slots() from public,anon,authenticated;
create trigger lexorune_invalidate_personal_slots after update on public.learner_personal_memory for each row execute function lexorune_personalisation_private.invalidate_slots();
-- Only an authenticated server assessor/AI handler may publish validated fragments.
-- Lock current memory so a concurrent revocation cannot resurrect a cached fact.
create function lexorune_personalisation_private.cache_activity(p_user uuid,p_revision integer,p_fact text,p_fragments jsonb)
returns boolean language plpgsql security definer set search_path='' as $$
declare m public.learner_personal_memory%rowtype;
begin
 select * into m from public.learner_personal_memory where user_id=p_user for share;
 if not found or not m.personalisation_consent or m.revision<>p_revision or not(p_fact=any(string_to_array(coalesce(m.personal_memory->>'interests',''),'; '))) then return false;end if;
 if jsonb_typeof(p_fragments) is distinct from 'object' or (select count(*) from jsonb_object_keys(p_fragments))<>5 or exists(select 1 from jsonb_each(p_fragments) f where f.key not in ('pt-BR','en-GB','en-US','es-ES','es-MX') or jsonb_typeof(f.value)<>'string' or char_length(f.value#>>'{}') not between 2 and 100 or (f.value#>>'{}') ~ '[[:cntrl:]<>@0-9;?!]' or lower(f.value#>>'{}') ~ '(https:|www\.)') then return false;end if;
 insert into public.learner_personal_slots(user_id,fact,fact_revision,slot_id,locale,fragment)
 select p_user,p_fact,p_revision,'interest.activity.v1',f.key,f.value#>>'{}' from jsonb_each(p_fragments) f
 on conflict(user_id,fact,slot_id,locale) do update set fact_revision=excluded.fact_revision,fragment=excluded.fragment;
 return true;
end $$;
revoke all on function lexorune_personalisation_private.cache_activity(uuid,integer,text,jsonb) from public,anon,authenticated;
grant execute on function lexorune_personalisation_private.cache_activity(uuid,integer,text,jsonb) to service_role;
create function public.lexorune_cache_personal_activity(p_user uuid,p_revision integer,p_fact text,p_fragments jsonb)
returns boolean language sql security invoker set search_path='' as $$select lexorune_personalisation_private.cache_activity(p_user,p_revision,p_fact,p_fragments)$$;
revoke all on function public.lexorune_cache_personal_activity(uuid,integer,text,jsonb) from public,anon,authenticated;
grant execute on function public.lexorune_cache_personal_activity(uuid,integer,text,jsonb) to service_role;
commit;