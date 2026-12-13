create table public.lesson_oral_pilot_attempts(
 request_id uuid primary key,
 user_id uuid not null references auth.users(id) on delete cascade,
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 mode text not null check(mode in ('transfer','retention')),
 step_id text not null check(length(step_id) between 1 and 200),
 content_revision text not null check(content_revision='greet-reference-preview-3'),
 audio_ms integer not null check(audio_ms between 350 and 15000),
 created_at timestamptz not null default now(),
 status text not null default 'reserved' check(status in ('reserved','correct','inconclusive','unavailable')),
 rule_verdict text check(rule_verdict in ('correct','incorrect','inconclusive','unassessed')),
 reason text check(reason in ('checked','audio_or_language_uncertain','negative_needs_corroboration','meaning_uncertain','provider_unavailable')),
 elapsed_ms integer check(elapsed_ms between 0 and 120000)
);
alter table public.lesson_oral_pilot_attempts enable row level security;
revoke all on public.lesson_oral_pilot_attempts from public,anon,authenticated;
grant select,insert,update on public.lesson_oral_pilot_attempts to service_role;
create function public.reserve_lesson_oral_pilot(p_user uuid,p_request uuid,p_locale text,p_mode text,p_step text,p_revision text,p_audio_ms integer)
returns text language plpgsql security invoker set search_path='' as $$
begin
 if p_user is null or p_request is null or p_locale not in ('en-GB','en-US','es-ES','es-MX') or p_mode not in ('transfer','retention') or p_revision is distinct from 'greet-reference-preview-3' or p_step is null or length(p_step) not between 1 and 200 or p_audio_ms not between 350 and 15000 then return 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(8620261214);
 if exists(select 1 from public.lesson_oral_pilot_attempts where request_id=p_request) then return 'duplicate';end if;
 if (select count(*) from public.lesson_oral_pilot_attempts)>=100 or (select count(*) from public.lesson_oral_pilot_attempts where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')>=12 then return 'limit';end if;
 if exists(select 1 from public.lesson_oral_pilot_attempts where created_at>now()-interval '2 seconds' or (status='reserved' and created_at>now()-interval '45 seconds')) then return 'busy';end if;
 insert into public.lesson_oral_pilot_attempts(request_id,user_id,target_locale,mode,step_id,content_revision,audio_ms) values(p_request,p_user,p_locale,p_mode,p_step,p_revision,p_audio_ms);
 return 'reserved';
end $$;
revoke all on function public.reserve_lesson_oral_pilot(uuid,uuid,text,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_lesson_oral_pilot(uuid,uuid,text,text,text,text,integer) to service_role;
comment on table public.lesson_oral_pilot_attempts is 'Creator-only lesson calibration metadata; no raw audio, transcript or official receipt.';
