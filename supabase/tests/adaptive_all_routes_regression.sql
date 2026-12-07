-- Transactional synthetic regression. Never keep fixture accounts or answers.
begin;
insert into auth.users(id,email) values ('b3000000-0000-4000-8000-000000000001','locale-regression-0@example.invalid'),('b3000000-0000-4000-8000-000000000002','locale-regression-1@example.invalid'),('b3000000-0000-4000-8000-000000000003','locale-regression-2@example.invalid'),('b3000000-0000-4000-8000-000000000004','locale-regression-3@example.invalid');
insert into public.adventures(id,user_id,target_language,target_locale,instruction_locale,goal,self_reported_level,daily_minutes) values ('b3000000-0000-4000-8000-000000000011','b3000000-0000-4000-8000-000000000001','en','en-GB','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000012','b3000000-0000-4000-8000-000000000002','en','en-US','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000013','b3000000-0000-4000-8000-000000000003','es','es-ES','pt-BR','travel','beginner',15),('b3000000-0000-4000-8000-000000000014','b3000000-0000-4000-8000-000000000004','es','es-MX','pt-BR','travel','beginner',15);
insert into public.curriculum_phases(id,world_id,title,display_order,enabled) values('island.fixture_es','island','Synthetic ES-only phase',99,false);
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options)
values('es-MX','island.fixture_es','island','0.1.0',13,false,'[["island.greet","island.courtesy"]]'::jsonb,'["Hola."]'::jsonb);
set local role authenticated;
do $$
declare u uuid;ad uuid;loc text;lang text;req uuid;older uuid;run uuid;slots jsonb;phase jsonb;chunk jsonb;kind text;ord integer;v_result text;phaseid text;v_answer text;receipt uuid;
 fixtures jsonb:='[{"phase":"island.greet","chunks":[{"id":"hello","en":"Hello!","es":"¡Hola!"},{"id":"morning","en":"Good morning!","es":"¡Buenos días!"},{"id":"bye","en":"Goodbye!","es":"¡Adiós!"}]},{"phase":"island.courtesy","chunks":[{"id":"thanks","en":"Thank you.","es":"Gracias."},{"id":"please","en":"Please.","es":"Por favor."},{"id":"excuse","en":"Excuse me.","es":"Perdón."},{"id":"sorry","en":"I''m sorry.","es":"Lo siento."}]},{"phase":"island.name","chunks":[{"id":"my-name","en":"My name is Ana.","es":"Me llamo Ana."},{"id":"your-name","en":"What''s your name?","es":"¿Cómo te llamas?"},{"id":"meet","en":"Nice to meet you.","es":"Mucho gusto."},{"id":"and-you","en":"And you?","es":"¿Y tú?"}]},{"phase":"island.repair","chunks":[{"id":"understand","en":"I don''t understand.","es":"No entiendo."},{"id":"repeat","en":"Can you repeat that, please?","es":"¿Puedes repetirlo, por favor?"},{"id":"slowly","en":"More slowly, please.","es":"Más despacio, por favor."},{"id":"meaning","en":"What does that mean?","es":"¿Qué significa eso?"}]},{"phase":"island.state","chunks":[{"id":"how","en":"How are you?","es":"¿Cómo estás?"},{"id":"fine","en":"I''m fine.","es":"Estoy bien."},{"id":"tired","en":"I''m tired.","es":"Estoy cansado."},{"id":"not-well","en":"I''m not well.","es":"No estoy bien."}]},{"phase":"island.identify","chunks":[{"id":"what-this","en":"What''s this?","es":"¿Qué es esto?"},{"id":"water","en":"It''s water.","es":"Es agua."},{"id":"map","en":"It''s a map.","es":"Es un mapa."},{"id":"ticket","en":"It''s a ticket.","es":"Es un billete."}]},{"phase":"island.have","chunks":[{"id":"have-map","en":"I have a map.","es":"Tengo un mapa."},{"id":"have-water","en":"Do you have water?","es":"¿Tienes agua?"},{"id":"yes-have","en":"Yes, I do.","es":"Sí."},{"id":"no-have","en":"No, I don''t.","es":"No."}]},{"phase":"island.need","chunks":[{"id":"need-water","en":"I need water.","es":"Necesito agua."},{"id":"like-water","en":"I''d like water, please.","es":"Quisiera agua, por favor."},{"id":"want-map","en":"I want a map.","es":"Quiero un mapa."},{"id":"need-help-question","en":"Do you need help?","es":"¿Necesitas ayuda?"}]},{"phase":"island.location","chunks":[{"id":"where-station","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"here","en":"Here.","es":"Aquí."},{"id":"there","en":"There.","es":"Allí."},{"id":"where-water","en":"Where is the water?","es":"¿Dónde está el agua?"}]},{"phase":"island.help","chunks":[{"id":"can-help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"need-help","en":"I need help.","es":"Necesito ayuda."},{"id":"lost","en":"I''m lost.","es":"Estoy perdido."},{"id":"help-thanks","en":"Thank you very much.","es":"Muchas gracias."}]}]'::jsonb; special jsonb:='{"island.book":{"practice":[{"id":"name","en":"Ana","es":"Ana"},{"id":"item","en":"a map","es":"un mapa"},{"id":"need","en":"water","es":"agua"}],"transfer":[{"id":"name","en":"Leo","es":"Leo"},{"id":"item","en":"water","es":"agua"},{"id":"need","en":"a map","es":"un mapa"}],"retention":[{"id":"name","en":"Eva","es":"Eva"},{"id":"item","en":"a ticket","es":"un billete"},{"id":"need","en":"water","es":"agua"}]},"island.boss":{"practice":[{"id":"greeting","en":"Hello!","es":"¡Hola!"},{"id":"introduce","en":"My name is Ana.","es":"Me llamo Ana."},{"id":"request","en":"I need water.","es":"Necesito agua."},{"id":"location","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"repair","en":"Can you repeat that, please?","es":"¿Puedes repetirlo, por favor?"},{"id":"help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"read","en":"a map","es":"un mapa"}],"transfer":[{"id":"greeting","en":"Good morning!","es":"¡Buenos días!"},{"id":"introduce","en":"My name is Leo.","es":"Me llamo Leo."},{"id":"request","en":"I need a map.","es":"Necesito un mapa."},{"id":"location","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"repair","en":"Can you repeat that, please?","es":"¿Puedes repetirlo, por favor?"},{"id":"help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"read","en":"water","es":"agua"}],"retention":[{"id":"greeting","en":"Hello!","es":"¡Hola!"},{"id":"introduce","en":"My name is Eva.","es":"Me llamo Eva."},{"id":"request","en":"I need water.","es":"Necesito agua."},{"id":"location","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"repair","en":"I don''t understand.","es":"No entiendo."},{"id":"help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"read","en":"a map","es":"un mapa"}]}}'::jsonb;
 locs text[]:=array['en-GB','en-US','es-ES','es-MX'];users uuid[]:=array['b3000000-0000-4000-8000-000000000001'::uuid,'b3000000-0000-4000-8000-000000000002'::uuid,'b3000000-0000-4000-8000-000000000003'::uuid,'b3000000-0000-4000-8000-000000000004'::uuid];ads uuid[]:=array['b3000000-0000-4000-8000-000000000011'::uuid,'b3000000-0000-4000-8000-000000000012'::uuid,'b3000000-0000-4000-8000-000000000013'::uuid,'b3000000-0000-4000-8000-000000000014'::uuid];
