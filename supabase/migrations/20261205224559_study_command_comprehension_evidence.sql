-- Evidence for comprehension of six short study instructions only.
create table public.study_command_attempts(
 id uuid primary key default gen_random_uuid(),adventure_id uuid not null,user_id uuid not null default auth.uid(),
 target_locale text not null,command_id text not null check(command_id in ('look','listen','repeat','choose','read','write')),
 form integer not null check(form in (1,2)),choice text check(choice is null),correct boolean not null,
 created_at timestamptz not null default now(),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
create index study_command_attempts_owner on public.study_command_attempts(adventure_id,target_locale,command_id,form,created_at desc);
alter table public.study_command_attempts enable row level security;
revoke all on public.study_command_attempts from public,anon,authenticated;
grant select on public.study_command_attempts to authenticated;
grant insert(adventure_id,command_id,form,choice) on public.study_command_attempts to authenticated;
create policy "owner command evidence" on public.study_command_attempts for select to authenticated using ((select auth.uid())=user_id);
create policy "owner command practice" on public.study_command_attempts for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.grade_study_command() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into new.target_locale from public.adventures where id=new.adventure_id and user_id=auth.uid();
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 if new.choice is null or new.choice not in ('look','listen','repeat','choose','read','write') then raise exception 'invalid choice' using errcode='22023';end if;
 new.correct:=new.choice=new.command_id;new.choice:=null;
 return new;
end $$;
revoke all on function lexorune_private.grade_study_command() from public,anon,authenticated;
create trigger grade_study_command before insert on public.study_command_attempts for each row execute function lexorune_private.grade_study_command();
-- Latest attempt for each wording; ordinary owner RLS remains active.
create function public.lexorune_command_evidence(p_adventure_id uuid)
returns table(command_id text,form integer,correct boolean)
language sql stable security invoker set search_path='' as $$
 select distinct on (s.command_id,s.form) s.command_id,s.form,s.correct
 from public.study_command_attempts s join public.adventures a on a.id=s.adventure_id and a.user_id=s.user_id and a.target_locale=s.target_locale
 where a.id=p_adventure_id and a.user_id=(select auth.uid()) order by s.command_id,s.form,s.created_at desc,s.id desc;
$$;
revoke all on function public.lexorune_command_evidence(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_command_evidence(uuid) to authenticated;
