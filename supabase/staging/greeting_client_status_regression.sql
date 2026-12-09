set local role authenticated;
do $$
declare v jsonb;
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 v:=public.lexorune_greeting_status_v1('d3000000-0000-4000-8000-000000000002','en-US','greeting-revision-v1');
 if (v->>'enabled')::boolean or v->'revision_evidence'->>'transfer_run_id' is null or not exists(select 1 from jsonb_array_elements(v->'runs') r where r->>'content_revision'='greet-core-candidate-1' and (r->>'cursor')::integer=2 and r->>'completed_at' is null) then raise exception 'invalid revision status';end if;
 if exists(select 1 from jsonb_array_elements(v->'runs') r where r ? 'answer' or r ? 'user_id') then raise exception 'status exposed extra data';end if;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000001',true);
 begin
  perform public.lexorune_greeting_status_v1('d3000000-0000-4000-8000-000000000002','en-US','greeting-revision-v1');
  raise exception 'foreign status leaked';
 exception when insufficient_privilege then null;end;
end $$;
reset role;
