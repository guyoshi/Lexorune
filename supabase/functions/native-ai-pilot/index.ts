import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {parsePilotInput,pilotMessages,pilotReservation,parsePilotReply,pilotModel,pilotMaxCompletion} from "./protocol.ts";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const uid="8952017f-b1a7-4bd0-91f2-c6bd83e7299c"; // Same confirmed creator as Studio.
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const safeCount=(x:unknown)=>typeof x==="number"&&Number.isSafeInteger(x)&&x>=0&&x<=1000000?x:null;
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"";
 const headers={"Content-Type":"application/json","Cache-Control":"no-store",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
 const token=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!token)return reply({error:"auth"},401);
 let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";
 const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const keys=JSON.parse(raw);if(typeof keys.default==="string")secret=keys.default;}
 if(!secret)return reply({error:"unavailable"},503);
 const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const user=await admin.auth.getUser(token);if(user.error||!user.data.user)return reply({error:"auth"},401);
 if(user.data.user.id!==uid||!user.data.user.email_confirmed_at)return reply({error:"forbidden"},403);
 if(Number(req.headers.get("content-length")??0)>4096)return reply({error:"size"},413);
 const body=await req.text();if(body.length>4096)return reply({error:"size"},413);
 const b=JSON.parse(body);
 const key=Deno.env.get("LEXORUNE_GROQ_API_KEY")?.trim();
 // A human must verify a dedicated free-only organisation first. No billing upgrade or automatic enable.
 const enabled=Deno.env.get("LEXORUNE_AI_PILOT_ENABLED")==="true"&&Deno.env.get("LEXORUNE_AI_FREE_ACCOUNT_CONFIRMED")==="true"&&!!key;
 if(b.action==="status"){
  const now=new Date(),month=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1)).toISOString();
  const r=await admin.from("lexorune_ai_pilot_usage").select("purpose,created_at,reserved_tokens,input_tokens,output_tokens,status,elapsed_ms").gte("created_at",month).order("created_at",{ascending:false}).limit(1000);
  if(r.error)return reply({error:"ledger_unavailable"},503);
  const rows=r.data??[],today=now.toISOString().slice(0,10),daily=rows.filter(x=>x.created_at.slice(0,10)===today);
  return reply({enabled,keyConfigured:!!key,fishKeyConfigured:!!Deno.env.get("FISH_AUDIO_API_KEY")?.trim(),model:pilotModel,limits:{userDay:12,globalDay:30,tokensDay:20000,tokensMinute:6500,tokensMonth:200000,completion:pilotMaxCompletion},dailyCalls:daily.length,dayReserved:daily.reduce((n,x)=>n+Math.max(x.reserved_tokens,(x.input_tokens??0)+(x.output_tokens??0)),0),monthCalls:rows.length,monthReserved:rows.reduce((n,x)=>n+Math.max(x.reserved_tokens,(x.input_tokens??0)+(x.output_tokens??0)),0),monthInput:rows.reduce((n,x)=>n+(x.input_tokens??0),0),monthOutput:rows.reduce((n,x)=>n+(x.output_tokens??0),0),unknownUsage:rows.filter(x=>x.input_tokens===null||x.output_tokens===null).length,recent:rows.slice(0,10)});
 }
 if(b.action!=="test"||!uuid(b.requestId))return reply({error:"invalid"},400);
 const input=parsePilotInput(b);if(!input)return reply({error:"invalid"},400);
 if(!enabled)return reply({error:"disabled"},503);
 const messages=pilotMessages(input),reserved=pilotReservation(messages);
 if(reserved>3500)return reply({error:"size"},400);
 const reservation=await admin.rpc("lexorune_ai_pilot_reserve",{p_user:uid,p_request:b.requestId,p_purpose:input.purpose,p_tokens:reserved});
 if(reservation.error)return reply({error:"ledger_unavailable"},503);
 if(reservation.data!=="reserved")return reply({error:reservation.data},429);
 const start=Date.now();
 let inputTokens:number|null=null,outputTokens:number|null=null,status="failed",result=null;
 try{
  const response=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:pilotModel,messages,max_completion_tokens:pilotMaxCompletion,reasoning_effort:"low",response_format:{type:"json_object"},temperature:0.2}),signal:AbortSignal.timeout(25000)});
  if(response.ok){const data=await response.json();inputTokens=safeCount(data.usage?.prompt_tokens);outputTokens=safeCount(data.usage?.completion_tokens);result=parsePilotReply(data.choices?.[0]?.message?.content);if(result&&inputTokens!==null&&outputTokens!==null)status="ok";}
 }catch{/* No retry; uncertain provider usage remains reserved. */}
 const elapsed=Math.min(120000,Date.now()-start);
 const settled=await admin.from("lexorune_ai_pilot_usage").update({status,input_tokens:inputTokens,output_tokens:outputTokens,elapsed_ms:elapsed}).eq("request_id",b.requestId).eq("user_id",uid).eq("status","reserved").select("request_id").maybeSingle();
 if(settled.error||!settled.data)return reply({error:"ledger_unavailable"},503);
 if(status!=="ok")return reply({error:"provider_unavailable"},503);
 return reply({result,usage:{inputTokens,outputTokens,reserved,elapsed}});
 }catch{return reply({error:"unavailable"},503);}
});
