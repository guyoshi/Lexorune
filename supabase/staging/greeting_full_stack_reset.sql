-- Exercise the existing self-service reset against candidate evidence and actual FK cascades.
set local role authenticated;
do $$
declare removed uuid[];
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000004',true);
 removed:=public.lexorune_reset_my_data('RESET_LEXORUNE');
 if not ('d3000000-0000-4000-8000-000000000004'::uuid=any(removed)) then raise exception 'reset did not return candidate adventure';end if;
end $$;
reset role;
do $$
begin
 if exists(select 1 from public.adventures where id='d3000000-0000-4000-8000-000000000004')
 or exists(select 1 from lexorune_private.greeting_candidate_enrollment where adventure_id='d3000000-0000-4000-8000-000000000004')
 or exists(select 1 from lexorune_private.phase_revision_evidence where adventure_id='d3000000-0000-4000-8000-000000000004')
 or exists(select 1 from public.island_study_runs where adventure_id='d3000000-0000-4000-8000-000000000004')
 or exists(select 1 from public.island_study_receipts where user_id='d4000000-0000-4000-8000-000000000004') then raise exception 'candidate reset did not cascade';end if;
 if (select count(*) from lexorune_private.phase_revision_evidence)<>3 then raise exception 'reset damaged other accounts';end if;
end $$;
