-- Opt-in, bounded adult speech beta. No approval or rescue authority.
create table public.guardian_beta_budget (
 singleton boolean primary key default true check(singleton),
 day_utc date not null default (now() at time zone 'UTC')::date,
 daily_count integer not null default 0 check(daily_count between 0 and 100),
 lifetime_count integer not null default 0 check(lifetime_count between 0 and 500)
);
insert into public.guardian_beta_budget(singleton) values(true);
create table public.guardian_beta_attempts (
 request_id uuid primary key,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 form smallint not null check(form between 0 and 3),
 ordinal smallint not null check(ordinal in (0,2,3,7,9)),
 audio_ms integer not null check(audio_ms between 350 and 15000),
 created_at timestamptz not null default now(),
 status text not null default 'reserved' check(status in ('reserved','correct','incorrect','uncertain','unavailable')),
 reason text check(reason in ('checked','audio_uncertain','meaning_uncertain','provider_unavailable')),
 elapsed_ms integer check(elapsed_ms between 0 and 120000)
);
create index guardian_beta_attempts_user_recent on public.guardian_beta_attempts(user_id,created_at desc);
alter table public.guardian_beta_budget enable row level security;
alter table public.guardian_beta_attempts enable row level security;
revoke all on public.guardian_beta_budget,public.guardian_beta_attempts from public,anon,authenticated,service_role;
grant select,update on public.guardian_beta_budget to service_role;
grant select,insert,update on public.guardian_beta_attempts to service_role;
create function public.lexorune_guardian_beta_reserve(p_user uuid,p_request uuid,p_locale text,p_form integer,p_ordinal integer,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $$
declare today date:=(now() at time zone 'UTC')::date; b public.guardian_beta_budget%rowtype;
begin
 if p_user is null or p_request is null or p_locale is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_form is null or p_form not between 0 and 3 or p_ordinal is null or p_ordinal not in (0,2,3,7,9) or p_audio_ms is null or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 select * into b from public.guardian_beta_budget where singleton for update;
 if not found then return 'unavailable';end if;
 if exists(select 1 from public.guardian_beta_attempts where request_id=p_request) then return 'duplicate';end if;
 if b.lifetime_count>=500 or (b.day_utc=today and b.daily_count>=100) then return 'global_limit';end if;
 if (select count(*) from public.guardian_beta_attempts where user_id=p_user and created_at>=today::timestamp at time zone 'UTC')>=30 then return 'daily_limit';end if;
 if exists(select 1 from public.guardian_beta_attempts where user_id=p_user and (created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds'))) then return 'busy';end if;
 insert into public.guardian_beta_attempts(request_id,user_id,target_locale,form,ordinal,audio_ms) values(p_request,p_user,p_locale,p_form,p_ordinal,p_audio_ms);
 update public.guardian_beta_budget set day_utc=today,daily_count=case when b.day_utc=today then b.daily_count+1 else 1 end,lifetime_count=b.lifetime_count+1 where singleton;
 return 'reserved';
end $$;
revoke all on function public.lexorune_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.lexorune_guardian_beta_reserve(uuid,uuid,text,integer,integer,integer) to service_role;
comment on table public.guardian_beta_attempts is 'Experimental speech quality metadata only. No raw audio, transcript, name or official learner evidence.';

