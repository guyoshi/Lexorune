import {createClient} from "npm:@supabase/supabase-js@2.108.1";
const origins=new Set(["https://lexorune.pages.dev","http://localhost:5173"]);
const tests=new Set(["account","journey","audio","pronunciation","cache","pwa","sync","retention","extras","no-ai","ai","layout","accessibility","recovery","isolation","curriculum"]);
const devices=new Set(["desktop","android-browser","android-pwa","ios-browser","ios-pwa"]);
const variants=new Set(["all","en-GB","en-US","es-ES","es-MX"]);
const statuses=new Set(["passed","failed","blocked","pending"]);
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
  if(user.data.user.id!==uid||!user.data.user.email_confirmed_at)return reply({admin:false},403);
  const bodyText=await req.text();if(bodyText.length>4096)return reply({error:"size"},400);
  const b=JSON.parse(bodyText);
  if(b.action==="access")return reply({admin:true});
  if(b.action==="snapshot"){
   const [m,v]=await Promise.all([admin.rpc("studio_metrics",{p_admin:uid}),admin.from("studio_validation").select("build_id,test_key,device,variant,status,note,updated_at").eq("admin_id",uid).order("updated_at",{ascending:false}).limit(300)]);
   if(m.error||v.error)return reply({error:"unavailable"},503);
   return reply({admin:true,metrics:m.data,validations:v.data,asOf:new Date().toISOString()});
  }
  if(b.action==="save"){
   if(typeof b.build_id!=="string"||!(/^[a-zA-Z0-9._-]{1,80}$/).test(b.build_id)||!tests.has(b.test_key)||!devices.has(b.device)||!variants.has(b.variant)||!statuses.has(b.status)||typeof b.note!=="string"||b.note.length>500)return reply({error:"invalid"},400);
   const v=await admin.from("studio_validation").upsert({admin_id:uid,build_id:b.build_id,test_key:b.test_key,device:b.device,variant:b.variant,status:b.status,note:b.note,updated_at:new Date().toISOString()},{onConflict:"admin_id,build_id,test_key,device,variant"}).select("build_id,test_key,device,variant,status,note,updated_at").single();
   if(v.error)return reply({error:"save_failed"},503);return reply({admin:true,validation:v.data});
  }
  return reply({error:"action"},400);
 }catch{return reply({error:"request_failed"},400);}
});