begin
 for i in 1..4 loop
  u:=users[i];ad:=ads[i];loc:=locs[i];lang:=left(loc,2);
  perform set_config('request.jwt.claim.sub',u::text,true);
  if (select count(*) from public.lexorune_locale_route(ad))<>(case when loc='es-MX' then 13 else 12 end) then raise exception 'locale route count %',loc;end if;
  if exists(select 1 from public.lexorune_locale_route(ad) where state in ('available','approved')) then raise exception 'unpacked access';end if;
  begin insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,'island.greet','practice');raise exception 'unpacked run';exception when insufficient_privilege then null;end;
  if exists(select 1 from public.lexorune_locale_route(ads[case when i=1 then 2 else 1 end])) then raise exception 'foreign route visible';end if;
  insert into public.world_pack_requests(adventure_id,world_id) values(ad,'island') returning id into older;
  insert into public.world_pack_requests(adventure_id,world_id) values(ad,'island') returning id into req;
  select jsonb_object_agg(phase_id,jsonb_build_object('context','travel','phrase',phrase_options->>0)) into slots from public.curriculum_locale_phases where target_locale=loc;
  begin insert into public.world_teaching_packs(request_id,slots) values(older,slots);raise exception 'superseded request accepted';exception when invalid_parameter_value then null;end;
  begin insert into public.world_teaching_packs(request_id,slots) values(req,slots-'island.greet');raise exception 'incomplete accepted';exception when invalid_parameter_value then null;end;
  begin insert into public.world_teaching_packs(request_id,slots) values(req,jsonb_set(slots,'{island.greet,phrase}','"unapproved"'));raise exception 'invalid phrase accepted';exception when invalid_parameter_value then null;end;
  insert into public.world_teaching_packs(request_id,slots) values(req,slots);
  if (select count(*) from public.lexorune_locale_route(ad) where state='available')<>1 then raise exception 'first route gate';end if;
  begin insert into public.world_teaching_packs(request_id,slots) values(req,slots);raise exception 'duplicate accepted';exception when unique_violation then null;end;
  begin insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,'island.courtesy','practice');raise exception 'locked run';exception when insufficient_privilege then null;end;
  begin insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,'island.greet','transfer');raise exception 'early test';exception when insufficient_privilege then null;end;
  for phase in select value from jsonb_array_elements(fixtures) loop
   phaseid:=phase->>'phase';
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'practice') returning id into run;
   begin update public.island_study_runs set cursor=999 where id=run;raise exception 'forged cursor';exception when insufficient_privilege then null;end;
   begin insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,1,'bad','continue');raise exception 'out of order accepted';exception when invalid_parameter_value then null;end;
   ord:=0;
   for chunk in select value from jsonb_array_elements(phase->'chunks') loop
    foreach kind in array array['discover','repeat'] loop
     receipt:=gen_random_uuid();
     insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(receipt,run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),'continue') returning result into v_result;
     if v_result<>'ungraded' then raise exception 'self report graded';end if;
     begin insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(receipt,run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),'continue');raise exception 'replay accepted';exception when unique_violation or invalid_parameter_value then null;end;
     if (select cursor from public.island_study_runs where id=run)<>ord+1 then raise exception 'replay advanced cursor';end if;
     ord:=ord+1;
    end loop;
   end loop;
   foreach kind in array array['listen','choose','recall'] loop
    for chunk in select value from jsonb_array_elements(phase->'chunks') loop
     v_answer:=case when kind<>'recall' then chunk->>'id' when loc='en-GB' and chunk->>'id'='have-water' then 'Have you got water?' when loc='en-GB' and chunk->>'id'='yes-have' then 'Yes, I have.' when loc='en-GB' and chunk->>'id'='no-have' then 'No, I haven''t.' when loc='es-MX' and chunk->>'id'='ticket' then 'Es un boleto.' else chunk->>lang end;
     insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),v_answer) returning result into v_result;
     if v_result<>'correct' then raise exception 'incorrect grade % % %',loc,phaseid,kind;end if;ord:=ord+1;
    end loop;
   end loop;
   if exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'practice falsely approves';end if;
   if phaseid='island.greet' then
    insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'transfer') returning id into run;
    ord:=0;for chunk in select value from jsonb_array_elements(phase->'chunks') with ordinality t(value,n) order by n desc loop
     insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.transfer.'||(chunk->>'id'),'wrong') returning result into v_result;
     if v_result<>'incorrect' then raise exception 'wrong accepted';end if;ord:=ord+1;
    end loop;
    if exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'failed transfer approved';end if;
   end if;
   insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'transfer') returning id into run;
   ord:=0;for chunk in select value from jsonb_array_elements(phase->'chunks') with ordinality t(value,n) order by n desc loop
    insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.transfer.'||(chunk->>'id'),chunk->>lang) returning result into v_result;
    if v_result<>'correct' then raise exception 'transfer grade';end if;ord:=ord+1;
   end loop;
   if not exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'no transfer approval';end if;
   begin insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'retention');raise exception 'retention too early';exception when insufficient_privilege then null;end;
  end loop;
  foreach phaseid in array array['island.book','island.boss'] loop
   if (select state from public.lexorune_locale_route(ad) where phase_id=phaseid)<>'available' then raise exception 'special not unlocked';end if;
   foreach kind in array array['practice','transfer'] loop
    if kind='transfer' and phaseid='island.boss' then
     insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,kind) returning id into run;
     ord:=0;for chunk in select value from jsonb_array_elements(special->phaseid->kind) loop
      insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),'wrong') returning result into v_result;
      if v_result<>'incorrect' then raise exception 'incorrect Guardian answer passed';end if;ord:=ord+1;
     end loop;
     if exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'failed Guardian approved';end if;
    end if;
    insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,kind) returning id into run;
    ord:=0;for chunk in select value from jsonb_array_elements(special->phaseid->kind) loop
     insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),chunk->>lang) returning result into v_result;
     if v_result<>'correct' then raise exception 'special grade % % %',loc,phaseid,kind;end if;ord:=ord+1;
    end loop;
    if kind='practice' and exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'special practice approves';end if;
   end loop;
   if not exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid) then raise exception 'special transfer did not approve';end if;
   begin insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'retention');raise exception 'special retention too early';exception when insufficient_privilege then null;end;
  end loop;
  if (select count(*) from public.lexorune_locale_route(ad) where state='approved')<>12 then raise exception 'all twelve not approved';end if;
  if exists(select 1 from public.island_study_runs where adventure_id<>ad) or exists(select 1 from public.world_teaching_packs where adventure_id<>ad) then raise exception 'foreign data visible';end if;
 end loop;
