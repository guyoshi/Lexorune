alter table public.lesson_review_attempts add column daily_review_day date;
alter table public.lesson_review_attempts add column timing_policy text check(timing_policy is null or timing_policy='active-v2');
alter table public.lesson_review_attempts add constraint daily_review_day_bounds check(daily_review_day is null or daily_review_day between (created_at at time zone 'UTC')::date-1 and (created_at at time zone 'UTC')::date+1);
create unique index lesson_daily_review_once on public.lesson_review_attempts(adventure_id,target_locale,route_version,item_id,modality,daily_review_day) where daily_review_day is not null;
grant insert(daily_review_day,timing_policy),select(daily_review_day,timing_policy) on public.lesson_review_attempts to authenticated;
