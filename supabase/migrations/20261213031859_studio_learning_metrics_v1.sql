-- Aggregate only. No raw answers, identifiers or audio returned. Creator excluded from unclassified accounts.
create function public.studio_learning_metrics_v1(p_admin uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
with base as (
 select user_id, target_locale, lesson_id, state
 from public.island_revised_learning
 where user_id<>p_admin and contract='island-revised-learning-v1'
 and target_locale in ('en-GB','en-US','es-ES','es-MX')
), runs as (
 select b.user_id,b.target_locale,b.lesson_id,r
 from base b cross join lateral jsonb_array_elements(b.state->'runs') r
 where r->>'mode' in ('practice','transfer','retention') and r->>'target_locale'=b.target_locale
 and r->>'completed_at' is not null and (r->>'completed_at')::timestamptz between now()-interval '30 days' and now()
), run_groups as (
 select target_locale, r->>'mode' as mode,count(*) as completed,count(*) filter(where r->>'passed'='true') as practice_passed
 from runs group by target_locale,r->>'mode' having count(distinct user_id)>=5
), observations as (
 select b.user_id,b.target_locale,r->>'mode' as mode, a->>'expected' as expected,
 a->>'verdict' as verdict,a->>'observed' as observed,a->>'source' as source,
 a->>'independent' as independent,a->>'orthography' as orthography
 from base b cross join lateral jsonb_array_elements(b.state->'receipts') e
 join lateral (select r from jsonb_array_elements(b.state->'runs') r where r->>'id'=e->>'run_id' and r->>'target_locale'=b.target_locale limit 1) rr on true
 cross join lateral (select e->'assessment' as a) aa
 where (e->>'created_at')::timestamptz between now()-interval '30 days' and now()
 and a->>'revision'='assessment-evidence-v1' and a->>'authority'='practice'
 and a->>'expected' in ('reading','listening','writing','speaking','interaction')
), observation_groups as (
 select target_locale,mode,expected,count(*) as attempted,
 count(*) filter(where verdict='correct' and observed=expected and independent='true' and orthography<>'note' and source in ('authored-text','authored-option','provider-asr')) as independent_correct,
 count(*) filter(where verdict='incorrect' and observed=expected and independent='true' and source in ('authored-text','authored-option','provider-asr')) as independent_incorrect,
 count(*) filter(where verdict='inconclusive') as inconclusive
 from observations group by target_locale,mode,expected having count(distinct user_id)>=5
), time_groups as (
 select target_locale,modality,count(*) as samples,round((percentile_cont(0.5) within group(order by elapsed_ms)/1000)::numeric,1) as median_seconds
 from public.lesson_review_attempts
 where user_id<>p_admin and created_at between now()-interval '30 days' and now() and timing_policy='active-v2'
 and elapsed_ms between 1000 and 120000
 and target_locale in ('en-GB','en-US','es-ES','es-MX') and modality in ('writing','recognition','listening','speaking')
 group by target_locale,modality having count(distinct user_id)>=5
), delayed as (
 select b.user_id,b.target_locale, (b.state->'revision_evidence'->>'transfer_at')::timestamptz as transfer_at,
 (b.state->'revision_evidence'->>'retained_at')::timestamptz as retained_at
 from base b where b.state->'revision_evidence'->>'transfer_at' is not null
), delayed_groups as (
 select target_locale, count(*) as eligible,
 count(*) filter(where retained_at>=transfer_at+interval '24 hours' and retained_at<=transfer_at+interval '7 days') as completed_by_7d
 from delayed where transfer_at between now()-interval '60 days' and now()-interval '7 days'
 group by target_locale having count(distinct user_id)>=5
), delayed30 as (
 select target_locale,count(*) as eligible,
 count(*) filter(where retained_at>=transfer_at+interval '24 hours' and retained_at<=transfer_at+interval '30 days') as completed_by_30d
 from delayed where transfer_at between now()-interval '90 days' and now()-interval '30 days'
 group by target_locale having count(distinct user_id)>=5
)
select jsonb_build_object('schema','studio-learning-metrics-v1','cohort','non-creator-unclassified','days',30,'minimumAccounts',5,
 'runs',coalesce((select jsonb_agg(to_jsonb(g) order by target_locale,mode) from run_groups g),'[]'::jsonb),
 'observations',coalesce((select jsonb_agg(to_jsonb(g) order by target_locale,mode,expected) from observation_groups g),'[]'::jsonb),
 'timing',coalesce((select jsonb_agg(to_jsonb(g) order by target_locale,modality) from time_groups g),'[]'::jsonb),
 'review7',coalesce((select jsonb_agg(to_jsonb(g) order by target_locale) from delayed_groups g),'[]'::jsonb),
 'review30',coalesce((select jsonb_agg(to_jsonb(g) order by target_locale) from delayed30 g),'[]'::jsonb),
 'pilot', (select jsonb_build_object('today',count(*) filter(where created_at>=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC'),'total',count(*),'audioMs',coalesce(sum(audio_ms),0),'correct',count(*) filter(where status='correct'),'inconclusive',count(*) filter(where status='inconclusive'),'unavailable',count(*) filter(where status='unavailable'),'reserved',count(*) filter(where status='reserved')) from public.lesson_oral_pilot_attempts where user_id=p_admin)
 );
$$;
revoke all on function public.studio_learning_metrics_v1(uuid) from public,anon,authenticated;
grant execute on function public.studio_learning_metrics_v1(uuid) to service_role;
comment on function public.studio_learning_metrics_v1(uuid) is 'Studio-only aggregate; unclassified non-creator cohort, min five accounts per group, no mastery claim. Review completion by day 7/30 is not memory tested at day 7/30.';
