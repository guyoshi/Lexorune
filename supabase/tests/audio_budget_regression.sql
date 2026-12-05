begin;
set local role service_role;
do $$
declare k text:='v1/es-ES/'||repeat('a',64)||'.mp3'; k2 text:='v1/es-ES/'||repeat('b',64)||'.mp3'; baseline integer;
begin
 select coalesce(sum(bytes),0)::int into baseline from public.audio_generation_ledger;
 if public.reserve_course_audio(k,'es-ES',8,'s3-pro','synthetic',baseline+8)<>'reserved' then raise exception 'reservation failed';end if;
 if public.reserve_course_audio(k,'es-ES',8,'s3-pro','synthetic',baseline+8)<>'existing' then raise exception 'duplicate';end if;
 if public.reserve_course_audio(k2,'es-ES',1,'s3-pro','synthetic',baseline+8)<>'budget' then raise exception 'budget bypass';end if;
end $$;
reset role;
select has_function_privilege('authenticated','public.reserve_course_audio(text,text,integer,text,text,integer)','EXECUTE') as learner_can_reserve, has_table_privilege('authenticated','public.audio_generation_ledger','INSERT') as learner_can_insert, (select not public from storage.buckets where id='lexorune-course-audio') as private_bucket;
rollback;
