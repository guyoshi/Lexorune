-- I-104 (approved by Gui, 19/12/2026): align the server spelling key with the single
-- written-answer policy of the client (gradeWritten in src/lib/written-answer.ts), even
-- though this changes the official server key, so screen and server agree.
-- Historical migrations are never rewritten (repo pattern: corrective migrations, e.g.
-- thank_yo insert/revoke); this migration supersedes the spelling layer of
-- 20261206101421, 20261206101924 and 20261208152701.
-- Policy layers, identical to the client:
--   1. Surface: case, spacing and non-essential punctuation never invalidate.
--   2. Reviewed pairs (island_minor_spelling spans) = correct with a spelling note.
--   3. Diacritic fold, refused when a meaning-bearing word changes form
--      (es el/él, tu/tú, mi/mí, si/sí, te/té, se/sé, de/dé, me/mé, aun/aún);
--      ñ and ç never fold.
--   4. One typo in a word of 5+ letters (whole key of 10+ characters): one substituted,
--      inserted, removed or transposed letter; a shortened word is never a typo.
--   5. A spelling-layer match is correct WITH feedback_note='spelling', never clean.
--   6. Strict mode keeps the exact surface only (recognition/choice ids, dictation
--      rubrics and Guardian gates, which stay strict in the Edge Functions).
-- Receipts: recall is graded by this policy in every world and mode (the old
-- adaptive-v1-only whole-expression lookup is retired, so fixed-v1 worlds and
-- transfer/retention agree with the client). Block production likewise becomes
-- correct with a note instead of incorrect with a note; historical rows keep their
-- recorded result (the check below accepts both), and no receipt is reclassified.

-- Reviewed pairs present in the client policy but missing from the server table.
insert into lexorune_private.island_minor_spelling(entered,canonical,language) values
('um','un','es'),
('que tal','qué tal','es'),
('que estes bien','que estés bien','es'),
('donde esta el mapa','dónde está el mapa','es')
on conflict (entered,canonical) do nothing;

