alter table public.island_study_receipts add column grammar_error text check(grammar_error in ('conjugation','article','pronoun','word_order'));
grant select(grammar_error) on public.island_study_receipts to authenticated;
create table lexorune_private.island_grammar_patterns(language text not null,chunk_id text not null,entered text not null,error_kind text not null check(error_kind in ('conjugation','article','pronoun','word_order')),primary key(language,chunk_id,entered));
alter table lexorune_private.island_grammar_patterns enable row level security;
revoke all on lexorune_private.island_grammar_patterns from public,anon,authenticated;
insert into lexorune_private.island_grammar_patterns(language,chunk_id,entered,error_kind) values
('en','my-name','me name is ana','pronoun'),
('en','my-name','my name are ana','conjugation'),
('en','your-name','what your name is','word_order'),
('en','your-name','what is you name','pronoun'),
('en','have-map','i have map','article'),
('en','have-map','i has a map','conjugation'),
('en','have-map','me have a map','pronoun'),
('en','have-water','do you has water','conjugation'),
('en','have-water','have you water do','word_order'),
('en','need-water','i needs water','conjugation'),
('en','need-water','me need water','pronoun'),
('en','need-help','i needs help','conjugation'),
('en','want-map','i want map','article'),
('en','want-map','i wants a map','conjugation'),
('en','map','it is map','article'),
('en','ticket','it is ticket','article'),
('en','map','it are a map','conjugation'),
('en','where-station','where is station','article'),
('en','where-station','where the station is','word_order'),
('en','where-water','where the water is','word_order'),
('en','can-help','can you help i','pronoun'),
('en','can-help','you can help me','word_order'),
('en','how','how is you','conjugation'),
('en','fine','i is fine','conjugation'),
('en','tired','i are tired','conjugation'),
('en','understand','i doesn''t understand','conjugation'),
('en','meaning','what does that means','conjugation'),
('es','my-name','mi llamo ana','pronoun'),
('es','my-name','me llama ana','conjugation'),
('es','your-name','cómo te llamo','conjugation'),
('es','have-map','tengo una mapa','article'),
('es','have-map','yo tiene un mapa','conjugation'),
('es','map','es una mapa','article'),
('es','ticket','es una billete','article'),
('es','ticket','es una boleto','article'),
('es','need-water','yo necesita agua','conjugation'),
('es','need-help','yo necesitas ayuda','conjugation'),
('es','want-map','quiero una mapa','article'),
('es','where-station','dónde está el estación','article'),
('es','where-water','dónde está agua','article'),
('es','fine','yo está bien','conjugation'),
('es','tired','yo está cansado','conjugation'),
('es','understand','no yo entiendo','word_order'),
('es','can-help','puedes ayudar yo','pronoun'),
('es','can-help','puede tú ayudarme','conjugation');
CREATE OR REPLACE FUNCTION lexorune_private.grade_island_receipt()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_run record;v_key record;v_answer text;v_locale text;v_adventure uuid;v_correct integer;v_pass boolean;v_actual integer;v_order integer[];v_total integer;v_chunk text;v_correction text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select adventure_id into v_adventure from public.island_study_runs where id=new.run_id and user_id=auth.uid();
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=v_adventure and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs where id=new.run_id and user_id=auth.uid() for update;
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or not exists(select 1 from public.curriculum_worlds w where w.id='island' and w.curriculum_version=v_run.route_version) or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
 v_order:=v_run.activity_order;v_total:=v_run.total;
 v_actual:=case when v_order is not null then v_order[new.ordinal+1] else new.ordinal end;
 select * into v_key from lexorune_private.locale_activity_keys where phase_id=v_run.phase_id and mode=v_run.mode and ordinal=v_actual and step_id=new.step_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid activity' using errcode='22023';end if;
 if v_key.kind in ('discover','repeat') then
  if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
  new.result:='ungraded';
 else
  v_answer:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
  if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
  new.result:=case when v_key.answers ? v_answer then 'correct' else 'incorrect' end;
  if new.result='incorrect' and v_run.activity_policy='adaptive-v1' and v_key.kind='recall' then
   -- Explicit approved full-expression pairs only. No global removal of accents, no edit distance.
   select canonical into v_correction from lexorune_private.island_minor_spelling where language=left(v_locale,2) and entered=v_answer and v_key.answers ? canonical order by canonical limit 1;
   if found then new.result:='correct';new.feedback_note:='spelling';new.corrected_form:=v_correction;end if;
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
create or replace function public.lexorune_lesson_review_history_v2(p_adventure_id uuid,p_target_locale text,p_route_version text)
returns table(id uuid,phase_id text,mode text,step_id text,result text,feedback_note text,created_at timestamptz,grammar_error text)
language sql stable security invoker set search_path='' as $$
 select r.id,s.phase_id,s.mode,r.step_id,r.result,r.feedback_note,r.created_at,r.grammar_error
 from public.island_study_receipts r join public.island_study_runs s on s.id=r.run_id
 join public.adventures a on a.id=s.adventure_id where s.adventure_id=p_adventure_id and a.user_id=auth.uid() and a.target_locale=p_target_locale and s.target_locale=p_target_locale and s.route_version=p_route_version
$$;
revoke all on function public.lexorune_lesson_review_history_v2(uuid,text,text) from public,anon;
grant execute on function public.lexorune_lesson_review_history_v2(uuid,text,text) to authenticated;