end $$;
reset role;
update public.locale_phase_approvals set transfer_at=now()-interval '25 hours' where adventure_id in ('b3000000-0000-4000-8000-000000000011'::uuid,'b3000000-0000-4000-8000-000000000012'::uuid,'b3000000-0000-4000-8000-000000000013'::uuid,'b3000000-0000-4000-8000-000000000014'::uuid) and phase_id='island.greet';
set local role authenticated;
do $$
declare run uuid;ad uuid;u uuid;loc text;lang text;chunk jsonb;ord integer;v_result text;fixtures jsonb:='[{"id":"hello","en":"Hello!","es":"¡Hola!"},{"id":"morning","en":"Good morning!","es":"¡Buenos días!"},{"id":"bye","en":"Goodbye!","es":"¡Adiós!"}]'::jsonb;users uuid[]:=array['b3000000-0000-4000-8000-000000000001'::uuid,'b3000000-0000-4000-8000-000000000002'::uuid,'b3000000-0000-4000-8000-000000000003'::uuid,'b3000000-0000-4000-8000-000000000004'::uuid];ads uuid[]:=array['b3000000-0000-4000-8000-000000000011'::uuid,'b3000000-0000-4000-8000-000000000012'::uuid,'b3000000-0000-4000-8000-000000000013'::uuid,'b3000000-0000-4000-8000-000000000014'::uuid];locs text[]:=array['en-GB','en-US','es-ES','es-MX'];
begin
 for i in 1..4 loop
  u:=users[i];ad:=ads[i];loc:=locs[i];lang:=left(loc,2);perform set_config('request.jwt.claim.sub',u::text,true);
  insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,'island.greet','retention') returning id into run;
  ord:=0;for chunk in select value from jsonb_array_elements(fixtures) with ordinality t(value,n) order by case when n=1 then 999 else n end loop
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.greet.retention.'||(chunk->>'id'),chunk->>lang) returning result into v_result;
   if v_result<>'correct' then raise exception 'retention grading';end if;ord:=ord+1;
  end loop;
  if not exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id='island.greet' and retained_at is not null) then raise exception 'retention not recorded';end if;
 end loop;
