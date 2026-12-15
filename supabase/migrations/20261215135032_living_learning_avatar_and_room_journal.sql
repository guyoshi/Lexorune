-- Cosmetic preference and approximate activity timing only; never grant mastery or access.
alter table public.profiles
 add column avatar_face text,
 add column avatar_colour text,
 add constraint profile_avatar_pair check (
  (avatar_face is null and avatar_colour is null) or
  (avatar_face is not null and avatar_colour is not null and
   avatar_face in ('lexo','rabbit','dog','squirrel','cat','camel','goat','butterfly','otter','beaver','wolf','elephant','parrot','raven','octopus','owl') and
   avatar_colour in ('#D9D4F5','#CFE5F3','#D6EBD4','#F9DDCF','#F6D6E6','#F5E9BE','#D4E8E7','#E4E1E9'))
 );
grant update(avatar_face,avatar_colour) on public.profiles to authenticated;

create table public.learner_room_journal (
 adventure_id uuid not null,
 user_id uuid not null default auth.uid(),
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 study_day date not null,
 kind text not null check(kind in ('library','games','cinema')),
 item_id text not null check(item_id ~ '^[a-z][a-z0-9-]{1,79}:v[1-9][0-9]*$'),
 slots bigint[] not null default '{}' check(cardinality(slots)<=17280),
 primary key(adventure_id,target_locale,study_day,kind,item_id),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.learner_room_journal enable row level security;
revoke all on public.learner_room_journal from public,anon,authenticated;
grant select on public.learner_room_journal to authenticated;
grant insert(adventure_id,target_locale,study_day,kind,item_id,slots),update(slots) on public.learner_room_journal to authenticated;
create policy room_journal_owner on public.learner_room_journal for all to authenticated
 using (user_id=(select auth.uid()))
 with check(user_id=(select auth.uid()) and exists(select 1 from public.adventures a where a.id=adventure_id and a.user_id=(select auth.uid()) and a.target_locale=learner_room_journal.target_locale));

create function public.lexorune_merge_room_journal(p_adventure uuid,p_locale text,p_day date,p_kind text,p_item text,p_slots bigint[])
returns public.learner_room_journal language plpgsql security invoker set search_path='' as $$
declare v public.learner_room_journal; lo bigint; hi bigint;
begin
 if auth.uid() is null or p_day is null or p_day<current_date-365 or p_day>current_date+1
 or p_kind not in ('library','games','cinema') or p_item !~ '^[a-z][a-z0-9-]{1,79}:v[1-9][0-9]*$'
 or p_slots is null or cardinality(p_slots)>17280 then raise exception 'invalid journal state' using errcode='22023';end if;
 lo:=floor(extract(epoch from (p_day::timestamp at time zone 'UTC')-interval '14 hours')/5);
 hi:=least(floor(extract(epoch from (p_day::timestamp at time zone 'UTC')+interval '38 hours')/5),floor(extract(epoch from now())/5)+2);
 insert into public.learner_room_journal(adventure_id,target_locale,study_day,kind,item_id,slots)
 values(p_adventure,p_locale,p_day,p_kind,p_item,array(select distinct s from unnest(p_slots) s where s between lo and hi order by s limit 17280))
 on conflict(adventure_id,target_locale,study_day,kind,item_id) do update set
 slots=array(select distinct s from unnest(learner_room_journal.slots||excluded.slots) s where s between lo and hi order by s limit 17280)
 returning * into v;return v;
end $$;
revoke all on function public.lexorune_merge_room_journal(uuid,text,date,text,text,bigint[]) from public,anon;
grant execute on function public.lexorune_merge_room_journal(uuid,text,date,text,text,bigint[]) to authenticated;

