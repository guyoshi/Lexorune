-- Opt-in is separate from required learning evidence. No legacy opt-in is inferred.
-- Abort if optional rows appeared during rollout; migrate/review separately.
do $$ begin if exists(select 1 from public.ai_exchange_preferences where interest is not null or interest_detail is not null or share_interest or personal_memory<>'{}'::jsonb) then raise exception 'review existing optional memory before consent migration';end if;end $$;
alter table public.ai_exchange_preferences add column personalisation_consent boolean not null default false,
 add column personalisation_consent_at timestamptz,
 add column specific_question_asked boolean not null default false;
alter table public.ai_exchange_preferences alter column memory_questions_enabled set default false;
update public.ai_exchange_preferences set memory_questions_enabled=false;
alter table public.ai_exchange_preferences add constraint optional_memory_requires_consent check(
 personalisation_consent or (interest is null and interest_detail is null and not share_interest and not memory_questions_enabled and personal_memory='{}'::jsonb and not specific_question_asked)
);
create function public.lexorune_memory_consent_stamp() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.personalisation_consent then
  if tg_op='INSERT' then new.personalisation_consent_at:=now();
  elsif not old.personalisation_consent then new.personalisation_consent_at:=now();
  else new.personalisation_consent_at:=old.personalisation_consent_at;end if;
 else new.personalisation_consent_at:=null;end if;
 return new;
end $$;
revoke all on function public.lexorune_memory_consent_stamp() from public,anon,authenticated;
create trigger lexorune_memory_consent_stamp before insert or update on public.ai_exchange_preferences for each row execute function public.lexorune_memory_consent_stamp();