end $$;
reset role;
-- Simulate elapsed server time for the book and Guardian, never claim actual human retention.
update public.locale_phase_approvals set transfer_at=now()-interval '25 hours' where adventure_id::text like 'b3000000-0000-4000-8000-00000000001%' and phase_id in ('island.book','island.boss');
set local role authenticated;
do $$
declare run uuid;ad uuid;u uuid;loc text;lang text;phaseid text;chunk jsonb;ord integer;v_result text;fixtures jsonb:='{"island.book":[{"id":"name","en":"Eva","es":"Eva"},{"id":"item","en":"a ticket","es":"un billete"},{"id":"need","en":"water","es":"agua"}],"island.boss":[{"id":"greeting","en":"Hello!","es":"¡Hola!"},{"id":"introduce","en":"My name is Eva.","es":"Me llamo Eva."},{"id":"request","en":"I need water.","es":"Necesito agua."},{"id":"location","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"repair","en":"I don''t understand.","es":"No entiendo."},{"id":"help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"read","en":"a map","es":"un mapa"}]}'::jsonb;
begin
 for i in 1..4 loop
 u:=('b3000000-0000-4000-8000-00000000000'||i)::uuid;ad:=('b3000000-0000-4000-8000-00000000001'||i)::uuid;
 loc:=(array['en-GB','en-US','es-ES','es-MX'])[i];lang:=left(loc,2);perform set_config('request.jwt.claim.sub',u::text,true);
 foreach phaseid in array array['island.book','island.boss'] loop
  insert into public.island_study_runs(adventure_id,phase_id,mode) values(ad,phaseid,'retention') returning id into run;
  ord:=0;for chunk in select value from jsonb_array_elements(fixtures->phaseid) loop
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.retention.'||(chunk->>'id'),chunk->>lang) returning result into v_result;
   if v_result<>'correct' then raise exception 'special retention grading';end if;ord:=ord+1;
  end loop;
  if not exists(select 1 from public.locale_phase_approvals where adventure_id=ad and phase_id=phaseid and retained_at is not null) then raise exception 'special retention not recorded';end if;
 end loop;
 end loop;
