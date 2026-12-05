-- Fixed, public-course audio only. No learner-specific data in this bucket.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('lexorune-course-audio','lexorune-course-audio',false,5242880,array['audio/mpeg'])
on conflict(id) do nothing;
create policy "authenticated course audio read" on storage.objects for select to authenticated using (bucket_id='lexorune-course-audio' and name ~ '^v1/(en-GB|en-US|es-ES|es-MX)/[0-9a-f]{64}\.mp3$');
create table public.audio_generation_ledger(
 asset_key text primary key check(asset_key ~ '^v1/(en-GB|en-US|es-ES|es-MX)/[0-9a-f]{64}\.mp3$'),
 locale text not null check(locale in ('en-GB','en-US','es-ES','es-MX')),
 bytes integer not null check(bytes between 1 and 2000),
 model text not null,voice_id text not null,
 state text not null default 'reserved' check(state in ('reserved','ready','failed')),
 created_at timestamptz not null default clock_timestamp()
);
alter table public.audio_generation_ledger enable row level security;
revoke all on public.audio_generation_ledger from public,anon,authenticated;
grant select,insert,update on public.audio_generation_ledger to service_role;
-- Service-only, conservative cumulative byte budget; failed/ambiguous requests remain reserved.
create function public.reserve_course_audio(p_key text,p_locale text,p_bytes integer,p_model text,p_voice text,p_budget integer)
returns text language plpgsql security invoker set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(48023219);
 if exists(select 1 from public.audio_generation_ledger where asset_key=p_key) then return 'existing';end if;
 if p_budget<1 or p_budget>10000000 or p_bytes<1 or p_bytes>2000 or (select coalesce(sum(bytes),0) from public.audio_generation_ledger)+p_bytes>p_budget then return 'budget';end if;
 insert into public.audio_generation_ledger(asset_key,locale,bytes,model,voice_id) values(p_key,p_locale,p_bytes,p_model,p_voice);
 return 'reserved';
end $$;
revoke all on function public.reserve_course_audio(text,text,integer,text,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_course_audio(text,text,integer,text,text,integer) to service_role;
