-- Locale-specific route, minimum constrained teaching pack, ordered study sessions.
-- Separate from legacy prototype, which stays accessible without changing saved checkpoints.
create table public.curriculum_locale_phases(
 target_locale text not null check(target_locale in ('en-GB','en-US','es-ES','es-MX')),
 phase_id text not null references public.curriculum_phases(id),world_id text not null references public.curriculum_worlds(id),
 route_version text not null,display_order integer not null check(display_order>0),released boolean not null default false,
 requirement_groups jsonb not null check(jsonb_typeof(requirement_groups)='array'),
 phrase_options jsonb not null check(jsonb_typeof(phrase_options)='array' and jsonb_array_length(phrase_options)>0),
 primary key(target_locale,phase_id,route_version),unique(target_locale,world_id,route_version,display_order)
);
insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options) values
('en-GB','island.greet','island','0.1.0',1,true,'[]'::jsonb,'["Hello!","Good morning!","Goodbye!"]'::jsonb),
('en-GB','island.courtesy','island','0.1.0',2,true,'[["island.greet"]]'::jsonb,'["Thank you.","Please.","Excuse me.","I''m sorry."]'::jsonb),
('en-GB','island.name','island','0.1.0',3,true,'[["island.greet"],["island.courtesy"]]'::jsonb,'["My name is Ana.","What''s your name?","Nice to meet you.","And you?"]'::jsonb),
('en-GB','island.repair','island','0.1.0',4,true,'[["island.name"]]'::jsonb,'["I don''t understand.","Can you repeat that, please?","More slowly, please.","What does that mean?"]'::jsonb),
('en-GB','island.state','island','0.1.0',5,false,'[["island.name"],["island.repair"]]'::jsonb,'["How are you?","I''m fine.","I''m tired."]'::jsonb),
('en-GB','island.identify','island','0.1.0',6,false,'[["island.courtesy"]]'::jsonb,'["What''s this?","It''s water.","It''s a map."]'::jsonb),
('en-GB','island.have','island','0.1.0',7,false,'[["island.identify"]]'::jsonb,'["I have a map.","Do you have water?","Yes, I do."]'::jsonb),
('en-GB','island.need','island','0.1.0',8,false,'[["island.have"],["island.courtesy"]]'::jsonb,'["I need water.","I''d like water, please.","I want a map."]'::jsonb),
('en-GB','island.location','island','0.1.0',9,false,'[["island.identify"],["island.need"]]'::jsonb,'["Where is the station?","Here.","There."]'::jsonb),
('en-GB','island.help','island','0.1.0',10,false,'[["island.repair"],["island.need"],["island.location"]]'::jsonb,'["Can you help me?","I need help.","Thank you."]'::jsonb),
('en-GB','island.book','island','0.1.0',11,false,'[["island.greet"],["island.name"],["island.need"],["island.location"]]'::jsonb,'["Hello. My name is Ana. I have a map. I need water. Where is the station?"]'::jsonb),
('en-GB','island.boss','island','0.1.0',12,false,'[["island.greet"],["island.courtesy"],["island.name"],["island.repair"],["island.state"],["island.identify"],["island.have"],["island.need"],["island.location"],["island.help"],["island.book"]]'::jsonb,'["Can you help me?","I need water."]'::jsonb),
('en-US','island.greet','island','0.1.0',1,true,'[]'::jsonb,'["Hello!","Good morning!","Goodbye!"]'::jsonb),
('en-US','island.courtesy','island','0.1.0',2,true,'[["island.greet"]]'::jsonb,'["Thank you.","Please.","Excuse me.","I''m sorry."]'::jsonb),
('en-US','island.name','island','0.1.0',3,true,'[["island.greet"],["island.courtesy"]]'::jsonb,'["My name is Ana.","What''s your name?","Nice to meet you.","And you?"]'::jsonb),
('en-US','island.repair','island','0.1.0',4,true,'[["island.name"]]'::jsonb,'["I don''t understand.","Can you repeat that, please?","More slowly, please.","What does that mean?"]'::jsonb),
('en-US','island.state','island','0.1.0',5,false,'[["island.name"],["island.repair"]]'::jsonb,'["How are you?","I''m fine.","I''m tired."]'::jsonb),
('en-US','island.identify','island','0.1.0',6,false,'[["island.courtesy"]]'::jsonb,'["What''s this?","It''s water.","It''s a map."]'::jsonb),
('en-US','island.have','island','0.1.0',7,false,'[["island.identify"]]'::jsonb,'["I have a map.","Do you have water?","Yes, I do."]'::jsonb),
('en-US','island.need','island','0.1.0',8,false,'[["island.have"],["island.courtesy"]]'::jsonb,'["I need water.","I''d like water, please.","I want a map."]'::jsonb),
('en-US','island.location','island','0.1.0',9,false,'[["island.identify"],["island.need"]]'::jsonb,'["Where is the station?","Here.","There."]'::jsonb),
('en-US','island.help','island','0.1.0',10,false,'[["island.repair"],["island.need"],["island.location"]]'::jsonb,'["Can you help me?","I need help.","Thank you."]'::jsonb),
('en-US','island.book','island','0.1.0',11,false,'[["island.greet"],["island.name"],["island.need"],["island.location"]]'::jsonb,'["Hello. My name is Ana. I have a map. I need water. Where is the station?"]'::jsonb),
('en-US','island.boss','island','0.1.0',12,false,'[["island.greet"],["island.courtesy"],["island.name"],["island.repair"],["island.state"],["island.identify"],["island.have"],["island.need"],["island.location"],["island.help"],["island.book"]]'::jsonb,'["Can you help me?","I need water."]'::jsonb),
('es-ES','island.greet','island','0.1.0',1,true,'[]'::jsonb,'["¡Hola!","¡Buenos días!","¡Adiós!"]'::jsonb),
('es-ES','island.courtesy','island','0.1.0',2,true,'[["island.greet"]]'::jsonb,'["Gracias.","Por favor.","Perdón.","Lo siento."]'::jsonb),
('es-ES','island.name','island','0.1.0',3,true,'[["island.greet"],["island.courtesy"]]'::jsonb,'["Me llamo Ana.","¿Cómo te llamas?","Mucho gusto.","¿Y tú?"]'::jsonb),
('es-ES','island.repair','island','0.1.0',4,true,'[["island.name"]]'::jsonb,'["No entiendo.","¿Puedes repetirlo, por favor?","Más despacio, por favor.","¿Qué significa eso?"]'::jsonb),
('es-ES','island.state','island','0.1.0',5,false,'[["island.name"],["island.repair"]]'::jsonb,'["¿Cómo estás?","Estoy bien.","Estoy cansado/cansada."]'::jsonb),
('es-ES','island.identify','island','0.1.0',6,false,'[["island.courtesy"]]'::jsonb,'["¿Qué es esto?","Es agua.","Es un mapa."]'::jsonb),
('es-ES','island.have','island','0.1.0',7,false,'[["island.identify"]]'::jsonb,'["Tengo un mapa.","¿Tienes agua?","Sí."]'::jsonb),
('es-ES','island.need','island','0.1.0',8,false,'[["island.have"],["island.courtesy"]]'::jsonb,'["Necesito agua.","Quisiera agua, por favor.","Quiero un mapa."]'::jsonb),
('es-ES','island.location','island','0.1.0',9,false,'[["island.identify"],["island.need"]]'::jsonb,'["¿Dónde está la estación?","Aquí.","Allí."]'::jsonb),
('es-ES','island.help','island','0.1.0',10,false,'[["island.repair"],["island.need"],["island.location"]]'::jsonb,'["¿Puedes ayudarme?","Necesito ayuda.","Gracias."]'::jsonb),
('es-ES','island.book','island','0.1.0',11,false,'[["island.greet"],["island.name"],["island.need"],["island.location"]]'::jsonb,'["Hola. Me llamo Ana. Tengo un mapa. Necesito agua. ¿Dónde está la estación?"]'::jsonb),
('es-ES','island.boss','island','0.1.0',12,false,'[["island.greet"],["island.courtesy"],["island.name"],["island.repair"],["island.state"],["island.identify"],["island.have"],["island.need"],["island.location"],["island.help"],["island.book"]]'::jsonb,'["¿Puedes ayudarme?","Necesito agua."]'::jsonb),
('es-MX','island.greet','island','0.1.0',1,true,'[]'::jsonb,'["¡Hola!","¡Buenos días!","¡Adiós!"]'::jsonb),
('es-MX','island.courtesy','island','0.1.0',2,true,'[["island.greet"]]'::jsonb,'["Gracias.","Por favor.","Perdón.","Lo siento."]'::jsonb),
('es-MX','island.name','island','0.1.0',3,true,'[["island.greet"],["island.courtesy"]]'::jsonb,'["Me llamo Ana.","¿Cómo te llamas?","Mucho gusto.","¿Y tú?"]'::jsonb),
('es-MX','island.repair','island','0.1.0',4,true,'[["island.name"]]'::jsonb,'["No entiendo.","¿Puedes repetirlo, por favor?","Más despacio, por favor.","¿Qué significa eso?"]'::jsonb),
('es-MX','island.state','island','0.1.0',5,false,'[["island.name"],["island.repair"]]'::jsonb,'["¿Cómo estás?","Estoy bien.","Estoy cansado/cansada."]'::jsonb),
('es-MX','island.identify','island','0.1.0',6,false,'[["island.courtesy"]]'::jsonb,'["¿Qué es esto?","Es agua.","Es un mapa."]'::jsonb),
('es-MX','island.have','island','0.1.0',7,false,'[["island.identify"]]'::jsonb,'["Tengo un mapa.","¿Tienes agua?","Sí."]'::jsonb),
('es-MX','island.need','island','0.1.0',8,false,'[["island.have"],["island.courtesy"]]'::jsonb,'["Necesito agua.","Quisiera agua, por favor.","Quiero un mapa."]'::jsonb),
('es-MX','island.location','island','0.1.0',9,false,'[["island.identify"],["island.need"]]'::jsonb,'["¿Dónde está la estación?","Aquí.","Allí."]'::jsonb),
('es-MX','island.help','island','0.1.0',10,false,'[["island.repair"],["island.need"],["island.location"]]'::jsonb,'["¿Puedes ayudarme?","Necesito ayuda.","Gracias."]'::jsonb),
('es-MX','island.book','island','0.1.0',11,false,'[["island.greet"],["island.name"],["island.need"],["island.location"]]'::jsonb,'["Hola. Me llamo Ana. Tengo un mapa. Necesito agua. ¿Dónde está la estación?"]'::jsonb),
('es-MX','island.boss','island','0.1.0',12,false,'[["island.greet"],["island.courtesy"],["island.name"],["island.repair"],["island.state"],["island.identify"],["island.have"],["island.need"],["island.location"],["island.help"],["island.book"]]'::jsonb,'["¿Puedes ayudarme?","Necesito agua."]'::jsonb);
alter table public.curriculum_locale_phases enable row level security;
revoke all on public.curriculum_locale_phases from public,anon,authenticated;
grant select on public.curriculum_locale_phases to authenticated;
create policy "read locale curriculum" on public.curriculum_locale_phases for select to authenticated using(true);

