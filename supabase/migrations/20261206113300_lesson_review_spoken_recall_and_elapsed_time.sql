alter table public.lesson_review_attempts
 drop constraint lesson_review_attempts_modality_check,
 add constraint lesson_review_attempts_modality_check check(modality in ('writing','recognition','listening','speaking')),
 add column elapsed_ms integer check(elapsed_ms between 1000 and 120000);
grant insert(elapsed_ms) on public.lesson_review_attempts to authenticated;
comment on column public.lesson_review_attempts.elapsed_ms is 'Optional learner-side elapsed time; used only for review duration estimates, not assessment.';
comment on table public.lesson_review_attempts is 'Append-only learner review evidence. Speaking is browser recognised lexical recall or learner declared inability, never pronunciation or authoritative mastery.';
