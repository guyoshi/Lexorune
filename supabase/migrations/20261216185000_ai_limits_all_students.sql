-- ADR-0021 (16/12/2026): limites de IA por aluno e da casa. Estende a reserva de IA de "só o dono" a qualquer aluno
-- verificado pela função de borda. Nenhum aluno é ligado à IA por esta migração: as funções de borda continuam com os
-- próprios interruptores (LEXORUNE_AI_PILOT_ENABLED etc.) e a decisão de abrir IA continua sendo do Gui.
-- Limites (dia UTC): 20 chamadas de chat/ajuda por aluno; 70 000 tokens por aluno; 140 000 tokens para a casa.
-- Moderação e transcrição são custo de apoio: contam tokens, não contam como chamada do aluno.
create or replace function public.lexorune_ai_pilot_reserve(p_user uuid,p_request uuid,p_purpose text,p_tokens integer)
returns text language plpgsql security invoker set search_path='' as $$
declare
 v_day timestamptz:=date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
 v_calls integer;v_user_tokens bigint;v_house_tokens bigint;
begin
 if p_tokens is null or p_tokens not between 1 and 3500 or p_purpose is null or p_purpose not in ('question','real_life','create','chat','prepare_world','daily_greeting','memory_question','moderation_input','moderation_output','transcription','lesson_help','oral_feedback','phrase_feedback') or p_user is null or p_request is null then return 'invalid';end if;
 perform pg_catalog.pg_advisory_xact_lock(672311029);
 if exists(select 1 from public.lexorune_ai_pilot_usage where request_id=p_request) then return 'duplicate';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where status='reserved' and created_at>now()-interval '90 seconds') then return 'busy';end if;
 if exists(select 1 from public.lexorune_ai_pilot_usage where user_id=p_user and created_at>now()-interval '3 seconds') then return 'cooldown';end if;
 select count(*) filter(where user_id=p_user and purpose not in ('moderation_input','moderation_output','transcription') and status<>'failed'),
        coalesce(sum(case when status='ok' then coalesce(input_tokens,0)+coalesce(output_tokens,0) else reserved_tokens end) filter(where user_id=p_user and status<>'failed'),0),
        coalesce(sum(case when status='ok' then coalesce(input_tokens,0)+coalesce(output_tokens,0) else reserved_tokens end) filter(where status<>'failed'),0)
   into v_calls,v_user_tokens,v_house_tokens
   from public.lexorune_ai_pilot_usage where created_at>=v_day;
 if p_purpose not in ('moderation_input','moderation_output','transcription') and v_calls>=20 then return 'user_limit';end if;
 if v_user_tokens+p_tokens>70000 then return 'user_tokens';end if;
 if v_house_tokens+p_tokens>140000 then return 'house_tokens';end if;
 insert into public.lexorune_ai_pilot_usage(request_id,user_id,purpose,reserved_tokens) values(p_request,p_user,p_purpose,p_tokens);
 return 'reserved';
end;$$;
revoke all on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.lexorune_ai_pilot_reserve(uuid,uuid,text,integer) to service_role;

-- Painel do Estúdio: uso do dia por aluno e da casa, com alerta a 80% e parada a 100%.
create or replace function public.lexorune_ai_limits_today() returns jsonb language sql stable security invoker set search_path='' as $$
 with d as (select date_trunc('day',now() at time zone 'UTC') at time zone 'UTC' as day),
 u as (select user_id,
   count(*) filter(where purpose not in ('moderation_input','moderation_output','transcription') and status<>'failed') as calls,
   coalesce(sum(case when status='ok' then coalesce(input_tokens,0)+coalesce(output_tokens,0) else reserved_tokens end) filter(where status<>'failed'),0) as tokens
   from public.lexorune_ai_pilot_usage,d where created_at>=d.day group by user_id)
 select jsonb_build_object('limits',jsonb_build_object('callsPerUser',20,'tokensPerUser',70000,'tokensHouse',140000),
  'houseTokens',coalesce((select sum(tokens) from u),0),
  'houseAlert',coalesce((select sum(tokens) from u),0)>=112000,
  'users',coalesce((select jsonb_agg(jsonb_build_object('user',user_id,'calls',calls,'tokens',tokens,'alert',calls>=16 or tokens>=56000,'stopped',calls>=20 or tokens>=70000)) from u),'[]'::jsonb));
$$;
revoke all on function public.lexorune_ai_limits_today() from public,anon,authenticated;
grant execute on function public.lexorune_ai_limits_today() to service_role;
