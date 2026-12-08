-- Run on Lexorune after migration; only reads, no user data output.
begin;
do $$ begin
 if has_function_privilege('anon','public.studio_metrics(uuid)','execute') or has_function_privilege('authenticated','public.studio_metrics(uuid)','execute') then raise exception 'Studio metrics exposed'; end if;
 if has_table_privilege('anon','public.studio_validation','select') or has_table_privilege('authenticated','public.studio_validation','select') then raise exception 'Studio validations exposed'; end if;
end $$;
set local role service_role;
do $$ declare m jsonb; begin
 select public.studio_metrics('00000000-0000-0000-0000-000000000000'::uuid) into m;
 if jsonb_typeof(m) is distinct from 'object' or jsonb_array_length(m->'daily') is distinct from 7 then raise exception 'Studio aggregate failed'; end if;
end $$;
rollback;