create table public.world_teaching_packs(
 request_id uuid primary key,user_id uuid not null default auth.uid(),adventure_id uuid not null,
 world_id text not null references public.curriculum_worlds(id),target_locale text not null,curriculum_version text not null,
 pack_revision integer not null check(pack_revision=1),slots jsonb not null,created_at timestamptz not null default now(),
 unique(adventure_id,world_id,target_locale,curriculum_version),
 foreign key(request_id,user_id) references public.world_pack_requests(id,user_id) on delete cascade,
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.world_teaching_packs enable row level security;
revoke all on public.world_teaching_packs from public,anon,authenticated;
grant select on public.world_teaching_packs to authenticated;
grant insert(request_id,slots) on public.world_teaching_packs to authenticated;
create policy "owner reads teaching pack" on public.world_teaching_packs for select to authenticated using ((select auth.uid())=user_id);
create policy "owner imports teaching pack" on public.world_teaching_packs for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.validate_teaching_pack() returns trigger language plpgsql security definer set search_path='' as $$
declare req record;v_route record;v_slot jsonb;v_latest uuid;v_locale text;v_count integer;v_version text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select * into req from public.world_pack_requests where id=new.request_id and user_id=auth.uid();
 if not found or req.world_id<>'island' then raise exception 'request unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=req.adventure_id and user_id=auth.uid() for update;
 if not found or v_locale<>req.target_locale then raise exception 'stale locale' using errcode='42501';end if;
 select curriculum_version into v_version from public.curriculum_worlds where id=req.world_id and enabled;
 if not found or v_version<>req.curriculum_version then raise exception 'stale version' using errcode='42501';end if;
 select id into v_latest from public.world_pack_requests where adventure_id=req.adventure_id and user_id=auth.uid() and world_id=req.world_id and target_locale=req.target_locale and curriculum_version=req.curriculum_version order by created_at desc,id desc limit 1;
 if v_latest is distinct from req.id then raise exception 'superseded request' using errcode='22023';end if;
 if jsonb_typeof(new.slots) is distinct from 'object' or octet_length(new.slots::text)>16000 then raise exception 'bad pack' using errcode='22023';end if;
 select count(*) into v_count from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version;
 if v_count=0 or (select count(*) from jsonb_object_keys(new.slots))<>v_count then raise exception 'incomplete pack' using errcode='22023';end if;
 for v_route in select * from public.curriculum_locale_phases where target_locale=req.target_locale and world_id=req.world_id and route_version=req.curriculum_version loop
  v_slot:=new.slots->v_route.phase_id;
  if jsonb_typeof(v_slot) is distinct from 'object' then raise exception 'missing slot' using errcode='22023';end if;
  if (select count(*) from jsonb_object_keys(v_slot))<>2 or jsonb_typeof(v_slot->'context') is distinct from 'string' or jsonb_typeof(v_slot->'phrase') is distinct from 'string' or not coalesce(v_slot->>'context' in ('community','travel','work','study','daily_life','culture'),false) or not (v_route.phrase_options ? (v_slot->>'phrase')) then raise exception 'invalid teaching slot' using errcode='22023';end if;
 end loop;
 new.adventure_id:=req.adventure_id;new.world_id:=req.world_id;new.target_locale:=req.target_locale;new.curriculum_version:=req.curriculum_version;new.pack_revision:=1;
 insert into public.world_pack_approvals(adventure_id,user_id,world_id,curriculum_version,target_locale,pack_revision)
 values(new.adventure_id,new.user_id,new.world_id,new.curriculum_version,new.target_locale,1);
 return new;
end $$;
revoke all on function lexorune_private.validate_teaching_pack() from public,anon,authenticated;
create trigger validate_teaching_pack before insert on public.world_teaching_packs for each row execute function lexorune_private.validate_teaching_pack();

create table public.locale_phase_approvals(
 adventure_id uuid not null,user_id uuid not null,phase_id text not null,target_locale text not null,route_version text not null,
 transfer_at timestamptz not null default now(),retained_at timestamptz,
 primary key(adventure_id,phase_id,target_locale,route_version),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(target_locale,phase_id,route_version) references public.curriculum_locale_phases(target_locale,phase_id,route_version)
);
alter table public.locale_phase_approvals enable row level security;
revoke all on public.locale_phase_approvals from public,anon,authenticated;
grant select on public.locale_phase_approvals to authenticated;
create policy "owner reads locale approval" on public.locale_phase_approvals for select to authenticated using ((select auth.uid())=user_id);
create function public.lexorune_locale_route(p_adventure_id uuid)
returns table(phase_id text,display_order integer,requirement_groups jsonb,state text)
language sql stable security invoker set search_path='' as $$
 select r.phase_id,r.display_order,r.requirement_groups,case
 when not w.enabled or not r.released then 'preparing'
 when not exists(select 1 from public.world_teaching_packs p join public.world_pack_approvals pa on pa.adventure_id=p.adventure_id and pa.world_id=p.world_id and pa.target_locale=p.target_locale and pa.curriculum_version=p.curriculum_version and pa.pack_revision=p.pack_revision where p.adventure_id=ad.id and p.world_id=r.world_id and p.target_locale=ad.target_locale and p.curriculum_version=r.route_version) then 'locked'
 when exists(select 1 from public.world_prerequisites e join public.curriculum_worlds prior on prior.id=e.prerequisite_id where e.world_id=r.world_id and not exists(select 1 from public.world_approvals wa where wa.adventure_id=ad.id and wa.world_id=prior.id and wa.curriculum_version=prior.curriculum_version)) then 'locked'
 when exists(select 1 from jsonb_array_elements(r.requirement_groups) g(group_value) where not exists(
  select 1 from jsonb_array_elements_text(g.group_value) m(member_id) join public.locale_phase_approvals a on a.adventure_id=ad.id and a.phase_id=m.member_id and a.target_locale=ad.target_locale and a.route_version=r.route_version)) then 'locked'
 when exists(select 1 from public.locale_phase_approvals a where a.adventure_id=ad.id and a.phase_id=r.phase_id and a.target_locale=ad.target_locale and a.route_version=r.route_version) then 'approved'
 else 'available' end
 from public.adventures ad join public.curriculum_locale_phases r on r.target_locale=ad.target_locale join public.curriculum_worlds w on w.id=r.world_id and w.curriculum_version=r.route_version
 where ad.id=p_adventure_id and ad.user_id=(select auth.uid()) order by r.display_order;
$$;
revoke all on function public.lexorune_locale_route(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_locale_route(uuid) to authenticated;

create table lexorune_private.island_activity_keys(
 phase_id text not null,mode text not null,ordinal integer not null,step_id text not null,kind text not null,answers_en jsonb not null,answers_es jsonb not null,
 primary key(phase_id,mode,ordinal)
);
alter table lexorune_private.island_activity_keys enable row level security;
revoke all on lexorune_private.island_activity_keys from public,anon,authenticated;
insert into lexorune_private.island_activity_keys(phase_id,mode,ordinal,step_id,kind,answers_en,answers_es) values
('island.greet','practice',0,'island.greet.discover.hello','discover','["hello"]'::jsonb,'["hello"]'::jsonb),
('island.greet','practice',1,'island.greet.repeat.hello','repeat','["hello"]'::jsonb,'["hello"]'::jsonb),
('island.greet','practice',2,'island.greet.discover.morning','discover','["morning"]'::jsonb,'["morning"]'::jsonb),
('island.greet','practice',3,'island.greet.repeat.morning','repeat','["morning"]'::jsonb,'["morning"]'::jsonb),
('island.greet','practice',4,'island.greet.discover.bye','discover','["bye"]'::jsonb,'["bye"]'::jsonb),
('island.greet','practice',5,'island.greet.repeat.bye','repeat','["bye"]'::jsonb,'["bye"]'::jsonb),
('island.greet','practice',6,'island.greet.listen.hello','listen','["hello"]'::jsonb,'["hello"]'::jsonb),
('island.greet','practice',7,'island.greet.listen.morning','listen','["morning"]'::jsonb,'["morning"]'::jsonb),
('island.greet','practice',8,'island.greet.listen.bye','listen','["bye"]'::jsonb,'["bye"]'::jsonb),
('island.greet','practice',9,'island.greet.choose.hello','choose','["hello"]'::jsonb,'["hello"]'::jsonb),
('island.greet','practice',10,'island.greet.choose.morning','choose','["morning"]'::jsonb,'["morning"]'::jsonb),
('island.greet','practice',11,'island.greet.choose.bye','choose','["bye"]'::jsonb,'["bye"]'::jsonb),
('island.greet','practice',12,'island.greet.recall.hello','recall','["hello","hi"]'::jsonb,'["hola"]'::jsonb),
('island.greet','practice',13,'island.greet.recall.morning','recall','["good morning"]'::jsonb,'["buenos días"]'::jsonb),
('island.greet','practice',14,'island.greet.recall.bye','recall','["goodbye","bye","good bye","bye bye"]'::jsonb,'["adiós","hasta luego","chao","chau"]'::jsonb),
('island.greet','transfer',0,'island.greet.transfer.bye','recall','["goodbye","bye","good bye","bye bye"]'::jsonb,'["adiós","hasta luego","chao","chau"]'::jsonb),
('island.greet','transfer',1,'island.greet.transfer.morning','recall','["good morning"]'::jsonb,'["buenos días"]'::jsonb),
('island.greet','transfer',2,'island.greet.transfer.hello','recall','["hello","hi"]'::jsonb,'["hola"]'::jsonb),
('island.greet','retention',0,'island.greet.retention.morning','recall','["good morning"]'::jsonb,'["buenos días"]'::jsonb),
('island.greet','retention',1,'island.greet.retention.bye','recall','["goodbye","bye","good bye","bye bye"]'::jsonb,'["adiós","hasta luego","chao","chau"]'::jsonb),
('island.greet','retention',2,'island.greet.retention.hello','recall','["hello","hi"]'::jsonb,'["hola"]'::jsonb),
('island.courtesy','practice',0,'island.courtesy.discover.thanks','discover','["thanks"]'::jsonb,'["thanks"]'::jsonb),
('island.courtesy','practice',1,'island.courtesy.repeat.thanks','repeat','["thanks"]'::jsonb,'["thanks"]'::jsonb),
('island.courtesy','practice',2,'island.courtesy.discover.please','discover','["please"]'::jsonb,'["please"]'::jsonb),
('island.courtesy','practice',3,'island.courtesy.repeat.please','repeat','["please"]'::jsonb,'["please"]'::jsonb),
('island.courtesy','practice',4,'island.courtesy.discover.excuse','discover','["excuse"]'::jsonb,'["excuse"]'::jsonb),
('island.courtesy','practice',5,'island.courtesy.repeat.excuse','repeat','["excuse"]'::jsonb,'["excuse"]'::jsonb),
('island.courtesy','practice',6,'island.courtesy.discover.sorry','discover','["sorry"]'::jsonb,'["sorry"]'::jsonb),
('island.courtesy','practice',7,'island.courtesy.repeat.sorry','repeat','["sorry"]'::jsonb,'["sorry"]'::jsonb),
('island.courtesy','practice',8,'island.courtesy.listen.thanks','listen','["thanks"]'::jsonb,'["thanks"]'::jsonb),
('island.courtesy','practice',9,'island.courtesy.listen.please','listen','["please"]'::jsonb,'["please"]'::jsonb),
('island.courtesy','practice',10,'island.courtesy.listen.excuse','listen','["excuse"]'::jsonb,'["excuse"]'::jsonb),
('island.courtesy','practice',11,'island.courtesy.listen.sorry','listen','["sorry"]'::jsonb,'["sorry"]'::jsonb),
('island.courtesy','practice',12,'island.courtesy.choose.thanks','choose','["thanks"]'::jsonb,'["thanks"]'::jsonb),
('island.courtesy','practice',13,'island.courtesy.choose.please','choose','["please"]'::jsonb,'["please"]'::jsonb),
('island.courtesy','practice',14,'island.courtesy.choose.excuse','choose','["excuse"]'::jsonb,'["excuse"]'::jsonb),
('island.courtesy','practice',15,'island.courtesy.choose.sorry','choose','["sorry"]'::jsonb,'["sorry"]'::jsonb),
('island.courtesy','practice',16,'island.courtesy.recall.thanks','recall','["thank you","thanks","thank you very much"]'::jsonb,'["gracias","muchas gracias"]'::jsonb),
('island.courtesy','practice',17,'island.courtesy.recall.please','recall','["please"]'::jsonb,'["por favor"]'::jsonb),
('island.courtesy','practice',18,'island.courtesy.recall.excuse','recall','["excuse me"]'::jsonb,'["perdón","disculpe","perdone","con permiso"]'::jsonb),
('island.courtesy','practice',19,'island.courtesy.recall.sorry','recall','["i''m sorry","sorry","i am sorry"]'::jsonb,'["lo siento","perdón","disculpa"]'::jsonb),
('island.courtesy','transfer',0,'island.courtesy.transfer.sorry','recall','["i''m sorry","sorry","i am sorry"]'::jsonb,'["lo siento","perdón","disculpa"]'::jsonb),
('island.courtesy','transfer',1,'island.courtesy.transfer.excuse','recall','["excuse me"]'::jsonb,'["perdón","disculpe","perdone","con permiso"]'::jsonb),
('island.courtesy','transfer',2,'island.courtesy.transfer.please','recall','["please"]'::jsonb,'["por favor"]'::jsonb),
('island.courtesy','transfer',3,'island.courtesy.transfer.thanks','recall','["thank you","thanks","thank you very much"]'::jsonb,'["gracias","muchas gracias"]'::jsonb),
('island.courtesy','retention',0,'island.courtesy.retention.please','recall','["please"]'::jsonb,'["por favor"]'::jsonb),
('island.courtesy','retention',1,'island.courtesy.retention.excuse','recall','["excuse me"]'::jsonb,'["perdón","disculpe","perdone","con permiso"]'::jsonb),
('island.courtesy','retention',2,'island.courtesy.retention.sorry','recall','["i''m sorry","sorry","i am sorry"]'::jsonb,'["lo siento","perdón","disculpa"]'::jsonb),
('island.courtesy','retention',3,'island.courtesy.retention.thanks','recall','["thank you","thanks","thank you very much"]'::jsonb,'["gracias","muchas gracias"]'::jsonb),
('island.name','practice',0,'island.name.discover.my-name','discover','["my-name"]'::jsonb,'["my-name"]'::jsonb),
('island.name','practice',1,'island.name.repeat.my-name','repeat','["my-name"]'::jsonb,'["my-name"]'::jsonb),
('island.name','practice',2,'island.name.discover.your-name','discover','["your-name"]'::jsonb,'["your-name"]'::jsonb),
('island.name','practice',3,'island.name.repeat.your-name','repeat','["your-name"]'::jsonb,'["your-name"]'::jsonb),
('island.name','practice',4,'island.name.discover.meet','discover','["meet"]'::jsonb,'["meet"]'::jsonb),
('island.name','practice',5,'island.name.repeat.meet','repeat','["meet"]'::jsonb,'["meet"]'::jsonb),
('island.name','practice',6,'island.name.discover.and-you','discover','["and-you"]'::jsonb,'["and-you"]'::jsonb),
('island.name','practice',7,'island.name.repeat.and-you','repeat','["and-you"]'::jsonb,'["and-you"]'::jsonb),
('island.name','practice',8,'island.name.listen.my-name','listen','["my-name"]'::jsonb,'["my-name"]'::jsonb),
('island.name','practice',9,'island.name.listen.your-name','listen','["your-name"]'::jsonb,'["your-name"]'::jsonb),
('island.name','practice',10,'island.name.listen.meet','listen','["meet"]'::jsonb,'["meet"]'::jsonb),
('island.name','practice',11,'island.name.listen.and-you','listen','["and-you"]'::jsonb,'["and-you"]'::jsonb),
('island.name','practice',12,'island.name.choose.my-name','choose','["my-name"]'::jsonb,'["my-name"]'::jsonb),
('island.name','practice',13,'island.name.choose.your-name','choose','["your-name"]'::jsonb,'["your-name"]'::jsonb),
('island.name','practice',14,'island.name.choose.meet','choose','["meet"]'::jsonb,'["meet"]'::jsonb),
('island.name','practice',15,'island.name.choose.and-you','choose','["and-you"]'::jsonb,'["and-you"]'::jsonb),
('island.name','practice',16,'island.name.recall.my-name','recall','["my name is ana","i''m ana","i am ana"]'::jsonb,'["me llamo ana","soy ana","mi nombre es ana"]'::jsonb),
('island.name','practice',17,'island.name.recall.your-name','recall','["what''s your name","what is your name"]'::jsonb,'["cómo te llamas","cuál es tu nombre","cómo se llama usted","cómo se llama"]'::jsonb),
('island.name','practice',18,'island.name.recall.meet','recall','["nice to meet you","pleased to meet you"]'::jsonb,'["mucho gusto","encantado","encantada","un placer"]'::jsonb),
('island.name','practice',19,'island.name.recall.and-you','recall','["and you","what about you"]'::jsonb,'["y tú","y usted"]'::jsonb),
('island.name','transfer',0,'island.name.transfer.and-you','recall','["and you","what about you"]'::jsonb,'["y tú","y usted"]'::jsonb),
('island.name','transfer',1,'island.name.transfer.meet','recall','["nice to meet you","pleased to meet you"]'::jsonb,'["mucho gusto","encantado","encantada","un placer"]'::jsonb),
('island.name','transfer',2,'island.name.transfer.your-name','recall','["what''s your name","what is your name"]'::jsonb,'["cómo te llamas","cuál es tu nombre","cómo se llama usted","cómo se llama"]'::jsonb),
('island.name','transfer',3,'island.name.transfer.my-name','recall','["my name is ana","i''m ana","i am ana"]'::jsonb,'["me llamo ana","soy ana","mi nombre es ana"]'::jsonb),
('island.name','retention',0,'island.name.retention.your-name','recall','["what''s your name","what is your name"]'::jsonb,'["cómo te llamas","cuál es tu nombre","cómo se llama usted","cómo se llama"]'::jsonb),
('island.name','retention',1,'island.name.retention.meet','recall','["nice to meet you","pleased to meet you"]'::jsonb,'["mucho gusto","encantado","encantada","un placer"]'::jsonb),
('island.name','retention',2,'island.name.retention.and-you','recall','["and you","what about you"]'::jsonb,'["y tú","y usted"]'::jsonb),
('island.name','retention',3,'island.name.retention.my-name','recall','["my name is ana","i''m ana","i am ana"]'::jsonb,'["me llamo ana","soy ana","mi nombre es ana"]'::jsonb),
('island.repair','practice',0,'island.repair.discover.understand','discover','["understand"]'::jsonb,'["understand"]'::jsonb),
('island.repair','practice',1,'island.repair.repeat.understand','repeat','["understand"]'::jsonb,'["understand"]'::jsonb),
('island.repair','practice',2,'island.repair.discover.repeat','discover','["repeat"]'::jsonb,'["repeat"]'::jsonb),
('island.repair','practice',3,'island.repair.repeat.repeat','repeat','["repeat"]'::jsonb,'["repeat"]'::jsonb),
('island.repair','practice',4,'island.repair.discover.slowly','discover','["slowly"]'::jsonb,'["slowly"]'::jsonb),
('island.repair','practice',5,'island.repair.repeat.slowly','repeat','["slowly"]'::jsonb,'["slowly"]'::jsonb),
('island.repair','practice',6,'island.repair.discover.meaning','discover','["meaning"]'::jsonb,'["meaning"]'::jsonb),
('island.repair','practice',7,'island.repair.repeat.meaning','repeat','["meaning"]'::jsonb,'["meaning"]'::jsonb),
('island.repair','practice',8,'island.repair.listen.understand','listen','["understand"]'::jsonb,'["understand"]'::jsonb),
('island.repair','practice',9,'island.repair.listen.repeat','listen','["repeat"]'::jsonb,'["repeat"]'::jsonb),
('island.repair','practice',10,'island.repair.listen.slowly','listen','["slowly"]'::jsonb,'["slowly"]'::jsonb),
('island.repair','practice',11,'island.repair.listen.meaning','listen','["meaning"]'::jsonb,'["meaning"]'::jsonb),
('island.repair','practice',12,'island.repair.choose.understand','choose','["understand"]'::jsonb,'["understand"]'::jsonb),
('island.repair','practice',13,'island.repair.choose.repeat','choose','["repeat"]'::jsonb,'["repeat"]'::jsonb),
('island.repair','practice',14,'island.repair.choose.slowly','choose','["slowly"]'::jsonb,'["slowly"]'::jsonb),
('island.repair','practice',15,'island.repair.choose.meaning','choose','["meaning"]'::jsonb,'["meaning"]'::jsonb),
('island.repair','practice',16,'island.repair.recall.understand','recall','["i don''t understand","i do not understand"]'::jsonb,'["no entiendo","no comprendo"]'::jsonb),
('island.repair','practice',17,'island.repair.recall.repeat','recall','["can you repeat that please","could you repeat that please","can you repeat please","could you repeat it please","can you repeat it please"]'::jsonb,'["puedes repetirlo por favor","puede repetirlo por favor","puedes repetir por favor","puede repetir por favor"]'::jsonb),
('island.repair','practice',18,'island.repair.recall.slowly','recall','["more slowly please","slowly please","speak more slowly please"]'::jsonb,'["más despacio por favor","más lento por favor","habla más despacio por favor","hable más despacio por favor"]'::jsonb),
('island.repair','practice',19,'island.repair.recall.meaning','recall','["what does that mean","what does it mean"]'::jsonb,'["qué significa eso","qué significa","qué quiere decir eso"]'::jsonb),
('island.repair','transfer',0,'island.repair.transfer.meaning','recall','["what does that mean","what does it mean"]'::jsonb,'["qué significa eso","qué significa","qué quiere decir eso"]'::jsonb),
('island.repair','transfer',1,'island.repair.transfer.slowly','recall','["more slowly please","slowly please","speak more slowly please"]'::jsonb,'["más despacio por favor","más lento por favor","habla más despacio por favor","hable más despacio por favor"]'::jsonb),
('island.repair','transfer',2,'island.repair.transfer.repeat','recall','["can you repeat that please","could you repeat that please","can you repeat please","could you repeat it please","can you repeat it please"]'::jsonb,'["puedes repetirlo por favor","puede repetirlo por favor","puedes repetir por favor","puede repetir por favor"]'::jsonb),
('island.repair','transfer',3,'island.repair.transfer.understand','recall','["i don''t understand","i do not understand"]'::jsonb,'["no entiendo","no comprendo"]'::jsonb),
('island.repair','retention',0,'island.repair.retention.repeat','recall','["can you repeat that please","could you repeat that please","can you repeat please","could you repeat it please","can you repeat it please"]'::jsonb,'["puedes repetirlo por favor","puede repetirlo por favor","puedes repetir por favor","puede repetir por favor"]'::jsonb),
('island.repair','retention',1,'island.repair.retention.slowly','recall','["more slowly please","slowly please","speak more slowly please"]'::jsonb,'["más despacio por favor","más lento por favor","habla más despacio por favor","hable más despacio por favor"]'::jsonb),
('island.repair','retention',2,'island.repair.retention.meaning','recall','["what does that mean","what does it mean"]'::jsonb,'["qué significa eso","qué significa","qué quiere decir eso"]'::jsonb),
('island.repair','retention',3,'island.repair.retention.understand','recall','["i don''t understand","i do not understand"]'::jsonb,'["no entiendo","no comprendo"]'::jsonb);
create table public.island_study_runs(
 id uuid primary key default gen_random_uuid(),adventure_id uuid not null,user_id uuid not null default auth.uid(),
 phase_id text not null,target_locale text not null,route_version text not null,mode text not null check(mode in ('practice','transfer','retention')),
 cursor integer not null default 0 check(cursor>=0),total integer not null check(total>0),correct integer not null default 0 check(correct>=0),
 created_at timestamptz not null default now(),completed_at timestamptz,passed boolean,
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(target_locale,phase_id,route_version) references public.curriculum_locale_phases(target_locale,phase_id,route_version),
 unique(id,user_id)
);
create unique index island_one_open_run on public.island_study_runs(adventure_id,phase_id,target_locale,route_version,mode) where completed_at is null;
create index island_runs_owner_idx on public.island_study_runs(user_id,adventure_id);
alter table public.island_study_runs enable row level security;
revoke all on public.island_study_runs from public,anon,authenticated;
grant select on public.island_study_runs to authenticated;
grant insert(adventure_id,phase_id,mode) on public.island_study_runs to authenticated;
create policy "owner reads study runs" on public.island_study_runs for select to authenticated using ((select auth.uid())=user_id);
create policy "owner creates study runs" on public.island_study_runs for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.start_island_run() returns trigger language plpgsql security definer set search_path='' as $$
declare v_locale text;v_version text;v_transfer timestamptz;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=new.adventure_id and user_id=auth.uid() for update;
 if not found or not exists(select 1 from public.lexorune_locale_route(new.adventure_id) r where r.phase_id=new.phase_id and r.state in ('available','approved')) then raise exception 'phase unavailable' using errcode='42501';end if;
 select curriculum_version into v_version from public.curriculum_worlds where id='island';
 new.target_locale:=v_locale;new.route_version:=v_version;
 select count(*) into new.total from lexorune_private.island_activity_keys where phase_id=new.phase_id and mode=new.mode;
 if new.total=0 then raise exception 'mode unavailable' using errcode='22023';end if;
 if new.mode='transfer' and not exists(select 1 from public.island_study_runs where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version and mode='practice' and completed_at is not null) then raise exception 'practice required' using errcode='42501';end if;
 if new.mode='retention' then
 select transfer_at into v_transfer from public.locale_phase_approvals where adventure_id=new.adventure_id and phase_id=new.phase_id and target_locale=v_locale and route_version=v_version;
 if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;
 end if;
 return new;
end $$;
revoke all on function lexorune_private.start_island_run() from public,anon,authenticated;
create trigger start_island_run before insert on public.island_study_runs for each row execute function lexorune_private.start_island_run();
create table public.island_study_receipts(
 id uuid primary key,run_id uuid not null,user_id uuid not null default auth.uid(),ordinal integer not null check(ordinal>=0),
 step_id text not null,answer text check(answer is null),result text not null check(result in ('correct','incorrect','ungraded')),
 created_at timestamptz not null default now(),unique(run_id,ordinal),
 foreign key(run_id,user_id) references public.island_study_runs(id,user_id) on delete cascade
);
alter table public.island_study_receipts enable row level security;
revoke all on public.island_study_receipts from public,anon,authenticated;
grant select(id,run_id,ordinal,step_id,result,created_at) on public.island_study_receipts to authenticated;
grant insert(id,run_id,ordinal,step_id,answer) on public.island_study_receipts to authenticated;
create policy "owner reads study receipts" on public.island_study_receipts for select to authenticated using ((select auth.uid())=user_id);
create policy "owner records study receipts" on public.island_study_receipts for insert to authenticated with check ((select auth.uid())=user_id);
create function lexorune_private.grade_island_receipt() returns trigger language plpgsql security definer set search_path='' as $$
declare v_run record;v_key record;v_answer text;v_locale text;v_adventure uuid;v_correct integer;v_pass boolean;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501';end if;
 select adventure_id into v_adventure from public.island_study_runs where id=new.run_id and user_id=auth.uid();
 if not found then raise exception 'run unavailable' using errcode='42501';end if;
 select target_locale into v_locale from public.adventures where id=v_adventure and user_id=auth.uid() for update;
 if not found then raise exception 'adventure unavailable' using errcode='42501';end if;
 select * into v_run from public.island_study_runs where id=new.run_id and user_id=auth.uid() for update;
 if v_run.completed_at is not null or v_run.target_locale<>v_locale or v_run.cursor<>new.ordinal or not exists(select 1 from public.lexorune_locale_route(v_adventure) r where r.phase_id=v_run.phase_id and r.state in ('available','approved')) then raise exception 'stale or unavailable activity' using errcode='22023';end if;
 select * into v_key from lexorune_private.island_activity_keys where phase_id=v_run.phase_id and mode=v_run.mode and ordinal=new.ordinal and step_id=new.step_id;
 if not found or new.answer is null or length(new.answer)>120 then raise exception 'invalid activity' using errcode='22023';end if;
 if v_key.kind in ('discover','repeat') then
  if new.answer not in ('continue','skip') then raise exception 'invalid self report' using errcode='22023';end if;
  new.result:='ungraded';
 else
  v_answer:=btrim(regexp_replace(regexp_replace(lower(replace(replace(normalize(new.answer,NFC),'’',''''),'‘','''')),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
  if v_answer='' then raise exception 'empty answer' using errcode='22023';end if;
  new.result:=case when (case when v_locale like 'es-%' then v_key.answers_es else v_key.answers_en end) ? v_answer then 'correct' else 'incorrect' end;
 end if;
 new.answer:=null;v_correct:=v_run.correct+case when new.result='correct' then 1 else 0 end;
 if v_run.cursor+1=v_run.total then
  v_pass:=v_run.mode<>'practice' and v_correct=v_run.total;
  update public.island_study_runs set cursor=v_run.total,correct=v_correct,completed_at=now(),passed=v_pass where id=v_run.id;
  if v_pass and v_run.mode='transfer' then
   insert into public.locale_phase_approvals(adventure_id,user_id,phase_id,target_locale,route_version) values(v_run.adventure_id,v_run.user_id,v_run.phase_id,v_run.target_locale,v_run.route_version) on conflict do nothing;
  elsif v_pass and v_run.mode='retention' then
   update public.locale_phase_approvals set retained_at=now() where adventure_id=v_run.adventure_id and phase_id=v_run.phase_id and target_locale=v_run.target_locale and route_version=v_run.route_version;
  end if;
 else update public.island_study_runs set cursor=v_run.cursor+1,correct=v_correct where id=v_run.id;end if;
 return new;
end $$;
revoke all on function lexorune_private.grade_island_receipt() from public,anon,authenticated;
create trigger grade_island_receipt before insert on public.island_study_receipts for each row execute function lexorune_private.grade_island_receipt();
comment on table public.locale_phase_approvals is 'Initial written contextual transfer unlock only, not CEFR mastery. Delayed written retention tracked separately; voice/listening not established by these receipts.';
