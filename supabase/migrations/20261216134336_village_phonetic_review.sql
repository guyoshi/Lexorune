-- Extend only voluntary sound practice. Preserve ownership and locale isolation.
alter table public.phonetic_practice_events drop constraint phonetic_practice_events_check;
alter table public.phonetic_practice_events add constraint phonetic_practice_events_check check (
 (skill = 'reveal' and result = 'revealed') or
 (result in ('correct','incorrect','unavailable') and (
  (target_locale in ('en-GB','en-US') and skill in ('theta','eth','kit-fleece','village-kit-fleece','village-foot-goose','village-h')) or
  (target_locale in ('es-ES','es-MX') and skill in ('a-o','e-i','a-e')) or
  (target_locale = 'es-ES' and skill in ('village-r','village-ny','village-bv'))
 ))
);
alter policy phonetic_practice_insert_own on public.phonetic_practice_events
with check (
 user_id=(select auth.uid()) and exists (
 select 1 from public.adventures a where a.id=phonetic_practice_events.adventure_id
 and a.user_id=(select auth.uid()) and a.target_locale=phonetic_practice_events.target_locale
 ) and exists (
 select 1 from public.lexorune_locale_route(phonetic_practice_events.adventure_id) r
 where r.phase_id=case when phonetic_practice_events.skill like 'village-%' then 'village.description' else 'island.courtesy' end
 and r.state='approved'
 )
);
