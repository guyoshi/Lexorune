create table public.studio_exercise_reviews (
 admin_id uuid not null references auth.users(id) on delete cascade,
 template_id text not null check(template_id ~ '^[a-z0-9-]{1,60}$'),
 template_version integer not null check(template_version between 1 and 1000),
 status text not null check(status in ('pending','approved','revise','rejected')),
 reviewed_variant text not null check(reviewed_variant in ('en-GB','en-US','es-ES','es-MX')),
 reviewed_interface text not null check(reviewed_interface in ('pt-BR','en-GB')),
 updated_at timestamptz not null default now(),
 primary key(admin_id,template_id,template_version)
);
alter table public.studio_exercise_reviews enable row level security;
revoke all on public.studio_exercise_reviews from public, anon, authenticated;
grant select,insert,update on public.studio_exercise_reviews to service_role;