-- Surface form. Mirrors writtenSurface: NFC, lowercase, curly apostrophes folded,
-- a space after ,;:，；： when a letter follows, non-essential punctuation removed,
-- whitespace collapsed. Accents and ñ/ç are kept.
create or replace function lexorune_private.written_surface(p_text text)
returns text language sql immutable set search_path='' as $$
 select btrim(regexp_replace(
  regexp_replace(
   regexp_replace(lower(replace(replace(normalize(coalesce(p_text,''),NFC),'’',''''),'‘','''')),
    '([,;:，；：])([[:alpha:]])','\1 \2','g'),
   '[.!?¡¿,;:…，。！？；：]','','g'),
  '[[:space:]]+',' ','g'))
$$;
revoke all on function lexorune_private.written_surface(text) from public,anon,authenticated;

-- Diacritic fold. Mirrors writtenFold: only the listed marks fold; ñ and ç never do.
create or replace function lexorune_private.written_fold(p_text text)
returns text language sql immutable set search_path='' as $$
 select translate(p_text,'áàâãäéèêëíìîïóòôõöúùûü','aaaaaeeeeiiiiooooouuuu')
$$;
revoke all on function lexorune_private.written_fold(text) from public,anon,authenticated;

-- Exactly one letter substituted, inserted, removed, or two adjacent letters swapped.
create or replace function lexorune_private.written_slip(p_entered text,p_expected text)
returns boolean language plpgsql immutable set search_path='' as $$
declare
 v_len_a integer:=length(p_entered); v_len_b integer:=length(p_expected);
 v_diff integer:=0; v_at integer:=0; i integer;
begin
 if p_entered=p_expected then return false; end if;
 if v_len_a=v_len_b then
  for i in 1..v_len_a loop
   if substring(p_entered from i for 1)<>substring(p_expected from i for 1) then
    v_diff:=v_diff+1; v_at:=i;
   end if;
  end loop;
  if v_diff=1 then return true; end if;
  return v_diff=2 and v_at>1
   and substring(p_entered from v_at for 1)=substring(p_expected from v_at-1 for 1)
   and substring(p_entered from v_at-1 for 1)=substring(p_expected from v_at for 1);
 end if;
 if v_len_a+1=v_len_b then
  for i in 1..v_len_b loop
   if substring(p_expected from 1 for i-1)||substring(p_expected from i+1)=p_entered then return true; end if;
  end loop;
  return false;
 end if;
 if v_len_a=v_len_b+1 then
  for i in 1..v_len_a loop
   if substring(p_entered from 1 for i-1)||substring(p_entered from i+1)=p_expected then return true; end if;
  end loop;
  return false;
 end if;
 return false;
end $$;
revoke all on function lexorune_private.written_slip(text,text) from public,anon,authenticated;

-- One differing word, of five letters or more in the key, with one slip; the whole key
-- has ten characters or more and a cut ending is never a typo. Mirrors nearMiss.
create or replace function lexorune_private.written_near_miss(p_entered text,p_expected text)
returns boolean language plpgsql immutable set search_path='' as $$
declare
 v_a text[]:=string_to_array(p_entered,' '); v_b text[]:=string_to_array(p_expected,' ');
 v_diff integer:=0; v_at integer:=0; i integer;
begin
 if p_entered=p_expected or length(p_expected)<10 then return false; end if;
 if cardinality(v_a)<>cardinality(v_b) then return false; end if;
 for i in 1..cardinality(v_b) loop
  if v_a[i]<>v_b[i] then v_diff:=v_diff+1; v_at:=i; end if;
 end loop;
 if v_diff<>1 or length(v_b[v_at])<5 then return false; end if;
 if length(v_a[v_at])<length(v_b[v_at]) and starts_with(v_b[v_at],v_a[v_at]) then return false; end if;
 return lexorune_private.written_slip(v_a[v_at],v_b[v_at]);
end $$;
revoke all on function lexorune_private.written_near_miss(text,text) from public,anon,authenticated;

-- Spelling layer only: true when the entered form differs from the key solely by a
-- reviewed pair span, a safe diacritic fold, or one tolerated typo. An exact surface
-- match is not a spelling match (it is clean), so case/spacing/punctuation alone
-- never produce a note. Mirrors the spelling branch of gradeWritten.
create or replace function lexorune_private.matches_minor_spelling(p_entered text,p_expected text,p_language text)
returns boolean language sql stable set search_path='' as $$
 with recursive input as (
  select lexorune_private.written_surface(p_entered) entered,
         lexorune_private.written_surface(p_expected) expected
 ), tokens as (
  select string_to_array(entered,' ') a,string_to_array(expected,' ') b,entered,expected from input
 ), rules as (
  select string_to_array(entered,' ') x,string_to_array(canonical,' ') y
  from lexorune_private.island_minor_spelling where language=p_language and entered<>canonical
 ), walk(i,j) as (
  select 1,1
  union
  select w.i+step.dx,w.j+step.dy from walk w cross join tokens t
  cross join lateral (
   select 1 dx,1 dy where t.a[w.i]=t.b[w.j]
   union all
   select cardinality(r.x),cardinality(r.y) from rules r
   where t.a[w.i:w.i+cardinality(r.x)-1]=r.x
     and t.b[w.j:w.j+cardinality(r.y)-1]=r.y
  ) step
  where w.i<=cardinality(t.a) and w.j<=cardinality(t.b)
 )
 select entered<>'' and entered<>expected and length(entered)<=120 and length(expected)<=120
 and (
  -- Reviewed pair spans; every other token must match.
  exists(select 1 from walk cross join tokens where i=cardinality(a)+1 and j=cardinality(b)+1)
  -- Diacritic fold, refused in both directions when a protected word changes form.
  or (lexorune_private.written_fold(entered)=lexorune_private.written_fold(expected)
      and not (p_language='es' and exists(
       select 1 from tokens t,generate_series(1,cardinality(t.a)) pos
       where t.a[pos]<>t.b[pos]
         and (t.a[pos] in ('el','tu','mi','si','te','se','de','me','aun')
           or t.b[pos] in ('el','tu','mi','si','te','se','de','me','aun')))))
  -- One tolerated typo.
  or lexorune_private.written_near_miss(entered,expected)
 )
 from tokens
$$;
revoke all on function lexorune_private.matches_minor_spelling(text,text,text) from public,anon,authenticated;

-- Server mirror of gradeWritten over authored keys (stored in surface form, so the
-- corrected form returned is that stored form). Strict mode keeps the exact surface.
create or replace function lexorune_private.grade_written(p_entered text,p_answers jsonb,p_language text,p_strict boolean default false)
returns table(result text,feedback_note text,corrected_form text)
language plpgsql stable set search_path='' as $$
declare
 v_entered text:=lexorune_private.written_surface(p_entered);
 v_form text;
begin
 if v_entered='' then return query select 'incorrect'::text,null::text,null::text; return; end if;
 select form into v_form from jsonb_array_elements_text(coalesce(p_answers,'[]'::jsonb)) with ordinality as k(form,ord)
  where btrim(form)<>'' order by ord limit 1;
 if not found then return query select 'ungraded'::text,null::text,null::text; return; end if;
 select form into v_form from jsonb_array_elements_text(p_answers) with ordinality as k(form,ord)
  where lexorune_private.written_surface(form)=v_entered order by ord limit 1;
 if found then return query select 'correct'::text,null::text,v_form; return; end if;
 if coalesce(p_strict,false) then return query select 'incorrect'::text,null::text,null::text; return; end if;
 select form into v_form from jsonb_array_elements_text(p_answers) with ordinality as k(form,ord)
  where lexorune_private.matches_minor_spelling(v_entered,form,p_language) order by ord limit 1;
 if found then return query select 'correct'::text,'spelling'::text,v_form; return; end if;
 return query select 'incorrect'::text,null::text,null::text;
end $$;
revoke all on function lexorune_private.grade_written(text,jsonb,text,boolean) from public,anon,authenticated;

-- Block attempts: production follows the written policy (correct with a spelling
-- note); recognition keeps the exact surface. Historical incorrect+spelling rows
-- stay valid and unchanged.
do $$ declare c record; begin
 for c in select conname from pg_catalog.pg_constraint
  where conrelid='public.island_block_attempts'::regclass and contype='c'
    and pg_catalog.pg_get_constraintdef(oid) like '%feedback_note%'
 loop execute format('alter table public.island_block_attempts drop constraint %I',c.conname); end loop;
end $$;
alter table public.island_block_attempts add constraint island_block_attempts_feedback_note_check
 check(feedback_note is null or (feedback_note='spelling' and mode='production' and result in ('correct','incorrect') and grammar_error is null));

create or replace function lexorune_private.grade_block_attempt() returns trigger language plpgsql security definer set search_path='' as $$
declare k public.island_block_exercises; entered text; v_grade record;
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
 entered:=lexorune_private.written_surface(new.answer);
 if entered='' then raise exception 'empty answer' using errcode='22023'; end if;
 select * into v_grade from lexorune_private.grade_written(entered,k.answers,left(new.target_locale,2),new.mode<>'production');
 new.result:=v_grade.result;new.feedback_note:=v_grade.feedback_note;
 if new.result='incorrect' and new.mode='production' then new.grammar_error:=k.wrong_patterns->>entered;end if;
 end if;
 new.answer:=null;return new;
end $$;
revoke all on function lexorune_private.grade_block_attempt() from public,anon,authenticated;

-- Island receipts: body as of 20261209110955, with recall graded by the single
-- written policy in every world/mode and recognition/listening kept on the exact
-- surface. Remediation, approvals, retention and receipt history are unchanged.
CREATE OR REPLACE FUNCTION lexorune_private.grade_island_receipt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_run record;v_key record;v_answer text;v_locale text;v_adventure uuid;v_correct integer;v_pass boolean;v_actual integer;v_order integer[];v_total integer;v_chunk text;v_grade record;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select adventure_id into v_adventure from public.island_study_runs where id=new.run_id and user_id=auth.uid();
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=v_adventure and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs where id=new.run_id and user_id=auth.uid() for update;
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or not exists(select 1 from public.curriculum_locale_phases r join public.curriculum_worlds w on w.id=r.world_id and w.enabled and w.curriculum_version=r.route_version where r.phase_id=v_run.phase_id and r.target_locale=v_run.target_locale and r.route_version=v_run.route_version and r.released) or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
 v_order:=v_run.activity_order;v_total:=v_run.total;
 v_actual:=case when v_order is not null then v_order[new.ordinal+1] else new.ordinal end;
 select * into v_key from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode=v_run.mode and ordinal=v_actual and step_id=new.step_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid activity' using errcode='22023';end if;
 if v_key.kind in ('discover','repeat') then
  if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
  new.result:='ungraded';
 else
  v_answer:=lexorune_private.written_surface(new.answer);
  if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
  new.feedback_note:=null;new.corrected_form:=null;
  if v_key.kind='recall' then
   -- Single written-answer policy (I-104): surface exact, or correct with a
   -- spelling note for reviewed pairs, safe accent folds and one tolerated typo.
   select * into v_grade from lexorune_private.grade_written(v_answer,v_key.answers,left(v_locale,2),false);
   new.result:=v_grade.result;new.feedback_note:=v_grade.feedback_note;new.corrected_form:=v_grade.corrected_form;
  else
   -- Listening/choice answers are authored ids: exact surface only.
   new.result:=case when v_key.answers ? v_answer then 'correct' else 'incorrect' end;
  end if;
  new.grammar_error:=null;
  if new.result='incorrect' and v_key.kind='recall' then
   select error_kind into new.grammar_error from lexorune_private.island_grammar_patterns
    where language=left(v_locale,2) and chunk_id=split_part(v_key.step_id,'.',4) and entered=v_answer;
  end if;
  -- Teach first; targeted remediation after the first unsuccessful recall, at most two chunks per run.
  -- Append existing authored bank ordinals only. Never change transfer/retention or approvals.
  if v_run.mode='practice' and v_run.activity_policy='adaptive-v1' and v_order is not null
    and v_run.phase_id not in ('island.book','island.boss') and v_key.kind='recall' and new.result='incorrect'
    and not exists(select 1 from public.island_study_receipts where run_id=v_run.id and step_id=new.step_id)
    and v_total+3 <= 6+(select count(*) from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode='practice' and target_locale=v_locale and route_version=v_run.route_version)
    and (select count(*) from unnest(v_order) n where n=v_actual)=1 then
   v_chunk:=split_part(v_key.step_id,'.',4);
   v_order:=v_order||array(select k.ordinal from lexorune_private.locale_activity_keys k where k.phase_id=v_run.phase_id and k.mode='practice' and k.target_locale=v_locale and k.route_version=v_run.route_version and split_part(k.step_id,'.',4)=v_chunk and k.kind in ('repeat','choose','recall') order by case k.kind when 'repeat' then 0 when 'choose' then 1 else 2 end);
   v_total:=cardinality(v_order);
  end if;
  if v_order is not null and v_key.kind='recall' and new.result='correct'
    and not exists(select 1 from public.island_study_receipts where run_id=v_run.id and step_id=new.step_id) then
    -- First recall = diagnostic. Skip only later redundant presentations/choices/recall of this same chunk, not listening.
    v_chunk:=split_part(v_key.step_id,'.',4);
    select array_agg(x.ordinal order by x.pos) into v_order from unnest(v_order) with ordinality as x(ordinal,pos)
      join lexorune_private.locale_activity_keys k on k.phase_id=v_run.phase_id and k.mode=v_run.mode and k.target_locale=v_locale and k.route_version=v_run.route_version and k.ordinal=x.ordinal
      where x.pos<=new.ordinal+1 or k.kind='listen' or split_part(k.step_id,'.',4)<>v_chunk;
    v_total:=cardinality(v_order);
  end if;
 end if;
 if new.result<>'incorrect' then new.grammar_error:=null;end if;
 new.answer:=null;v_correct:=v_run.correct+case when new.result='correct' then 1 else 0 end;
 if v_run.cursor+1=v_total then
  v_pass:=v_run.mode<>'practice' and v_correct=v_total;
  update public.island_study_runs set cursor=v_total,total=v_total,activity_order=v_order,correct=v_correct,completed_at=now(),passed=v_pass where id=v_run.id;
  if v_pass and v_run.mode='transfer' then
   insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version) on conflict do nothing;
  elsif v_pass and v_run.mode='retention' then
   update public.locale_phase_approvals set retained_at=now() where adventure_id=v_run.adventure_id and phase_id=v_run.phase_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
  end if;
 else update public.island_study_runs set cursor=v_run.cursor+1,total=v_total,activity_order=v_order,correct=v_correct where id=v_run.id;end if;
 return new;
end $function$;
revoke all on function lexorune_private.grade_island_receipt() from public,anon,authenticated;
