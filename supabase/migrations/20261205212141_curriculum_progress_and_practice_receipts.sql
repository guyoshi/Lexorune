-- Additive foundation. Existing checkpoints remain untrusted practice drafts.
create table public.curriculum_worlds (
 id text primary key, chapter_id text not null, title text not null, curriculum_version text not null default '0.1.0', enabled boolean not null default false
);
create table public.curriculum_phases (
 id text primary key, world_id text not null references public.curriculum_worlds(id), title text not null, display_order integer not null check(display_order>0), curriculum_version text not null default '0.1.0', enabled boolean not null default false, unique(world_id,display_order)
);
create table public.phase_prerequisites (
 phase_id text not null references public.curriculum_phases(id), prerequisite_id text not null references public.curriculum_phases(id), primary key(phase_id,prerequisite_id), check(phase_id<>prerequisite_id)
);
create table public.curriculum_missions (
 id text not null, content_version integer not null check(content_version>0), phase_id text not null references public.curriculum_phases(id), enabled boolean not null default false, primary key(id,content_version)
);
insert into public.curriculum_worlds(id,chapter_id,title,enabled) values
('island','pre-a1','Ilha das Primeiras Palavras',true),
('village','a1','Vila das Conexões',false),
('forest','a1','Floresta da Rotina',false),
('city','a1','Cidade das Possibilidades',false),
('desert','a1','Deserto dos Exploradores',false),
('mountains','a2','Montanhas do Tempo',false),
('future','a2','Portal do Amanhã',false),
('ocean','a2','Oceano das Conversas',false),
('kingdom','a2','Reino da Independência',false),
('crossroads','b1','Vale dos Caminhos',false),
('ruins','b1','Ruínas das Memórias',false),
('harbour','b1','Porto dos Encontros',false),
('workshop','b2','Cidade das Invenções',false),
('debate','b2','Ilhas do Debate',false),
('observatory','b2','Observatório das Ideias',false),
('library','c1','Biblioteca dos Ecos',false),
('diplomacy','c1','Cidadela dos Acordos',false),
('atelier','c1','Ateliê das Vozes',false),
('labyrinth','c2','Labirinto dos Sentidos',false),
('constellations','c2','Mar das Constelações',false),
('horizon','c2','Horizonte Infinito',false);
insert into public.curriculum_phases(id,world_id,title,display_order,enabled) values
('island.greet','island','Cumprimentar e despedir-se',1,true),
('island.courtesy','island','Agradecer e pedir licença',2,false),
('island.name','island','Dizer e perguntar o nome',3,false),
('island.repair','island','Pedir repetição e dizer que não entendeu',4,false),
('island.state','island','Dizer como está',5,false),
('island.identify','island','Identificar algo',6,false),
('island.have','island','Dizer o que tem e perguntar',7,false),
('island.need','island','Expressar necessidade e vontade',8,false),
('island.location','island','Perguntar onde fica algo',9,false),
('island.help','island','Pedir ajuda',10,false),
('island.book','island','Ler uma história curta',11,false),
('island.boss','island','Encontro com o Guardião do Porto',12,false);
insert into public.phase_prerequisites(phase_id,prerequisite_id) values
('island.courtesy','island.greet'),
('island.name','island.greet'),
('island.name','island.courtesy'),
('island.repair','island.name'),
('island.state','island.name'),
('island.state','island.repair'),
('island.identify','island.courtesy'),
('island.have','island.identify'),
('island.need','island.have'),
('island.need','island.courtesy'),
('island.location','island.identify'),
('island.location','island.need'),
('island.help','island.repair'),
('island.help','island.need'),
('island.help','island.location'),
('island.book','island.greet'),
('island.book','island.name'),
('island.book','island.need'),
('island.book','island.location'),
('island.boss','island.greet'),
('island.boss','island.courtesy'),
('island.boss','island.name'),
('island.boss','island.repair'),
('island.boss','island.state'),
('island.boss','island.identify'),
('island.boss','island.have'),
('island.boss','island.need'),
('island.boss','island.location'),
('island.boss','island.help'),
('island.boss','island.book');
insert into public.curriculum_missions(id,content_version,phase_id,enabled) values ('island.greet.core',1,'island.greet',true);
alter table public.curriculum_worlds enable row level security;
alter table public.curriculum_phases enable row level security;
alter table public.phase_prerequisites enable row level security;
alter table public.curriculum_missions enable row level security;
revoke all on public.curriculum_worlds,public.curriculum_phases,public.phase_prerequisites,public.curriculum_missions from public,anon,authenticated;
grant select on public.curriculum_worlds,public.curriculum_phases,public.phase_prerequisites,public.curriculum_missions to authenticated;
create policy "curriculum read worlds" on public.curriculum_worlds for select to authenticated using (true);
create policy "curriculum read phases" on public.curriculum_phases for select to authenticated using (true);
create policy "curriculum read edges" on public.phase_prerequisites for select to authenticated using (true);
create policy "curriculum read missions" on public.curriculum_missions for select to authenticated using (true);

