create table public.studio_voice_choices (
 role text not null check (role in ('rune','man-1','man-2','man-3','woman-1','woman-2','woman-3','boy-child','girl-child','boy-teen','girl-teen','old-man','old-woman','lexo')),
 locale text not null check (locale in ('en-GB','en-US','es-ES','es-MX','pt-BR','pt-PT')),
 selected_id text check (selected_id is null or selected_id ~ '^[a-f0-9]{32}$'),
 rejected_ids text[] not null default '{}' check (cardinality(rejected_ids) <= 64 and coalesce(array_to_string(rejected_ids,','),'') ~ '^([a-f0-9]{32}(,[a-f0-9]{32})*)?$'),
 primary key (role,locale),
 check (selected_id is null or not (selected_id = any(rejected_ids)))
);
alter table public.studio_voice_choices enable row level security;
revoke all on public.studio_voice_choices from anon, authenticated;
grant select,insert,update,delete on public.studio_voice_choices to authenticated;
grant select,insert,update,delete on public.studio_voice_choices to service_role;
create policy studio_voice_choices_owner on public.studio_voice_choices for all to authenticated
using ((select auth.uid()) = '8952017f-b1a7-4bd0-91f2-c6bd83e7299c'::uuid)
with check ((select auth.uid()) = '8952017f-b1a7-4bd0-91f2-c6bd83e7299c'::uuid);
create table public.studio_course_free_approval (
 singleton boolean primary key default true check(singleton),
 digest text not null check(digest ~ '^[a-f0-9]{64}$'),
 approved_at timestamptz not null default now()
);
alter table public.studio_course_free_approval enable row level security;
revoke all on public.studio_course_free_approval from anon, authenticated;
grant select,insert,update,delete on public.studio_course_free_approval to service_role;
