-- ADR-0019: resgate exige acerto total em escuta/leitura/escrita (8 tarefas corrigidas com certeza)
-- e ao menos 4 de 5 nas interações orais (reconhecimento de voz não é infalível).
begin;
create or replace function public.lexorune_finalize_guardian(p_run_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.guardian_assessment_runs%rowtype;c public.guardian_assessment_contracts%rowtype;written integer;oral integer;total integer;
begin
 select * into r from public.guardian_assessment_runs where id=p_run_id for update;
 if not found then return false;end if;
 select * into c from public.guardian_assessment_contracts where world_id=r.world_id and target_locale=r.target_locale and content_revision=r.content_revision and enabled;
 if not found then return false;end if;
 if not lexorune_guardian_private.owns_adventure(r.adventure_id,r.user_id,r.target_locale) then return false;end if;
 select count(*) filter(where e.modality in ('listening','reading','writing') and e.result='correct'),
        count(*) filter(where e.modality='interaction' and e.result='correct'),
        count(*) into written,oral,total
 from public.guardian_assessment_receipts e where e.run_id=r.id and e.checked_at>=r.started_at and e.checked_at<=now();
 if total<>13 or written<>8 or oral<4 then return false;end if;
 update public.guardian_assessment_runs set completed_at=coalesce(completed_at,now()) where id=r.id;
 insert into public.guardian_rescues(adventure_id,user_id,target_locale,world_id,resident_id,next_world_id,run_id)
 values(r.adventure_id,r.user_id,r.target_locale,r.world_id,c.resident_id,c.next_world_id,r.id)
 on conflict(adventure_id,target_locale,world_id) do nothing;
 return true;
end $$;
revoke all on function public.lexorune_finalize_guardian(uuid) from public,anon,authenticated;
grant execute on function public.lexorune_finalize_guardian(uuid) to service_role;
commit;
