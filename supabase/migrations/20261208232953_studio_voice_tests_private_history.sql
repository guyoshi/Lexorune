create table public.studio_voice_tests (
 id uuid primary key,
 admin_id uuid not null references auth.users(id) on delete cascade,
 session_id uuid not null,
 recording_id uuid not null,
 created_at timestamptz not null default now(),
 variant text not null check(variant in ('en-GB','en-US','es-ES','es-MX')),
 reference text not null check(length(reference) between 1 and 160),
 rigor numeric not null check(rigor between 0 and 1),
 threshold numeric not null check(threshold between 0 and 1),
 mode text not null check(mode in ('recording','retry','rigor','reference')),
 elapsed_ms integer not null check(elapsed_ms between 0 and 300000),
 status text not null check(status in ('ready','recording','assets','runtime','scoring','result','timeout','quiet','reference','unavailable','clipped','cancelled')),
 result jsonb check(result is null or (jsonb_typeof(result)='object' and octet_length(result::text)<=65536)),
 note text not null default '' check(length(note)<=300),
 check((status='ready')=(result is not null))
);
create index studio_voice_tests_admin_created_idx on public.studio_voice_tests(admin_id,created_at desc,id);
create index studio_voice_tests_admin_session_idx on public.studio_voice_tests(admin_id,session_id);
create index studio_voice_tests_admin_recording_idx on public.studio_voice_tests(admin_id,recording_id);
alter table public.studio_voice_tests enable row level security;
revoke all on public.studio_voice_tests from public,anon,authenticated;
grant select,insert,update,delete on public.studio_voice_tests to service_role;
