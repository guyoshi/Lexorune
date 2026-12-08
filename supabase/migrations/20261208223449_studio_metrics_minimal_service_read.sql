-- Allow only the fields required by the server-only aggregate function.
grant select (user_id, created_at, completed_at) on public.island_study_runs to service_role;
grant select (user_id, created_at) on public.lesson_review_attempts to service_role;
grant select (user_id, onboarding_complete) on public.profiles to service_role;
