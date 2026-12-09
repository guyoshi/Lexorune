-- Adult-only optional memory during pilot until age/guardian policy is validated.
create or replace function public.lexorune_memory_consent_stamp() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.personalisation_consent then
  if not exists(select 1 from public.profiles p where p.user_id=new.user_id and p.birth_date is not null and p.birth_date <= (current_date-interval '18 years')::date) then raise exception 'personalisation_adult_pilot' using errcode='42501';end if;
  if tg_op='INSERT' then new.personalisation_consent_at:=now();
  elsif not old.personalisation_consent then new.personalisation_consent_at:=now();
  else new.personalisation_consent_at:=old.personalisation_consent_at;end if;
 else new.personalisation_consent_at:=null;end if;
 return new;
end $$;
revoke all on function public.lexorune_memory_consent_stamp() from public,anon,authenticated;
