import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {DRIVE_SCOPE,FIXTURE,documentKey,privateDocument,missionDocument,extractResult,readDocText,uuid,fileId} from "./protocol.ts";
const APP="https://lexorune.pages.dev",origins=new Set([APP,"http://localhost:5173"]);
const base=(Deno.env.get("SUPABASE_URL")??"").replace(/\/$/,"");
const callback=base+"/functions/v1/drive-exchange";
const fields="id,mimeType,ownedByMe,shared,trashed,appProperties";
const now=()=>new Date().toISOString();
const enc=new TextEncoder();
class Failure extends Error {constructor(public code:string,public status=400){super(code);}}
const fail=(code:string,status=400):never=>{throw new Failure(code,status);};
const b64=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const from64=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
const random=()=>b64(crypto.getRandomValues(new Uint8Array(32)));
async function digest(s:string){return b64(new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(s))));}
function config(){
 const clientId=Deno.env.get("LEXORUNE_DRIVE_CLIENT_ID")??"",secret=Deno.env.get("LEXORUNE_DRIVE_CLIENT_SECRET")??"",key=Deno.env.get("LEXORUNE_DRIVE_ENCRYPTION_KEY")??"";
 let valid=false;try{valid=from64(key).length===32;}catch{}
 return {clientId,secret,key,enabled:Deno.env.get("LEXORUNE_DRIVE_ENABLED")==="true"&&clientId.endsWith(".apps.googleusercontent.com")&&!!secret&&valid&&!!base};
}
function adminClient(){let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const k=JSON.parse(raw);if(typeof k.default==="string")secret=k.default;}if(!secret||!base)fail("server_config",503);return createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});}
type Admin=ReturnType<typeof adminClient>;
type Connection={user_id:string;generation:string;state_hash:string|null;verifier:string|null;state_expires_at:string|null;refresh_cipher:string|null;verified_at:string|null;lease_id:string|null;lease_until:string|null};
async function seal(token:string,uid:string,generation:string,key:string){const k=await crypto.subtle.importKey("raw",from64(key),"AES-GCM",false,["encrypt"]);const iv=crypto.getRandomValues(new Uint8Array(12));const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(uid+":"+generation)},k,enc.encode(token));return b64(iv)+"."+b64(new Uint8Array(data));}
async function unseal(row:Connection,key:string){if(!row.refresh_cipher)fail("not_authorised",409);const [iv,data]=row.refresh_cipher!.split(".");const k=await crypto.subtle.importKey("raw",from64(key),"AES-GCM",false,["decrypt"]);return new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(iv),additionalData:enc.encode(row.user_id+":"+row.generation)},k,from64(data)));}
async function tokenRequest(params:Record<string,string>){const r=await fetch("https://oauth2.googleapis.com/token",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(params),signal:AbortSignal.timeout(15000)});if(!r.ok)fail("google_authorisation",409);const t=await r.json();if(typeof t.access_token!=="string")fail("google_authorisation",409);return t;}
async function access(row:Connection,admin:Admin){const c=config();try{return (await tokenRequest({client_id:c.clientId,client_secret:c.secret,refresh_token:await unseal(row,c.key),grant_type:"refresh_token"})).access_token as string;}catch(e){if(e instanceof Failure&&e.code==="google_authorisation")await admin.from("drive_exchange_connections").update({verified_at:null}).eq("user_id",row.user_id).eq("generation",row.generation);throw e;}}
async function google(url:string,token:string,body?:unknown){const r=await fetch(url,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+token,...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000)});if(!r.ok)fail(r.status===401?"google_authorisation":r.status===403?"google_permission":r.status===404?"document_missing":"google_api",409);return await r.json();}
async function findDocument(token:string,key:string){const q="trashed = false and appProperties has { key='lexorune_key' and value='"+key+"' }";const url=new URL("https://www.googleapis.com/drive/v3/files");url.search=new URLSearchParams({q,fields:"nextPageToken,files("+fields+")",pageSize:"10",spaces:"drive"}).toString();const list=await google(url.href,token);if(list.nextPageToken||!Array.isArray(list.files)||list.files.length>1)fail("ambiguous_documents",409);if(!list.files.length)return null;const f=list.files[0];if(!privateDocument(f,key))fail("document_not_private",409);return f.id as string;}
async function assertPrivate(token:string,id:string,key:string){if(!fileId(id))fail("file_id");const f=await google("https://www.googleapis.com/drive/v3/files/"+id+"?fields="+encodeURIComponent(fields),token);if(!privateDocument(f,key))fail("document_not_private",409);}
async function document(token:string,id:string){return await google("https://docs.googleapis.com/v1/documents/"+id,token);}
async function ensureDocument(token:string,key:string,name:string,content:string){
 let id=await findDocument(token,key);
 if(!id){const f=await google("https://www.googleapis.com/drive/v3/files?fields="+encodeURIComponent(fields),token,{name,mimeType:"application/vnd.google-apps.document",appProperties:{lexorune_key:key}});if(!privateDocument(f,key))fail("document_not_private",409);id=f.id;}
 await assertPrivate(token,id!,key);let d=await document(token,id!);const existing=readDocText(d);
 if(!existing.trim()){
  if(typeof d.revisionId!=="string")fail("document_revision",409);
  await google("https://docs.googleapis.com/v1/documents/"+id+":batchUpdate",token,{writeControl:{requiredRevisionId:d.revisionId},requests:[{insertText:{location:{index:1},text:content}}]});
  await assertPrivate(token,id!,key);d=await document(token,id!);if(readDocText(d).trim()!==content.trim())fail("document_verification",409);
 }else if(key.startsWith("test-")&&existing.trim()!==content.trim())fail("fixture_changed",409);
 else if(!key.startsWith("test-")){extractResult(existing);if(!existing.startsWith(content.split("--- LEXORUNE RESULT ---")[0]))fail("mission_changed",409);}
 return id!;
}
async function getConnection(admin:Admin,uid:string){const r=await admin.from("drive_exchange_connections").select("*").eq("user_id",uid).maybeSingle();if(r.error)fail("database",503);return r.data as Connection|null;}
async function lease(admin:Admin,row:Connection){const id=crypto.randomUUID(),until=new Date(Date.now()+120000).toISOString();const r=await admin.from("drive_exchange_connections").update({lease_id:id,lease_until:until}).eq("user_id",row.user_id).eq("generation",row.generation).or("lease_until.is.null,lease_until.lt."+now()).select("generation").maybeSingle();if(r.error||!r.data)fail("operation_in_progress",409);return id;}
async function release(admin:Admin,row:Connection,id:string){await admin.from("drive_exchange_connections").update({lease_id:null,lease_until:null}).eq("user_id",row.user_id).eq("generation",row.generation).eq("lease_id",id);}
async function validateRequest(admin:Admin,uid:string,request:unknown,revision:unknown){
 if(!uuid(request)||!Number.isInteger(revision)||Number(revision)<1||Number(revision)>20)fail("request");
 const r=await admin.from("ai_session_requests").select("id,adventure_id,target_locale,route_version").eq("id",request).eq("user_id",uid).maybeSingle();if(r.error||!r.data)fail("request",404);
 const a=await admin.from("adventures").select("id,target_locale").eq("id",r.data.adventure_id).eq("user_id",uid).maybeSingle();
 if(a.error||!a.data||a.data.target_locale!==r.data.target_locale)fail("request",409);
 const w=await admin.from("curriculum_worlds").select("curriculum_version").eq("id","island").maybeSingle();if(w.error||w.data?.curriculum_version!==r.data.route_version)fail("request",409);
 const prev=await admin.from("ai_session_reports").select("revision,payload").eq("request_id",request).eq("user_id",uid).order("revision",{ascending:false}).limit(1).maybeSingle();
 if(prev.error||prev.data?.payload?.status==="completed"||Number(revision)!==(prev.data?.revision??0)+1)fail("stale_revision",409);
 return r.data;
}
function redirect(status:string){return new Response(null,{status:303,headers:{Location:APP+"/?drive_return="+status,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});}
async function oauthReturn(url:URL){
 const state=url.searchParams.get("state"),code=url.searchParams.get("code");if(!state||!/^[A-Za-z0-9_-]{43}$/.test(state))return new Response("Invalid state",{status:400,headers:{"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 try{
  const c=config();if(!c.enabled)return redirect("unavailable");const admin=adminClient(),hash=await digest(state);
  const r=await admin.from("drive_exchange_connections").select("*").eq("state_hash",hash).gt("state_expires_at",now()).maybeSingle();
  if(r.error||!r.data)return redirect("expired");const row=r.data as Connection;
  const consumed=await admin.from("drive_exchange_connections").update({state_hash:null,verifier:null,state_expires_at:null}).eq("user_id",row.user_id).eq("generation",row.generation).eq("state_hash",hash).gt("state_expires_at",now()).select("generation").maybeSingle();
  if(consumed.error||!consumed.data)return redirect("expired");
  if(!code||code.length>4096||!row.verifier||url.searchParams.has("error"))return redirect("cancelled");
  const t=await tokenRequest({client_id:c.clientId,client_secret:c.secret,code,code_verifier:row.verifier,redirect_uri:callback,grant_type:"authorization_code"});
  if(typeof t.scope!=="string"||t.scope.trim()!==DRIVE_SCOPE||typeof t.refresh_token!=="string"||!t.refresh_token)return redirect("scope");
  const cipher=await seal(t.refresh_token,row.user_id,row.generation,c.key);
  const saved=await admin.from("drive_exchange_connections").update({refresh_cipher:cipher,verified_at:null}).eq("user_id",row.user_id).eq("generation",row.generation).is("state_hash",null).select("generation").maybeSingle();
  if(saved.error||!saved.data)return redirect("expired");return redirect("authorised");
 }catch{return redirect("failed");}
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store","Referrer-Policy":"no-referrer",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers});
 if(req.method==="GET")return oauthReturn(new URL(req.url));
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
 if(req.method!=="POST")return reply({error:"method"},405);
 try{
  const jwt=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!jwt)return reply({error:"auth"},401);
  const admin=adminClient(),u=await admin.auth.getUser(jwt);if(u.error||!u.data.user)return reply({error:"auth"},401);const uid=u.data.user.id;
  const raw=await req.text();if(new TextEncoder().encode(raw).length>22000)fail("size",413);const body=JSON.parse(raw),c=config();let row=await getConnection(admin,uid);
  if(body.action==="status")return reply({configured:c.enabled,authorised:!!row?.refresh_cipher,verified:!!row?.verified_at,verifiedAt:row?.verified_at??null});
  if(body.action==="disconnect"){
   if(!row)return reply({disconnected:true,revoked:true});
   const lock=await lease(admin,row);
   try{let revoked=!row.refresh_cipher;if(row.refresh_cipher&&c.enabled){try{const refresh=await unseal(row,c.key);const r=await fetch("https://oauth2.googleapis.com/revoke",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams({token:refresh}),signal:AbortSignal.timeout(15000)});revoked=r.ok;}catch{}}
    const del=await admin.from("drive_exchange_connections").delete().eq("user_id",uid).eq("generation",row.generation).eq("lease_id",lock);if(del.error)fail("database",503);return reply({disconnected:true,revoked});
   }finally{await release(admin,row,lock);}
  }
  if(!c.enabled)return reply({error:"not_configured"},503);
  if(body.action==="begin"){
   if(row?.refresh_cipher)fail("already_authorised",409);
   const state=random(),verifier=random(),generation=crypto.randomUUID(),state_hash=await digest(state);
   const value={user_id:uid,generation,state_hash,verifier,state_expires_at:new Date(Date.now()+600000).toISOString(),refresh_cipher:null,verified_at:null,lease_id:null,lease_until:null};
   const saved=row?await admin.from("drive_exchange_connections").update(value).eq("user_id",uid).eq("generation",row.generation).is("refresh_cipher",null).select("generation").maybeSingle():await admin.from("drive_exchange_connections").insert(value).select("generation").single();if(saved.error||!saved.data)fail("operation_in_progress",409);
   const url=new URL("https://accounts.google.com/o/oauth2/v2/auth");url.search=new URLSearchParams({client_id:c.clientId,redirect_uri:callback,response_type:"code",scope:DRIVE_SCOPE,access_type:"offline",prompt:"consent select_account",state,code_challenge:await digest(verifier),code_challenge_method:"S256"}).toString();
   return reply({url:url.href});
  }
  if(!row?.refresh_cipher)fail("not_authorised",409);const conn=row!;
  if(!["test","publish","read"].includes(body.action))fail("action");
  if(body.action!=="test"&&!conn.verified_at)fail("test_required",409);
  if(body.action==="test"||body.action==="publish"){
   const lock=await lease(admin,conn);try{
    const token=await access(conn,admin);
    if(body.action==="test"){await ensureDocument(token,documentKey(conn.generation),"Lexorune • Private connection test",FIXTURE);const at=now();const r=await admin.from("drive_exchange_connections").update({verified_at:at}).eq("user_id",uid).eq("generation",conn.generation).eq("lease_id",lock).select("generation").maybeSingle();if(r.error||!r.data)fail("database",503);return reply({verified:true,verifiedAt:at});}
    await validateRequest(admin,uid,body.requestId,body.revision);
    const content=missionDocument(body.prompt),key=documentKey(conn.generation,body.requestId,body.revision);
    const id=await ensureDocument(token,key,"Lexorune • Mission "+body.requestId.slice(0,8)+" r"+body.revision,content);
    return reply({url:"https://docs.google.com/document/d/"+id+"/edit"});
   }finally{await release(admin,conn,lock);}
  }
  await validateRequest(admin,uid,body.requestId,body.revision);const token=await access(conn,admin),key=documentKey(conn.generation,body.requestId,body.revision),id=await findDocument(token,key);
  if(!id)return reply({url:null,result:null});
  await assertPrivate(token,id,key);const result=extractResult(readDocText(await document(token,id)));return reply({url:"https://docs.google.com/document/d/"+id+"/edit",result});
 }catch(e){return e instanceof Failure?reply({error:e.code},e.status):reply({error:"operation_failed"},500);}
});