-- Server-authorized evidence only. No client mutation and no fabricated legacy evidence.
create table public.phase_approvals (
 adventure_id uuid not null, user_id uuid not null, phase_id text not null references public.curriculum_phases(id),
 evidence_version integer not null check(evidence_version>0), approved_at timestamptz not null default now(),
 primary key(adventure_id,phase_id),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade
);
alter table public.phase_approvals enable row level security;
revoke all on public.phase_approvals from public,anon,authenticated;
grant select on public.phase_approvals to authenticated;
create policy "owner reads approvals" on public.phase_approvals for select to authenticated using ((select auth.uid())=user_id);
-- No approval writer yet: independent transfer/retention and world-pack gate must be implemented first.
create function public.lexorune_phase_access(p_adventure_id uuid)
returns table(phase_id text, state text)
language sql stable security invoker set search_path=''
as $$
 select p.id,case when not w.enabled or not p.enabled then 'preparing'
 when exists(select 1 from public.phase_prerequisites e where e.phase_id=p.id and not exists(
  select 1 from public.phase_approvals a where a.adventure_id=p_adventure_id and a.phase_id=e.prerequisite_id)) then 'locked'
 when exists(select 1 from public.phase_approvals a where a.adventure_id=p_adventure_id and a.phase_id=p.id) then 'approved'
 else 'available' end
 from public.curriculum_phases p join public.curriculum_worlds w on w.id=p.world_id
 where exists(select 1 from public.adventures a where a.id=p_adventure_id and a.user_id=(select auth.uid()));
$$;
revoke all on function public.lexorune_phase_access(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_phase_access(uuid) to authenticated;

-- Append-only objective practice receipts; raw answers are erased by BEFORE INSERT.
create table public.practice_attempts (
 id uuid primary key, adventure_id uuid not null, user_id uuid not null default auth.uid(),
 mission_id text not null, content_version integer not null, step_id text not null,
 answer text check(answer is null), result text not null check(result in ('correct','incorrect')),
 modality text not null check(modality in ('selection','writing')), created_at timestamptz not null default now(),
 foreign key(adventure_id,user_id) references public.adventures(id,user_id) on delete cascade,
 foreign key(mission_id,content_version) references public.curriculum_missions(id,content_version)
);
create index practice_attempts_owner_idx on public.practice_attempts(user_id,adventure_id,created_at);
alter table public.practice_attempts enable row level security;
revoke all on public.practice_attempts from public,anon,authenticated;
grant select(id,adventure_id,mission_id,content_version,step_id,result,modality,created_at) on public.practice_attempts to authenticated;
grant insert(id,adventure_id,mission_id,content_version,step_id,answer) on public.practice_attempts to authenticated;
create policy "owner reads attempts" on public.practice_attempts for select to authenticated using ((select auth.uid())=user_id);
create policy "owner records attempts" on public.practice_attempts for insert to authenticated with check ((select auth.uid())=user_id);
create function public.lexorune_grade_practice_attempt()
returns trigger language plpgsql security invoker set search_path=''
as $$
declare v_lang text; v_answer text; v_expected text[]; v_phase text;
begin
 if auth.uid() is null or new.user_id is distinct from auth.uid() then raise exception 'not authorized' using errcode='42501'; end if;
 select target_language into v_lang from public.adventures where id=new.adventure_id and user_id=auth.uid();
 if not found then raise exception 'not authorized' using errcode='42501'; end if;
 select phase_id into v_phase from public.curriculum_missions where id=new.mission_id and content_version=new.content_version and enabled;
 if not found or not exists(select 1 from public.lexorune_phase_access(new.adventure_id) s where s.phase_id=v_phase and s.state in ('available','approved')) then raise exception 'mission unavailable' using errcode='42501'; end if;
 if new.answer is null or char_length(new.answer)>100 or btrim(new.answer)='' then raise exception 'invalid answer' using errcode='22023'; end if;
 if new.mission_id<>'island.greet.core' or new.content_version<>1 then raise exception 'grader unavailable' using errcode='22023'; end if;
 v_answer:=btrim(regexp_replace(regexp_replace(lower(normalize(new.answer,NFC)),'[.!?¡¿,;:]','','g'),'[[:space:]]+',' ','g'));
 case new.step_id
 when 'listen-morning' then v_expected:=array['1']; new.modality:='selection';
 when 'choose-meet' then v_expected:=array['0']; new.modality:='selection';
 when 'recall-bye' then v_expected:=case when v_lang='es' then array['adiós','hasta luego','chao','chau'] else array['goodbye','good bye','bye','bye bye'] end; new.modality:='writing';
 when 'recall-morning' then v_expected:=case when v_lang='es' then array['buenos días'] else array['good morning'] end; new.modality:='writing';
 when 'recall-hello' then v_expected:=case when v_lang='es' then array['hola'] else array['hello','hi'] end; new.modality:='writing';
 else raise exception 'unknown graded step' using errcode='22023';
 end case;
 new.result:=case when v_answer=any(v_expected) then 'correct' else 'incorrect' end;
 new.answer:=null;
 return new;
end;
$$;
revoke all on function public.lexorune_grade_practice_attempt() from public,anon,authenticated;
create trigger grade_practice_attempt before insert on public.practice_attempts for each row execute function public.lexorune_grade_practice_attempt();
comment on table public.practice_attempts is 'Objective practice receipts only; selection does not prove listening, writing does not prove mastery. No raw answer retained. Never authorize advancement from these receipts alone.';
