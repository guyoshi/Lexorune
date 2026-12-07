import {createClient} from "npm:@supabase/supabase-js@2.108.1";
import {uuid,repository,FIXTURE,allowedRepository,dedicatedRoot,missionPaths,missionContent,validReport} from "./protocol.ts";
const APP="https://lexorune.pages.dev",origins=new Set([APP,"http://localhost:5173"]),enc=new TextEncoder(),dec=new TextDecoder();
const now=()=>new Date().toISOString();
class Failure extends Error{constructor(public code:string,public status=409){super(code);}}
const fail=(code:string,status=409):never=>{throw new Failure(code,status);};
const b64=(b:Uint8Array)=>btoa(String.fromCharCode(...b));
const from64=(s:string)=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(s.length/4)*4,"=")),c=>c.charCodeAt(0));
function config(){const clientId=Deno.env.get("LEXORUNE_GITHUB_CLIENT_ID")??"",key=Deno.env.get("LEXORUNE_GITHUB_ENCRYPTION_KEY")??"",slug=Deno.env.get("LEXORUNE_GITHUB_APP_SLUG")??"";let valid=false;try{valid=from64(key).length===32;}catch{}return {clientId,key,slug,enabled:Deno.env.get("LEXORUNE_GITHUB_ENABLED")==="true"&&/^[A-Za-z0-9_]{10,100}$/.test(clientId)&&/^[a-z0-9-]{3,100}$/.test(slug)&&valid};}
function adminClient(){const base=Deno.env.get("SUPABASE_URL")??"";let secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")??"";const raw=Deno.env.get("SUPABASE_SECRET_KEYS");if(raw){const k=JSON.parse(raw);if(typeof k.default==="string")secret=k.default;}if(!base||!secret)fail("server_config",503);return createClient(base,secret,{auth:{persistSession:false,autoRefreshToken:false}});}
type Admin=ReturnType<typeof adminClient>;
type Row={user_id:string;generation:string;repository:string;repo_id:number|null;owner_id:number|null;branch:string|null;device_cipher:string|null;device_expires_at:string|null;next_poll_at:string|null;poll_interval:number;token_cipher:string|null;token_expires_at:string|null;verified_at:string|null;lease_id:string|null;lease_until:string|null};
async function seal(value:string,row:Pick<Row,"user_id"|"generation">,kind:string,key:string){const k=await crypto.subtle.importKey("raw",from64(key),"AES-GCM",false,["encrypt"]);const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+"."+b64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(row.user_id+":"+row.generation+":"+kind)},k,enc.encode(value))));}
async function unseal(value:string,row:Row,kind:string,key:string){const [iv,data]=value.split(".");const k=await crypto.subtle.importKey("raw",from64(key),"AES-GCM",false,["decrypt"]);return dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(iv),additionalData:enc.encode(row.user_id+":"+row.generation+":"+kind)},k,from64(data)));}
async function rowFor(a:Admin,uid:string){const r=await a.from("github_exchange_connections").select("*").eq("user_id",uid).maybeSingle();if(r.error)fail("database",503);return r.data as Row|null;}
async function lock(a:Admin,r:Row){const id=crypto.randomUUID(),until=new Date(Date.now()+120000).toISOString();const x=await a.from("github_exchange_connections").update({lease_id:id,lease_until:until}).eq("user_id",r.user_id).eq("generation",r.generation).or("lease_until.is.null,lease_until.lt."+now()).select("generation").maybeSingle();if(x.error||!x.data)fail("busy");return id;}
async function patch(a:Admin,r:Row,id:string,values:Record<string,unknown>){const q=await a.from("github_exchange_connections").update(values).eq("user_id",r.user_id).eq("generation",r.generation).eq("lease_id",id).select("generation").maybeSingle();if(q.error||!q.data)fail("database",409);}
async function unlock(a:Admin,r:Row,id:string){await a.from("github_exchange_connections").update({lease_id:null,lease_until:null}).eq("user_id",r.user_id).eq("generation",r.generation).eq("lease_id",id);}
async function githubLogin(path:"device/code"|"oauth/access_token",params:Record<string,string>){const r=await fetch("https://github.com/login/"+path,{method:"POST",headers:{Accept:"application/json","Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(params),redirect:"error",signal:AbortSignal.timeout(15000)});if(!r.ok)fail("github_authorisation");return await r.json();}
async function api(path:string,token:string,body?:unknown,missing=false){
 const r=await fetch("https://api.github.com"+path,{method:body===undefined?"GET":"PUT",headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28",...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),redirect:"error",signal:AbortSignal.timeout(15000)});
 if(missing&&r.status===404)return null;if(!r.ok)fail(r.status===401?"github_authorisation":r.status===403?"github_permission":r.status===409||r.status===422?"github_conflict":"github_api");return await r.json();
}
async function verifyRepo(token:string,name:string,expected?:Row){
 const user=await api("/user",token),r=await api("/repos/"+name,token);
 if(!allowedRepository(r,name,user.id)||expected&&expected.repo_id!==null&&(r.id!==expected.repo_id||user.id!==expected.owner_id||r.default_branch!==expected.branch))fail("repository_not_private_owned");
 // User token intersects user rights and this GitHub App installation rights. Require one explicitly selected repository.
 const installations=await api("/user/installations?per_page=100",token);
 if(!Array.isArray(installations.installations)||installations.total_count>100)fail("installation_scope");
 let matched=false;
 for(const i of installations.installations){
  if(i.account?.id!==user.id||i.repository_selection!=="selected"||i.permissions?.contents!=="write"||Object.keys(i.permissions??{}).some(k=>!["contents","metadata"].includes(k)))continue;
  const list=await api("/user/installations/"+i.id+"/repositories?per_page=2",token);
  if(list.total_count===1&&list.repositories?.[0]?.id===r.id)matched=true;
 }
 if(!matched)fail("select_only_dedicated_repository");
 const root=await api("/repos/"+name+"/contents?ref="+encodeURIComponent(r.default_branch),token,undefined,true);
 if(!dedicatedRoot(root))fail("initialise_dedicated_repository");
 return {id:r.id as number,owner:user.id as number,branch:r.default_branch as string};
}
const pathFor=(row:Row,path:string)=>"/repos/"+row.repository+"/contents/"+path.split("/").map(encodeURIComponent).join("/");
async function readFile(row:Row,token:string,path:string){
 const f=await api(pathFor(row,path)+"?ref="+encodeURIComponent(row.branch!),token,undefined,true);
 if(f===null)return null;if(f.type!=="file"||f.encoding!=="base64"||typeof f.content!=="string"||f.size>60000||typeof f.sha!=="string")fail("invalid_file");return {text:dec.decode(from64(f.content.replace(/\s/g,""))),sha:f.sha as string};
}
async function createFile(row:Row,token:string,path:string,content:string){
 const existing=await readFile(row,token,path);if(existing){if(existing.text!==content)fail("file_conflict");return;}
 await api(pathFor(row,path),token,{message:"Lexorune private mission exchange",content:b64(enc.encode(content)),branch:row.branch});
 const verify=await readFile(row,token,path);if(verify?.text!==content)fail("write_verification");
}
async function preference(a:Admin,uid:string,adventure:unknown){
 if(!uuid(adventure))fail("adventure");const r=await a.from("ai_exchange_preferences").select("github_repository,transport").eq("adventure_id",adventure).eq("user_id",uid).maybeSingle();
 if(r.error||!r.data||r.data.transport!=="github"||!r.data.github_repository)fail("select_repository");return repository(r.data.github_repository);
}
async function validateRequest(a:Admin,uid:string,adventure:unknown,request:unknown,revision:unknown){
 if(!uuid(adventure)||!uuid(request)||!Number.isInteger(revision)||Number(revision)<1||Number(revision)>20)fail("request");
 const r=await a.from("ai_session_requests").select("id,adventure_id,target_locale,route_version,objectives").eq("id",request).eq("user_id",uid).eq("adventure_id",adventure).maybeSingle();if(r.error||!r.data)fail("request",404);
 const adv=await a.from("adventures").select("target_locale").eq("id",adventure).eq("user_id",uid).maybeSingle(),w=await a.from("curriculum_worlds").select("curriculum_version").eq("id","island").maybeSingle(),prev=await a.from("ai_session_reports").select("revision,payload").eq("request_id",request).eq("user_id",uid).order("revision",{ascending:false}).limit(1).maybeSingle();
 if(adv.error||adv.data?.target_locale!==r.data.target_locale||w.error||w.data?.curriculum_version!==r.data.route_version||prev.error||prev.data?.payload?.status==="completed"||Number(revision)!==(prev.data?.revision??0)+1||!Array.isArray(r.data.objectives))fail("stale_revision");
 return r.data as {id:string;target_locale:string;route_version:string;objectives:string[]};
}
Deno.serve(async req=>{
 const origin=req.headers.get("origin")??"",headers={"Content-Type":"application/json","Cache-Control":"no-store","Referrer-Policy":"no-referrer",...(origins.has(origin)?{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}:{})};
 const reply=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers});
 if(origin&&!origins.has(origin))return reply({error:"origin"},403);if(req.method==="OPTIONS")return new Response(null,{status:204,headers});if(req.method!=="POST")return reply({error:"method"},405);
 try{
 const jwt=req.headers.get("authorization")?.match(/^Bearer (.+)$/i)?.[1];if(!jwt)return reply({error:"auth"},401);const a=adminClient(),u=await a.auth.getUser(jwt);if(u.error||!u.data.user)return reply({error:"auth"},401);const uid=u.data.user.id;
 const raw=await req.text();if(enc.encode(raw).length>22000)fail("size",413);const body=JSON.parse(raw),c=config();let row=await rowFor(a,uid);
 if(body.action==="disconnect"){if(!row)return reply({disconnected:true});const lease=await lock(a,row);try{const del=await a.from("github_exchange_connections").delete().eq("user_id",uid).eq("generation",row.generation).eq("lease_id",lease);if(del.error)fail("database");return reply({disconnected:true});}finally{await unlock(a,row,lease);}}
 const name=await preference(a,uid,body.adventureId);const matches=row?.repository===name,live=!!(matches&&row?.token_cipher&&row.token_expires_at&&Date.parse(row.token_expires_at)>Date.now());
 if(body.action==="status")return reply({configured:c.enabled,repository:name,authorised:live,verified:live&&!!row?.verified_at,verifiedAt:live?row?.verified_at??null:null,expiresAt:live?row?.token_expires_at??null:null,otherRepository:!!row&&!matches,installUrl:c.enabled?"https://github.com/apps/"+c.slug+"/installations/new":null});
 if(!c.enabled)fail("not_configured",503);
 if(body.action==="begin"){
  if(row)fail("disconnect_first");const t=await githubLogin("device/code",{client_id:c.clientId});
  if(typeof t.device_code!=="string"||typeof t.user_code!=="string"||!/^https:\/\/github\.com\/login\/device\/?$/.test(t.verification_uri)||!Number.isFinite(t.expires_in)||t.expires_in<60||t.expires_in>1800)fail("device_code");
  const generation=crypto.randomUUID(),identity={user_id:uid,generation},interval=Math.max(5,Math.min(120,Number(t.interval)||5)),expires=new Date(Date.now()+t.expires_in*1000).toISOString();
  const r=await a.from("github_exchange_connections").insert({...identity,repository:name,device_cipher:await seal(t.device_code,identity,"device",c.key),device_expires_at:expires,poll_interval:interval,next_poll_at:new Date(Date.now()+interval*1000).toISOString()});if(r.error)fail("busy");
  return reply({userCode:t.user_code,url:t.verification_uri,expiresAt:expires,interval});
 }
 if(!row||!matches)fail("not_authorised");const conn=row!,lease=await lock(a,conn);
 try{
 if(body.action==="poll"){
  if(!conn.device_cipher||!conn.device_expires_at||Date.parse(conn.device_expires_at)<=Date.now())fail("expired_device");
  if(conn.next_poll_at&&Date.parse(conn.next_poll_at)>Date.now())return reply({pending:true,interval:conn.poll_interval});
  await patch(a,conn,lease,{next_poll_at:new Date(Date.now()+conn.poll_interval*1000).toISOString()});
  const t=await githubLogin("oauth/access_token",{client_id:c.clientId,device_code:await unseal(conn.device_cipher!,conn,"device",c.key),grant_type:"urn:ietf:params:oauth:grant-type:device_code"});
  if(t.error==="authorization_pending")return reply({pending:true,interval:conn.poll_interval});
  if(t.error==="slow_down"){const interval=Math.min(120,conn.poll_interval+5);await patch(a,conn,lease,{poll_interval:interval,next_poll_at:new Date(Date.now()+interval*1000).toISOString()});return reply({pending:true,interval});}
  if(typeof t.access_token!=="string"||!t.access_token.startsWith("ghu_")||!Number.isFinite(t.expires_in)||t.expires_in<=0||t.expires_in>28860)fail("short_lived_token_required");
  const meta=await verifyRepo(t.access_token,name);
  await patch(a,conn,lease,{device_cipher:null,device_expires_at:null,next_poll_at:null,token_cipher:await seal(t.access_token,conn,"token",c.key),token_expires_at:new Date(Date.now()+t.expires_in*1000).toISOString(),repo_id:meta.id,owner_id:meta.owner,branch:meta.branch,verified_at:null});
  return reply({authorised:true});
 }
 if(!live||!conn.token_cipher)fail("expired_token");const token=await unseal(conn.token_cipher!,conn,"token",c.key);
 await verifyRepo(token,name,conn);
 if(body.action==="test"){await createFile(conn,token,"lexorune/connection-test.txt",FIXTURE);const at=now();await patch(a,conn,lease,{verified_at:at});return reply({verified:true,verifiedAt:at});}
 if(!conn.verified_at)fail("test_required");if(!["publish","read"].includes(body.action))fail("action");
 const request=await validateRequest(a,uid,body.adventureId,body.requestId,body.revision),paths=missionPaths(request.id,body.revision),base="https://github.com/"+name+"/blob/"+encodeURIComponent(conn.branch!)+"/";
 if(body.action==="publish"){await createFile(conn,token,paths.mission,missionContent(body.prompt));return reply({url:base+paths.mission,resultPath:paths.result,repository:name,branch:conn.branch});}
 const mission=await readFile(conn,token,paths.mission);if(!mission)return reply({url:null,result:null});
 const result=await readFile(conn,token,paths.result);if(result)validReport(result.text,request,Number(body.revision));
 return reply({url:base+paths.mission,result:result?.text??null,resultPath:paths.result,repository:name,branch:conn.branch});
 }catch(e){if(e instanceof Failure&&["github_authorisation","github_permission","repository_not_private_owned","select_only_dedicated_repository","initialise_dedicated_repository"].includes(e.code))await patch(a,conn,lease,{verified_at:null});throw e;}finally{await unlock(a,conn,lease);}
 }catch(e){return e instanceof Failure?reply({error:e.code},e.status):reply({error:"operation_failed"},400);}
});