end $$;
reset role;
do $$ begin if exists(select 1 from public.island_study_receipts where answer is not null) then raise exception 'raw answers retained';end if;end $$;
select '4 variants; 48 phase paths, packs, replay, failed transfer/Guardian and delayed book/Guardian retention passed; rollback' verification;
set local role authenticated;
do $$
declare req record; v_payload jsonb; v_obs jsonb; ad uuid:='b3000000-0000-4000-8000-000000000011'; u uuid:='b3000000-0000-4000-8000-000000000001'; v_run uuid; v_approvals int;
begin
 perform set_config('request.jwt.claim.sub',u::text,true);
 select id into v_run from public.island_study_runs where adventure_id=ad and phase_id='island.greet' and mode='practice' and completed_at is not null limit 1;
 select count(*) into v_approvals from public.locale_phase_approvals where adventure_id=ad;
 insert into public.ai_exchange_preferences(adventure_id,transport,interest,interest_detail,share_interest) values(ad,'drive','travel','parks',true);
 begin update public.ai_exchange_preferences set interest='games' where adventure_id=ad;raise exception 'invalid memory accepted';exception when check_violation then null;end;
 insert into public.ai_session_requests(adventure_id,run_id) values(ad,v_run) returning * into req;
 select jsonb_object_agg(value,'not_observed') into v_obs from jsonb_array_elements_text(req.objectives);
 v_payload:=jsonb_build_object('protocol_version','2.0','request_id',req.id::text,'target_locale',req.target_locale,'route_version',req.route_version,'revision',1,'status','partial','observations',v_obs);
 begin insert into public.ai_session_reports(request_id,revision,payload) values(req.id,1,v_payload||'{"private":"no"}');raise exception 'extra data accepted';exception when invalid_parameter_value then null;end;
 begin insert into public.ai_session_reports(request_id,revision,payload) values(req.id,1,jsonb_set(v_payload,'{observations}','{}'));raise exception 'missing observations accepted';exception when invalid_parameter_value then null;end;
 insert into public.ai_session_reports(request_id,revision,payload) values(req.id,1,v_payload);
 begin insert into public.ai_session_reports(request_id,revision,payload) values(req.id,1,v_payload);raise exception 'replay accepted';exception when invalid_parameter_value or unique_violation then null;end;
 v_payload:=jsonb_set(jsonb_set(v_payload,'{revision}','2'),'{status}','"completed"');
 insert into public.ai_session_reports(request_id,revision,payload) values(req.id,2,v_payload);
 begin insert into public.ai_session_reports(request_id,revision,payload) values(req.id,3,jsonb_set(v_payload,'{revision}','3'));raise exception 'final changed';exception when invalid_parameter_value then null;end;
 if (select count(*) from public.locale_phase_approvals where adventure_id=ad)<>v_approvals then raise exception 'report changed approvals';end if;
 perform set_config('request.jwt.claim.sub','b3000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.ai_session_requests where id=req.id) or exists(select 1 from public.ai_session_reports where request_id=req.id) or exists(select 1 from public.ai_exchange_preferences where adventure_id=ad) then raise exception 'foreign session visible';end if;
 begin insert into public.ai_session_reports(request_id,revision,payload) values(req.id,1,v_payload);raise exception 'foreign report accepted';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'AI session scope, partial/final, replay and privacy passed' as verification;
set local role authenticated;
do $$
declare ad uuid:='b3000000-0000-4000-8000-000000000011'; v_correct boolean;
begin
 perform set_config('request.jwt.claim.sub','b3000000-0000-4000-8000-000000000001',true);
 insert into public.study_command_attempts(adventure_id,command_id,form,choice) values(ad,'listen',1,'write') returning correct into v_correct;
 if v_correct then raise exception 'incorrect command approved';end if;
 insert into public.study_command_attempts(adventure_id,command_id,form,choice) values(ad,'listen',1,'listen') returning correct into v_correct;
 if not v_correct then raise exception 'correct command rejected';end if;
 insert into public.study_command_attempts(adventure_id,command_id,form,choice) values(ad,'listen',2,'listen');
 if (select count(*) from public.lexorune_command_evidence(ad) where command_id='listen' and correct)<>2 then raise exception 'command evidence incomplete';end if;
 begin update public.study_command_attempts set correct=true where adventure_id=ad;raise exception 'forged command evidence';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub','b3000000-0000-4000-8000-000000000002',true);
 if exists(select 1 from public.lexorune_command_evidence(ad)) then raise exception 'foreign evidence visible';end if;
 begin insert into public.study_command_attempts(adventure_id,command_id,form,choice) values(ad,'listen',1,'listen');raise exception 'foreign command allowed';exception when insufficient_privilege then null;end;
end $$;
reset role;
select 'Session and command comprehension regression passed' verification;
set local role authenticated;
do $$
declare u uuid;ad uuid;loc text;run uuid;phase jsonb;chunk jsonb;phaseid text;v_answer text;v_result text;v_note text;ord integer;n integer;kind text;
fixtures jsonb:='[{"phase":"island.greet","chunks":[{"id":"hello","en":"Hello!","es":"¡Hola!"},{"id":"morning","en":"Good morning!","es":"¡Buenos días!"},{"id":"bye","en":"Goodbye!","es":"¡Adiós!"}]},{"phase":"island.courtesy","chunks":[{"id":"thanks","en":"Thank you.","es":"Gracias."},{"id":"please","en":"Please.","es":"Por favor."},{"id":"excuse","en":"Excuse me.","es":"Perdón."},{"id":"sorry","en":"I''m sorry.","es":"Lo siento."}]},{"phase":"island.name","chunks":[{"id":"my-name","en":"My name is Ana.","es":"Me llamo Ana."},{"id":"your-name","en":"What''s your name?","es":"¿Cómo te llamas?"},{"id":"meet","en":"Nice to meet you.","es":"Mucho gusto."},{"id":"and-you","en":"And you?","es":"¿Y tú?"}]},{"phase":"island.repair","chunks":[{"id":"understand","en":"I don''t understand.","es":"No entiendo."},{"id":"repeat","en":"Can you repeat that, please?","es":"¿Puedes repetirlo, por favor?"},{"id":"slowly","en":"More slowly, please.","es":"Más despacio, por favor."},{"id":"meaning","en":"What does that mean?","es":"¿Qué significa eso?"}]},{"phase":"island.state","chunks":[{"id":"how","en":"How are you?","es":"¿Cómo estás?"},{"id":"fine","en":"I''m fine.","es":"Estoy bien."},{"id":"tired","en":"I''m tired.","es":"Estoy cansado."},{"id":"not-well","en":"I''m not well.","es":"No estoy bien."}]},{"phase":"island.identify","chunks":[{"id":"what-this","en":"What''s this?","es":"¿Qué es esto?"},{"id":"water","en":"It''s water.","es":"Es agua."},{"id":"map","en":"It''s a map.","es":"Es un mapa."},{"id":"ticket","en":"It''s a ticket.","es":"Es un billete."}]},{"phase":"island.have","chunks":[{"id":"have-map","en":"I have a map.","es":"Tengo un mapa."},{"id":"have-water","en":"Do you have water?","es":"¿Tienes agua?"},{"id":"yes-have","en":"Yes, I do.","es":"Sí."},{"id":"no-have","en":"No, I don''t.","es":"No."}]},{"phase":"island.need","chunks":[{"id":"need-water","en":"I need water.","es":"Necesito agua."},{"id":"like-water","en":"I''d like water, please.","es":"Quisiera agua, por favor."},{"id":"want-map","en":"I want a map.","es":"Quiero un mapa."},{"id":"need-help-question","en":"Do you need help?","es":"¿Necesitas ayuda?"}]},{"phase":"island.location","chunks":[{"id":"where-station","en":"Where is the station?","es":"¿Dónde está la estación?"},{"id":"here","en":"Here.","es":"Aquí."},{"id":"there","en":"There.","es":"Allí."},{"id":"where-water","en":"Where is the water?","es":"¿Dónde está el agua?"}]},{"phase":"island.help","chunks":[{"id":"can-help","en":"Can you help me?","es":"¿Puedes ayudarme?"},{"id":"need-help","en":"I need help.","es":"Necesito ayuda."},{"id":"lost","en":"I''m lost.","es":"Estoy perdido."},{"id":"help-thanks","en":"Thank you very much.","es":"Muchas gracias."}]}]'::jsonb;
begin
 for i in 1..4 loop
 u:=('b3000000-0000-4000-8000-00000000000'||i)::uuid;ad:=('b3000000-0000-4000-8000-00000000001'||i)::uuid;loc:=(array['en-GB','en-US','es-ES','es-MX'])[i];
 perform set_config('request.jwt.claim.sub',u::text,true);
 for phase in select value from jsonb_array_elements(fixtures) loop
 phaseid:=phase->>'phase';n:=jsonb_array_length(phase->'chunks');
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,phaseid,'practice','adaptive-v1') returning id into run;
 ord:=0;
 if (select total from public.island_study_runs where id=run)<>5*n then raise exception 'missing teaching bank % %',loc,phaseid;end if;
 begin
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,0,phaseid||'.recall.'||(phase->'chunks'->0->>'id'),phase->'chunks'->0->>left(loc,2));
  raise exception 'recall before teaching accepted';
 exception when invalid_parameter_value then null;end;
 for chunk in select value from jsonb_array_elements(phase->'chunks') loop
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.discover.'||(chunk->>'id'),'continue') returning result into v_result;
  if v_result<>'ungraded' then raise exception 'discovery graded';end if;ord:=ord+1;
  insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.repeat.'||(chunk->>'id'),'continue');ord:=ord+1;
 end loop;
 for kind in select unnest(array['listen','choose','recall']) loop
  for chunk in select value from jsonb_array_elements(phase->'chunks') loop
   v_answer:=case when kind='recall' then chunk->>left(loc,2) else chunk->>'id' end;
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,phaseid||'.'||kind||'.'||(chunk->>'id'),v_answer) returning result into v_result;
   if v_result<>'correct' then raise exception 'expected correct % % %',loc,phaseid,kind;end if;ord:=ord+1;
  end loop;
 end loop;
 if not exists(select 1 from public.island_study_runs where id=run and cursor=5*n and completed_at is not null) then raise exception 'not completed % %',loc,phaseid;end if;
 end loop;
 -- Semantic and accent distinction checks: no generic edit-distance or accent stripping.
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.have','practice','adaptive-v1') returning id into run;
 ord:=0;
 foreach phaseid in array array['have-map','have-water','yes-have','no-have'] loop
  foreach kind in array array['discover','repeat'] loop
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.have.'||kind||'.'||phaseid,'continue');ord:=ord+1;
  end loop;
 end loop;
 foreach kind in array array['listen','choose'] loop
  foreach phaseid in array array['have-map','have-water','yes-have','no-have'] loop
   insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.have.'||kind||'.'||phaseid,phaseid);ord:=ord+1;
  end loop;
 end loop;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,16,'island.have.recall.have-map',case when i<=2 then 'I do not have a map' else 'No tengo un mapa' end) returning result,feedback_note into v_result,v_note;
 if v_result<>'incorrect' or v_note is not null then raise exception 'opposite meaning accepted';end if;
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,17,'island.have.recall.have-water',case when i<=2 then 'Do you have water?' else '¿Tienes agua?' end);
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,18,'island.have.recall.yes-have',case when i<=2 then 'No' else 'si' end) returning result,feedback_note into v_result,v_note;
 if v_result<>'incorrect' or v_note is not null then raise exception 'meaning-bearing distinction accepted';end if;
 end loop;
