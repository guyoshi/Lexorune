import {expandedModelRefs} from "../../../src/lib/expanded-models.ts";
import {createClient} from "npm:@supabase/supabase-js@2.108.1";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const devices=new Set(["desktop","android-browser","android-pwa","ios-browser","ios-pwa"]);
const variants=new Set(["all","en-GB","en-US","es-ES","es-MX"]);
const statuses=new Set(["passed","failed","blocked","pending"]);
const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
const probability=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=1;
const seconds=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x)&&x>=0&&x<=13.1;
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const span=(x:Record<string,unknown>)=>seconds(x.start)&&seconds(x.end)&&x.end>=x.start?{start:x.start,end:x.end}:{};
const voiceStatuses=new Set(["ready","recording","assets","runtime","scoring","result","timeout","quiet","reference","unavailable","clipped","cancelled"]);
const voiceModes=new Set(["recording","retry","rigor","reference"]);
// Reconstruct the technical payload; never persist binary/audio, arbitrary nested fields or tokens.
function cleanVoiceResult(x:unknown){
 if(!object(x)||!probability(x.prob)||!Array.isArray(x.words)||!x.words.length||x.words.length>80||!Array.isArray(x.warnings)||x.warnings.length>20||x.warnings.some(w=>typeof w!=="string"||w.length>300))throw Error("result");
 const words=x.words.map(w=>{
  if(!object(w)||typeof w.text!=="string"||!w.text.trim()||w.text.length>100||!probability(w.prob)||typeof w.omitted!=="boolean")throw Error("word");
  const phones=Array.isArray(w.phones)&&w.phones.length<=100?w.phones.map(q=>{
   if(!object(q)||typeof q.ipa!=="string"||!q.ipa.trim()||q.ipa.length>32||!probability(q.prob))throw Error("phone");
   return {ipa:q.ipa,prob:q.prob,...span(q)};
  }):undefined;
  return {text:w.text,prob:w.prob,omitted:w.omitted,...span(w),...(probability(w.presentProb)?{presentProb:w.presentProb}:{}),...(probability(w.soundsProb)?{soundsProb:w.soundsProb}:{}),...(phones?.length?{phones}:{})};
 });
 return {prob:x.prob,words,warnings:x.warnings};
}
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
  const uid="8952017f-b1a7-4bd0-91f2-c6bd83e7299c"; // confirmed creator Auth UUID; Studio only
  if(!secret||!uid)return reply({error:"unavailable"},503);
  const admin=createClient(Deno.env.get("SUPABASE_URL")!,secret,{auth:{persistSession:false,autoRefreshToken:false}});
  const user=await admin.auth.getUser(token);
  if(user.error||!user.data.user)return reply({error:"auth"},401);
  if(user.data.user.id!==uid||!user.data.user.email_confirmed_at){
   // The app verifies Studio permission with the read-only access probe on every sign-in: answer 200 {admin:false} so an ordinary learner is not a failed request in the browser console. Every other action stays forbidden.
   const declared=Number(req.headers.get("content-length")??"0");
   const probe=!Number.isFinite(declared)||declared>4096?null:await req.text().then(t=>{try{return JSON.parse(t)?.action;}catch{return null;}}).catch(()=>null);
   return reply({admin:false},probe==="access"?200:403);
  }
  const bodyText=await req.text();if(bodyText.length>96000)return reply({error:"size"},400);
  const b=JSON.parse(bodyText);
  if(b.action!=="voice_save"&&bodyText.length>4096)return reply({error:"size"},400);
  if(b.action==="access")return reply({admin:true});

  if(b.action==="native_review_list"){
   const q=await admin.from("studio_native_media_reviews").select("review_key,status,native_speech,rights,accent,context,playback,note,updated_at").eq("admin_id",uid).limit(1000);
   return q.error?reply({error:"native_review_unavailable"},503):reply({admin:true,rows:q.data});
  }
  if(b.action==="native_review_save"){
   const allowed=new Set(["review-blender-sprite-fright-hello:v1:en-GB:hello:default","review-life-with-father-morning:v1:en-GB:morning:default","review-nasa-good-afternoon:v1:en-GB:greet-afternoon:default","review-cambridge-evening:v1:en-GB:greet-evening:default","review-love-affair-night:v1:en-GB:greet-night:night-farewell","review-love-affair-goodbye:v1:en-GB:bye:default","review-earnest-day:v1:en-GB:greet-day:default","review-blender-sprite-fright-hello:v1:en-US:hello:default","review-life-with-father-morning:v1:en-US:morning:default","review-nasa-good-afternoon:v1:en-US:greet-afternoon:default","review-cambridge-evening:v1:en-US:greet-evening:default","review-love-affair-night:v1:en-US:greet-night:night-farewell","review-love-affair-goodbye:v1:en-US:bye:default","review-earnest-day:v1:en-US:greet-day:default","review-wikitongues-azariah-hola:v1:es-ES:hello:default","review-wikimania-morning:v1:es-ES:morning:default","review-wikimania-afternoon:v1:es-ES:greet-afternoon:default","review-wikimania-night:v1:es-ES:greet-night:night-arrival","review-educamadrid-adios:v1:es-ES:bye:default","review-wikitongues-azariah-hola:v1:es-MX:hello:default","review-wikimania-morning:v1:es-MX:morning:default","review-wikimania-afternoon:v1:es-MX:greet-afternoon:default","review-wikimania-night:v1:es-MX:greet-night:night-arrival","review-educamadrid-adios:v1:es-MX:bye:default"]);
   const flags=["native_speech","rights","accent","context","playback"];
   if(typeof b.review_key!=="string"||!allowed.has(b.review_key)||!["pending","approved","revise","rejected"].includes(b.status)||flags.some(k=>typeof b[k]!=="boolean")||typeof b.note!=="string"||b.note.length>500||b.status==="approved"&&(!flags.every(k=>b[k]===true)||!b.note.trim()))return reply({error:"invalid"},400);
   const q=await admin.from("studio_native_media_reviews").upsert({admin_id:uid,review_key:b.review_key,status:b.status,native_speech:b.native_speech,rights:b.rights,accent:b.accent,context:b.context,playback:b.playback,note:b.note.trim(),updated_at:new Date().toISOString()},{onConflict:"admin_id,review_key"}).select("review_key,status,native_speech,rights,accent,context,playback,note,updated_at").single();
   return q.error?reply({error:"native_review_unavailable"},503):reply({admin:true,row:q.data});
  }
  if(b.action==="exercise_review_list"){
   const q=await admin.from("studio_exercise_reviews").select("template_id,template_version,status,reviewed_variant,reviewed_interface,updated_at").eq("admin_id",uid).order("updated_at",{ascending:false}).limit(1000);
   return q.error?reply({error:"exercise_review_unavailable"},503):reply({admin:true,rows:q.data});
  }
  if(b.action==="exercise_review_save"){
   const templates=new Map<string,number>([["native-discovery",1],["listen-imitate",1],["oral-recall",1],["situational-conversation",1],["combine-chunks",1],["listen-act",2],["repair-conversation",1],["listen-identify",1],["functional-contrast",1],["chunk-transformation",1],["read-act",1],["information-gap",1],["cumulative-recall",1],["retell-experience",1],["contextual-listen-identify",1],...expandedModelRefs.map(m=>[m.id,m.version] as [string,number])]);
   if((b.template_id==="shadowing"&&b.status==="approved")||(expandedModelRefs.some(m=>m.id===b.template_id)&&b.reviewed_variant==="es-MX")||typeof b.template_id!=="string"||!templates.has(b.template_id)||templates.get(b.template_id)!==b.template_version||!["pending","approved","revise","rejected"].includes(b.status)||!variants.has(b.reviewed_variant)||b.reviewed_variant==="all"||!["pt-BR","en-GB"].includes(b.reviewed_interface))return reply({error:"invalid"},400);
   const q=await admin.from("studio_exercise_reviews").upsert({admin_id:uid,template_id:b.template_id,template_version:b.template_version,status:b.status,reviewed_variant:b.reviewed_variant,reviewed_interface:b.reviewed_interface,updated_at:new Date().toISOString()},{onConflict:"admin_id,template_id,template_version"}).select("template_id,template_version,status,reviewed_variant,reviewed_interface,updated_at").single();
   return q.error?reply({error:"exercise_review_unavailable"},503):reply({admin:true,row:q.data});
  }
  if(b.action==="voice_save"){
   if(!uuid(b.id)||!uuid(b.session_id)||!uuid(b.recording_id)||!variants.has(b.variant)||b.variant==="all"||typeof b.reference!=="string"||!b.reference.trim()||b.reference.length>160||!probability(b.rigor)||!probability(b.threshold)||!voiceModes.has(b.mode)||!voiceStatuses.has(b.status)||!Number.isInteger(b.elapsed_ms)||b.elapsed_ms<0||b.elapsed_ms>300000)return reply({error:"invalid"},400);
   const result=b.status==="ready"?cleanVoiceResult(b.result):null;
   const v=await admin.from("studio_voice_tests").upsert({id:b.id,admin_id:uid,session_id:b.session_id,recording_id:b.recording_id,variant:b.variant,reference:b.reference,rigor:b.rigor,threshold:b.threshold,mode:b.mode,elapsed_ms:b.elapsed_ms,status:b.status,result},{onConflict:"id",ignoreDuplicates:true});
   return v.error?reply({error:"save_failed"},503):reply({admin:true,saved:true});
  }
  if(b.action==="voice_list"){
   const offset=Number.isInteger(b.offset)&&b.offset>=0&&b.offset<=100000?b.offset:0;
   const v=await admin.from("studio_voice_tests").select("id,session_id,recording_id,created_at,variant,reference,rigor,threshold,mode,elapsed_ms,status,result,note",{count:"exact"}).eq("admin_id",uid).order("created_at",{ascending:false}).order("id",{ascending:false}).range(offset,offset+19);
   return v.error?reply({error:"unavailable"},503):reply({admin:true,rows:v.data,count:v.count??0});
  }
  if(b.action==="voice_note"){
   if(!uuid(b.id)||typeof b.note!=="string"||b.note.length>300)return reply({error:"invalid"},400);
   const v=await admin.from("studio_voice_tests").update({note:b.note.trim()}).eq("admin_id",uid).eq("id",b.id).select("id").maybeSingle();
   return v.error||!v.data?reply({error:"note_failed"},503):reply({admin:true,saved:true});
  }
  if(b.action==="voice_delete"){
   if(b.confirm!==true||!["one","session","all"].includes(b.scope)||(b.scope!=="all"&&!uuid(b.id)))return reply({error:"invalid"},400);
   let q=admin.from("studio_voice_tests").delete().eq("admin_id",uid);
   if(b.scope==="one")q=q.eq("id",b.id);
   if(b.scope==="session")q=q.eq("session_id",b.id);
   const v=await q;
   return v.error?reply({error:"delete_failed"},503):reply({admin:true,deleted:true});
  }
  if(b.action==="content_feedback_groups"||b.action==="content_feedback_details"||b.action==="content_feedback_status"){
   const offset=Number.isInteger(b.offset)&&b.offset>=0&&b.offset<=10000?b.offset:0;
   if(b.action==="content_feedback_groups"){const q=await admin.rpc("studio_content_feedback_groups",{p_offset:offset});return q.error?reply({error:"feedback_unavailable"},503):reply({admin:true,report:q.data});}
   if(!["video","image","exercise"].includes(b.kind)||typeof b.asset!=="string"||!(/^[A-Za-z0-9._:/-]{1,180}$/).test(b.asset))return reply({error:"invalid"},400);
   if(b.action==="content_feedback_details"){const q=await admin.rpc("studio_content_feedback_details",{p_kind:b.kind,p_asset:b.asset,p_offset:offset});return q.error?reply({error:"feedback_unavailable"},503):reply({admin:true,report:q.data});}
   if(!["pending","reviewing","resolved"].includes(b.status)||typeof b.through!=="string"||!Number.isFinite(Date.parse(b.through)))return reply({error:"invalid"},400);
   const q=await admin.rpc("studio_set_content_feedback_status",{p_kind:b.kind,p_asset:b.asset,p_status:b.status,p_through:b.through});return q.error||q.data!==true?reply({error:"feedback_unavailable"},503):reply({admin:true,saved:true});
  }
  if(b.action==="product_feedback_list"){
   const offset=Number.isInteger(b.offset)&&b.offset>=0&&b.offset<=10000?b.offset:0;
   const q=await admin.rpc("studio_product_feedback",{p_offset:offset});
   return q.error?reply({error:"feedback_unavailable"},503):reply({admin:true,rows:q.data});
  }
  if(b.action==="product_feedback_delete"){
   if(!uuid(b.id)||b.confirm!==true)return reply({error:"invalid"},400);
   const q=await admin.rpc("studio_delete_product_feedback",{p_id:b.id});
   return q.error||q.data!==true?reply({error:"feedback_unavailable"},503):reply({admin:true,deleted:true});
  }
  if(b.action==="quality_snapshot"){
   const q=await admin.rpc("studio_quality_snapshot",{p_admin:uid});
   return q.error?reply({error:"quality_unavailable"},503):reply({admin:true,report:q.data});
  }
  if(b.action==="quality_classify"){
   if(typeof b.key!=="string"||!(/^[a-f0-9]{32}$/).test(b.key)||!["pending","valid","spelling","wrong"].includes(b.decision))return reply({error:"invalid"},400);
   const q=await admin.rpc("studio_quality_classify",{p_admin:uid,p_key:b.key,p_decision:b.decision});
   return q.error||q.data!==true?reply({error:"quality_unavailable"},503):reply({admin:true,saved:true});
  }
  if(b.action==="learning_metrics_v1"){
   const q=await admin.rpc("studio_learning_metrics_v1",{p_admin:uid});
   return q.error?reply({error:"metrics_unavailable"},503):reply({admin:true,report:q.data});
  }
  if(b.action==="snapshot"){
   const [m,v]=await Promise.all([admin.rpc("studio_metrics",{p_admin:uid}),admin.from("studio_validation").select("build_id,test_key,device,variant,status,note,updated_at").eq("admin_id",uid).order("updated_at",{ascending:false}).limit(300)]);
   if(m.error||v.error)return reply({error:"unavailable"},503);
   return reply({admin:true,metrics:m.data,validations:v.data,asOf:new Date().toISOString()});
  }
  if(b.action==="save"){
   if(typeof b.build_id!=="string"||!(/^[a-zA-Z0-9._-]{1,80}$/).test(b.build_id)||typeof b.test_key!=="string"||!(/^[a-z0-9-]{1,60}$/).test(b.test_key)||!devices.has(b.device)||!variants.has(b.variant)||!statuses.has(b.status)||typeof b.note!=="string"||b.note.length>500)return reply({error:"invalid"},400);
   const v=await admin.from("studio_validation").upsert({admin_id:uid,build_id:b.build_id,test_key:b.test_key,device:b.device,variant:b.variant,status:b.status,note:b.note,updated_at:new Date().toISOString()},{onConflict:"admin_id,build_id,test_key,device,variant"}).select("build_id,test_key,device,variant,status,note,updated_at").single();
   if(v.error)return reply({error:"save_failed"},503);return reply({admin:true,validation:v.data});
  }
  return reply({error:"action"},400);
 }catch{return reply({error:"request_failed"},400);}
});
