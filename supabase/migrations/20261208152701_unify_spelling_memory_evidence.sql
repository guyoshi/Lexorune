-- Classify a minor spelling error separately without changing correctness or route gates.
-- Review evidence is client-graded as before; no raw response is saved.
alter table public.lesson_review_attempts add column error_kind text
 check(error_kind is null or (error_kind='spelling' and modality='writing' and result='incorrect'));
grant select(error_kind),insert(error_kind) on public.lesson_review_attempts to authenticated;
alter table public.island_block_attempts add column feedback_note text
 check(feedback_note is null or (feedback_note='spelling' and mode='production' and result='incorrect' and grammar_error is null));
grant select(feedback_note) on public.island_block_attempts to authenticated;
-- Only curated spans may be replaced; all other tokens must match. No blanket accent removal.
create function lexorune_private.matches_minor_spelling(p_entered text,p_expected text,p_language text)
returns boolean language sql stable set search_path='' as $$
 with recursive input as (
  select string_to_array(p_entered,' ') a,string_to_array(p_expected,' ') b
 ), rules as (
  select string_to_array(entered,' ') x,string_to_array(canonical,' ') y
  from lexorune_private.island_minor_spelling where language=p_language and entered<>canonical
 ), walk(i,j) as (
  select 1,1
  union
  select w.i+step.dx,w.j+step.dy from walk w cross join input t
  cross join lateral (
   select 1 dx,1 dy where t.a[w.i]=t.b[w.j]
   union all
   select cardinality(r.x),cardinality(r.y) from rules r
   where t.a[w.i:w.i+cardinality(r.x)-1]=r.x
     and t.b[w.j:w.j+cardinality(r.y)-1]=r.y
  ) step
  where w.i<=cardinality(t.a) and w.j<=cardinality(t.b)
 )
 select p_entered<>p_expected and length(p_entered)<=120 and length(p_expected)<=120
 and exists(select 1 from walk cross join input where i=cardinality(a)+1 and j=cardinality(b)+1)
$$;
revoke all on function lexorune_private.matches_minor_spelling(text,text,text) from public,anon,authenticated;
create or replace function lexorune_private.grade_block_attempt() returns trigger language plpgsql security definer set search_path='' as $$
declare k public.island_block_exercises; entered text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() or not exists(select 1 from public.adventures a where a.id=new.adventure_id and a.user_id=auth.uid() and a.target_locale=new.target_locale) then raise exception 'not authorised' using errcode='42501';end if;
 select * into k from public.island_block_exercises where id=new.exercise_id and target_locale=new.target_locale and route_version=new.route_version;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid block' using errcode='22023';end if;
 if not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=k.phase_id and r.state in ('available','approved')) or exists(
 select 1 from unnest(k.required_chunks) required where not exists(
 select 1 from public.island_study_runs s join public.island_study_receipts r on r.run_id=s.id
 where s.adventure_id=new.adventure_id and s.user_id=auth.uid() and s.target_locale=new.target_locale and s.route_version=new.route_version and s.mode='practice'
 and s.phase_id not in ('island.book','island.boss') and split_part(r.step_id,'.',4)=required
 and (split_part(r.step_id,'.',3)='discover' or r.result='correct'))) then raise exception 'teach prerequisites first' using errcode='42501';end if;
 new.grammar_error:=null;new.feedback_note:=null;
 if new.mode='model' then
 if new.answer<>'continue' then raise exception 'invalid model' using errcode='22023';end if;new.result:='ungraded';new.elapsed_ms:=null;
 else
 if not exists(select 1 from public.island_block_attempts where adventure_id=new.adventure_id and user_id=auth.uid() and target_locale=new.target_locale and route_version=new.route_version and exercise_id=new.exercise_id and mode='model') then raise exception 'model required' using errcode='42501';end if;
 entered:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
 if entered='' then raise exception 'empty answer' using errcode='22023';end if;
 new.result:=case when k.answers ? entered then 'correct' else 'incorrect' end;
 if new.result='incorrect' and new.mode='production' then
 new.grammar_error:=k.wrong_patterns->>entered;
 if new.grammar_error is null and exists(select 1 from jsonb_array_elements_text(k.answers) as candidate(form) where lexorune_private.matches_minor_spelling(entered,candidate.form,left(new.target_locale,2))) then new.feedback_note:='spelling';end if;
 end if;
 end if;
 new.answer:=null;return new;
end $$;

revoke all on function lexorune_private.grade_block_attempt() from public,anon,authenticated;
