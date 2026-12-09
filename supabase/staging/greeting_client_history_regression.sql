set local role authenticated;
do $$
begin
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000002',true);
 if not exists(select 1 from public.lexorune_greeting_history_v1('d3000000-0000-4000-8000-000000000002','en-US','greeting-revision-v1') where content_revision='greet-core-candidate-1' and result='ungraded') then raise exception 'candidate history missing';end if;
 if exists(select 1 from public.lexorune_greeting_history_v1('d3000000-0000-4000-8000-000000000002','en-GB','greeting-revision-v1')) then raise exception 'wrong locale history visible';end if;
 perform set_config('request.jwt.claim.sub','d4000000-0000-4000-8000-000000000003',true);
 if exists(select 1 from public.lexorune_greeting_history_v1('d3000000-0000-4000-8000-000000000002','en-US','greeting-revision-v1')) then raise exception 'foreign revision history visible';end if;
end $$;
reset role;