end $$;
reset role;
select 'All forty teaching-first adaptive routes and meaning safeguards passed' verification;
-- Additional synthetic grammar, remediation and block evidence, all four locales.
set local role authenticated;
do $$
declare u uuid;ad uuid;loc text;run uuid;j integer;ord integer;kind text;v_result text;g text;v_total integer;before_count integer;
 ids text[]:=array['need-water','like-water','want-map','need-help-question']; vals text[];
begin
 for i in 1..4 loop
 u:=('b3000000-0000-4000-8000-00000000000'||i)::uuid;ad:=('b3000000-0000-4000-8000-00000000001'||i)::uuid;loc:=(array['en-GB','en-US','es-ES','es-MX'])[i];
 perform set_config('request.jwt.claim.sub',u::text,true);
 vals:=case when i<=2 then array['I needs water','I would like water please','I want map','wrong'] else array['yo necesita agua','Quisiera agua por favor','Quiero una mapa','wrong'] end;
 insert into public.island_study_runs(adventure_id,phase_id,mode,activity_policy) values(ad,'island.need','practice','adaptive-v1') returning id,total into run,v_total;
 if v_total<>20 then raise exception 'teaching bank changed';end if;
 ord:=0;
 for j in 1..4 loop
 foreach kind in array array['discover','repeat'] loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.need.'||kind||'.'||ids[j],'continue');ord:=ord+1;
 end loop;end loop;
 foreach kind in array array['listen','choose'] loop
 for j in 1..4 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.need.'||kind||'.'||ids[j],ids[j]);ord:=ord+1;
 end loop;end loop;
 for j in 1..4 loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.need.recall.'||ids[j],vals[j]) returning result,grammar_error into v_result,g;
 if j=1 and (v_result<>'incorrect' or g is distinct from 'conjugation') then raise exception 'conjugation not recognised %',loc;end if;
 if j=3 and (v_result<>'incorrect' or g is distinct from 'article') then raise exception 'article not recognised %',loc;end if;
 if j=4 and g is not null then raise exception 'invented category';end if;
 ord:=ord+1;
 end loop;
 if (select total from public.island_study_runs where id=run)<>26 then raise exception 'remediation cap';end if;
 foreach j in array array[1,3] loop
 foreach kind in array array['repeat','choose','recall'] loop
 insert into public.island_study_receipts(id,run_id,ordinal,step_id,answer) values(gen_random_uuid(),run,ord,'island.need.'||kind||'.'||ids[j],case when kind='repeat' then 'continue' when kind='choose' then ids[j] when j=1 then case when i<=2 then 'I need water' else 'Necesito agua' end else case when i<=2 then 'I want a map' else 'Quiero un mapa' end end);ord:=ord+1;
 end loop;end loop;
 if not exists(select 1 from public.island_study_runs where id=run and completed_at is not null and cursor=26) then raise exception 'remediation incomplete';end if;
 select count(*) into before_count from public.locale_phase_approvals where adventure_id=ad;
 begin
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,'need-map','production','test');
 raise exception 'block before model accepted';exception when insufficient_privilege then null;end;
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,'need-map','model','continue') returning result into v_result;
 if v_result<>'ungraded' then raise exception 'model graded';end if;
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,'need-map','production',case when i<=2 then 'I need map' else 'Necesito una mapa' end) returning result,grammar_error into v_result,g;
 if v_result<>'incorrect' or g is distinct from 'article' then raise exception 'block error grade %',loc;end if;
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,'need-map','production',case when i<=2 then 'I need a map' else 'Necesito un mapa' end) returning result into v_result;
 if v_result<>'correct' then raise exception 'block correct grade %',loc;end if;
 if before_count<>(select count(*) from public.locale_phase_approvals where adventure_id=ad) then raise exception 'block unlocked curriculum';end if;
 perform set_config('request.jwt.claim.sub',case when i=1 then 'b3000000-0000-4000-8000-000000000002' else 'b3000000-0000-4000-8000-000000000001' end,true);
 if exists(select 1 from public.island_block_attempts where adventure_id=ad) then raise exception 'foreign block evidence visible';end if;
 end loop;
