-- Separate learner practice history for revised Island lessons.
-- No connection to official phase approvals, Guardian receipts, or rescue grants.
create table public.island_revised_learning (
 adventure_id uuid not null references public.adventures(id) on delete cascade,
 user_id uuid not null references public.profiles(user_id) on delete cascade,
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 lesson_id text not null check(lesson_id ~ '^island\.(greet|courtesy\.[12]|name\.[12]|repair\.[123]|state\.[12]|identify\.[12]|have\.[123]|need\.[123]|location\.[123]|help\.[123])$'),
 contract text not null default 'island-revised-learning-v1' check(contract='island-revised-learning-v1'),
 version integer not null default 0 check(version>=0),
 state jsonb not null default '{"runs":[],"receipts":[],"revision_evidence":null}'::jsonb check(jsonb_typeof(state)='object' and octet_length(state::text)<=524288),
 updated_at timestamptz not null default now(),
 primary key(adventure_id,target_locale,lesson_id,contract)
);
alter table public.island_revised_learning enable row level security;
revoke all on public.island_revised_learning from public,anon,authenticated,service_role;
grant select,insert,update on public.island_revised_learning to service_role;
comment on table public.island_revised_learning is 'Server-scored revised lesson practice and progress, isolated from official access gates; no raw answers or audio.';

