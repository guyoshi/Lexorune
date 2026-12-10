import {readFile,writeFile,appendFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {videoHealthItems,validVideoHealthItem} from "../src/lib/video-health.ts";
const base="https://lexorune.pages.dev";
const userAgent="LexoruneMediaHealth/1.0 (https://github.com/guyoshi/Lexorune)";
export async function inspectVideoResource(url,kind,request=fetch){
 for(let attempt=0;attempt<2;attempt++){
  try{
   const r=await request(url,{method:"GET",redirect:"manual",headers:{"User-Agent":userAgent,Range:"bytes=0-63"},signal:AbortSignal.timeout(10000)});
   const type=r.headers.get("content-type")??"";
   const expected=kind==="captions"?/^text\/vtt(?:;|$)/i:/^video\/(?:mp4|webm)(?:;|$)/i;
   if(r.ok&&expected.test(type)){
    const reader=r.body?.getReader();let nonempty=false;
    if(reader){try{const first=await reader.read();nonempty=!first.done&&!!first.value?.length;}finally{await reader.cancel().catch(()=>{});}}
    return {status:nonempty?"available":"empty-resource",http:r.status,type};
   }
   await r.body?.cancel().catch(()=>{});
   if(r.status===404||r.status===410)return {status:"missing",http:r.status};
   if(r.status>=300&&r.status<400)return {status:"redirect-review",http:r.status};
   if(r.status===429||r.status>=500){if(attempt===0)continue;return {status:"temporary-failure",http:r.status};}
   return {status:r.ok?"wrong-media-type":"http-failure",http:r.status,type};
  }catch(e){if(attempt===1)return {status:"network-failure",detail:e?.name??"Error"};}
 }
 return {status:"network-failure"};
}
export async function inspectVideo(item,request=fetch){
 if(!validVideoHealthItem(item))return {status:"invalid-catalogue"};
 const result=await inspectVideoResource(item.scope==="lesson"?base+item.src:item.src,"video",request);
 if(result.status!=="available"&&item.scope==="preview"){
  for(const src of item.alternates??[]){
   if(src===item.src||!validVideoHealthItem({...item,src}))continue;
   const alternative=await inspectVideoResource(src,"video",request);
   if(alternative.status==="available")return {...result,status:"alternative-available",primaryStatus:result.status,replacementUrl:src};
  }
 }
 if(result.status!=="available"||!item.captions)return result;
 const captions=await inspectVideoResource(base+item.captions,"captions",request);
 return captions.status==="available"?{...result,captions}: {...result,status:"captions-"+captions.status,captions};
}
export async function run(){
 const results=[];
 // Limited concurrency to avoid hammering sources; report failures without treating them as permanent deletions.
 for(let i=0;i<videoHealthItems.length;i+=4){
  const group=videoHealthItems.slice(i,i+4);
  results.push(...await Promise.all(group.map(async c=>({id:c.id,phase:c.phase,variant:c.variant,scope:c.scope,source:c.source,...await inspectVideo(c)}))));
 }
 const report={checkedAt:new Date().toISOString(),results:results.map(r=>({...r,action:r.status==="available"?"none":r.status==="alternative-available"?"use-verified-rendition; review-primary":r.status.includes("temporary")||r.status.includes("network")?"retry; do not remove":r.scope==="lesson"?"review approved replacement; learner fallback active":"review source; find replacement"}))};
 await writeFile("video-health-report.json",JSON.stringify(report,null,2)+"\n");
 const bad=results.filter(r=>r.status!=="available");
 const summary="## Video health\n\n"+report.checkedAt+"\n\n"+results.length+" checked · "+bad.length+" to investigate\n\n| ID | Stage | Scope | Status | HTTP | Replacement |\n|---|---|---|---|---|---|\n"+bad.map(r=>"| "+r.id+" | "+r.phase+" | "+r.scope+" | "+r.status+" | "+(r.http??"—")+" | "+(r.replacementUrl??"—")+" |").join("\n")+"\n\nHTTP/MIME checks only; not proof of playback, editorial quality or permanent removal. Learner fallback is independent.\n";
 console.log(summary);if(process.env.GITHUB_STEP_SUMMARY)await appendFile(process.env.GITHUB_STEP_SUMMARY,summary);
 if(bad.length)process.exitCode=1;
}
if(process.argv[1]===fileURLToPath(import.meta.url))await run();