end $$;
reset role;
do $$ begin if exists(select 1 from public.island_block_attempts where answer is not null) then raise exception 'raw block answers retained';end if;end $$;
select 'Grammar categories, capped remediation, model-first block practice and isolation passed in four locales' verification;
-- Every authored cumulative block is exercised after full route completion.
set local role authenticated;
do $$
declare u uuid;ad uuid;loc text;e record;v_result text;n integer;before_count integer;
begin
 for i in 1..4 loop
 u:=('b3000000-0000-4000-8000-00000000000'||i)::uuid;ad:=('b3000000-0000-4000-8000-00000000001'||i)::uuid;loc:=(array['en-GB','en-US','es-ES','es-MX'])[i];
 perform set_config('request.jwt.claim.sub',u::text,true);
 select count(*) into before_count from public.locale_phase_approvals where adventure_id=ad;
 if before_count<>12 then raise exception 'not all stages approved % %',loc,before_count;end if;
 n:=0;
 for e in select id,model from public.island_block_exercises where target_locale=loc and route_version='0.1.0' order by id loop
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,e.id,'model','continue') returning result into v_result;
 if v_result<>'ungraded' then raise exception 'model grading % %',loc,e.id;end if;
 insert into public.island_block_attempts(adventure_id,target_locale,exercise_id,mode,answer) values(ad,loc,e.id,'production',e.model) returning result into v_result;
 if v_result<>'correct' then raise exception 'invalid canonical answer % %',loc,e.id;end if;
 n:=n+1;
 end loop;
 if n<>43 then raise exception 'missing block bank % %',loc,n;end if;
 if before_count<>(select count(*) from public.locale_phase_approvals where adventure_id=ad) then raise exception 'supplementary exercise approved route';end if;
 end loop;
end $$;
reset role;
select 'All 172 authored combinations graded across four fully completed routes' verification;
rollback;
