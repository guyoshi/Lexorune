import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parsePilotInput,pilotMessages,pilotReservation,parsePilotReply,pilotMaxCompletion,worldPackMessages,parseWorldPackReply,parseCompanionChoices,companionMessages,parseCompanionReply} from "../supabase/functions/native-ai-pilot/protocol.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("synthetic native AI requests are constrained, independent of real learner history",()=>{
 const a=parsePilotInput({purpose:"real_life",variant:"es-ES",ui:"pt-BR",message:"¡Buenas!",model:"other"});assert.ok(a);assert.deepEqual(Object.keys(a),["purpose","variant","ui","message"]);
 const messages=pilotMessages(a);assert.equal(messages[1].content,"¡Buenas!");assert.match(messages[0].content,/Accept valid expressions not yet taught/);assert.match(messages[0].content,/do not mark them mastered/);assert.ok(pilotReservation(messages)<=3500);
 assert.equal(parsePilotInput({...a,message:"x".repeat(401)}),null);assert.equal(parsePilotInput({...a,purpose:"unknown"}),null);
 assert.equal(pilotMaxCompletion,512);
});
test("model output is bounded and does not confer mastery",()=>{
 assert.deepEqual(parsePilotReply(JSON.stringify({feedback:"Bien",outcome:"accepted",next:"",newExpression:"Buenas",mastery:true})),{feedback:"Bien",outcome:"accepted",next:"",newExpression:"Buenas"});
 assert.equal(parsePilotReply(JSON.stringify({feedback:"Try again",outcome:"retry",next:"",newExpression:"Hola"})).newExpression,null);
 assert.equal(parsePilotReply('{"outcome":"approved"}'),null);
});
test("disabled-by-default pilot, real admin authentication, reservation before outbound call and no learner progress writes",()=>{
 const s=read("supabase/functions/native-ai-pilot/index.ts"),sql=read("supabase/migrations/20261209111248_native_ai_pilot_usage.sql"),studio=read("src/Studio.tsx");
 assert.match(s,/admin.auth.getUser\(token\)/);assert.match(s,/user.data.user.id!==uid/);assert.match(s,/LEXORUNE_AI_PILOT_ENABLED.*==="true".*LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED/);
 assert.ok(s.indexOf('rpc("lexorune_ai_pilot_reserve"')<s.indexOf('fetch("https://api.groq.com/'));
 assert.match(s,/if\(reservation.data!=="reserved"\)return/);assert.match(sql,/pg_advisory_xact_lock/);assert.match(sql,/month_limit/);assert.match(sql,/revoke all on function.*from public,anon,authenticated/);assert.doesNotMatch(s,/from\("(?:locale_phase_approvals|world_approvals|island_study_receipts)"\)\s*\.(?:insert|update|upsert|delete)\(/);assert.match(s,/from\("locale_phase_approvals"\)\.select\(/);
 assert.match(studio,/section==="ai"&&<StudioNativeAi mode="lab"\/>/);assert.match(studio,/section==="ai-lab"&&<StudioAiLab\/>/);assert.match(studio,/section==="quotas"&&<>[^\n]*<StudioGroqQuota\/>[^\n]*<StudioNativeAi mode="usage"\/>/);
});

test("bounded previous chat turn and invalid history rejected",()=>{const base={purpose:"question",variant:"en-GB",ui:"en-GB",message:"Why?"};assert.equal(parsePilotInput({...base,history:"private"}),null);assert.equal(parsePilotInput({...base,history:{learner:"x".repeat(241),lexo:"hi"}}),null);const x=parsePilotInput({...base,history:{learner:"Hi",lexo:"Hello"}});assert.equal(pilotMessages(x).length,4);assert.ok(pilotReservation(pilotMessages(x))<=3500);});

test("automatic pack chooses only approved slots and free chat stays open",()=>{const options=[{id:"island.greet",phrases:["Hello","Hi"]},{id:"island.name",phrases:["My name is…"]}];assert.deepEqual({...parseWorldPackReply('{"choices":[[1,1],[0,0]]}',options)},{"island.greet":{context:"travel",phrase:"Hi"},"island.name":{context:"community",phrase:"My name is…"}});assert.equal(parseWorldPackReply('{"choices":[[1,2],[0,0]]}',options),null);assert.equal(parseWorldPackReply('{"choices":[[1,1]]}',options),null);assert.ok(pilotReservation(worldPackMessages(options,{variant:"en-GB",ui:"pt-BR",goal:"travel",level:"beginner"}))<3500);assert.match(pilotMessages(parsePilotInput({purpose:"chat",variant:"en-GB",ui:"pt-BR",message:"Hi"}))[0].content,/do not conclude/);});

test("cost history aggregates without private content and remains restricted to service role",()=>{const sql=read("supabase/migrations/20261209211716_owner_ai_cost_history.sql"),edge=read("supabase/functions/native-ai-pilot/index.ts");assert.match(sql,/count\(distinct user_id\) as accounts/);assert.match(sql,/public.audio_generation_ledger/);assert.match(sql,/revoke all on function public.lexorune_ai_cost_history\(\) from public,anon,authenticated/);assert.match(edge,/rpc\("lexorune_ai_cost_history"\)/);});

test("companion selection only returns an authorised choice",()=>{const c=parseCompanionChoices([{id:"direct",category:"question",text:"What do you like?"},{id:"curious",category:"question",text:"I'm curious: what do you like?"}]);assert.ok(c);assert.deepEqual(parseCompanionReply('{"id":"direct"}',c),{id:"direct"});assert.equal(parseCompanionReply('{"id":"unknown"}',c),null);assert.equal(parseCompanionChoices([...c,c[0]]),null);assert.ok(pilotReservation(companionMessages(c,{purpose:"memory_question",variant:"en-GB",ui:"pt-BR",goal:"travel",level:"beginner"}))<3500);const edge=read("supabase/functions/native-ai-pilot/index.ts");assert.match(edge,/memory_question"&&\(!consent\|\|!m.data\?\.memory_questions_enabled/);});
