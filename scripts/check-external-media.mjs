import {readFile,writeFile,appendFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
const rows=JSON.parse(await readFile(new URL("../src/lib/external-media.json",import.meta.url),"utf8"));
const enabled=rows.filter(p=>p.status==="pilot");
const safe=u=>{try{const x=new URL(u);return x.protocol==="https:"&&x.hostname==="upload.wikimedia.org"&&!x.username&&!x.password&&!x.port&&!x.search&&!x.hash&&x.pathname.startsWith("/wikipedia/commons/");}catch{return false;}};
export async function inspect(photo,request=fetch){
 if(!safe(photo.url))return {status:"invalid-url"};
 for(let attempt=0;attempt<2;attempt++){let response;try{
  response=await request(photo.url,{method:"GET",redirect:"manual",headers:{"User-Agent":"LexoruneMediaHealth/1.0 (https://github.com/guyoshi/Lexorune)","Range":"bytes=0-31"},signal:AbortSignal.timeout(12000)});
  const type=response.headers.get("content-type")??"";
  if(response.ok&&/^image\/(jpeg|png|webp|gif|avif)(?:;|$)/i.test(type)){
   const reader=response.body?.getReader();let nonempty=false;
   if(reader){try{const first=await reader.read();nonempty=!first.done&&!!first.value?.length;}finally{await reader.cancel().catch(()=>{});}}
   if(nonempty)return {status:"available",http:response.status,type};
   return {status:"empty-image",http:response.status};
  }
  await response.body?.cancel().catch(()=>{});
  if(response.status===404||response.status===410)return {status:"missing",http:response.status};
  if(response.status>=300&&response.status<400)return {status:"redirect-review",http:response.status};
  if(response.status===429||response.status>=500){if(attempt===0)continue;return {status:"temporary-failure",http:response.status};}
  return {status:response.ok?"not-image":"http-failure",http:response.status,type};
 }catch(e){if(attempt===1)return {status:"network-failure",detail:e?.name??"Error"};}}
 return {status:"network-failure"};
}
export async function run(){const results=[];for(const p of enabled)results.push({id:p.id,scene:p.sceneId,source:p.sourcePage,license:p.license,...await inspect(p)});const report={checkedAt:new Date().toISOString(),results};const failed=results.filter(p=>p.status!=="available");await writeFile("media-health-report.json",JSON.stringify(report,null,2)+"\n");const summary="# External media health\n\n"+report.checkedAt+"\n\n| ID | Status | HTTP | Source |\n|---|---|---|---|\n"+results.map(r=>"| "+r.id+" | "+r.status+" | "+(r.http??"—")+" | "+r.source+" |").join("\n")+"\n\nA failed check is not proof of licence withdrawal; inspect source and fallback.\n";console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,summary);if(failed.length)process.exitCode=1;}
if(process.argv[1]===fileURLToPath(import.meta.url))await run();
