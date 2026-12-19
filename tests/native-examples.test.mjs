import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {researchQueries,nativeVariants,youGlishIntegration,nativeClipFor,approvedNativeClips,transcriptContainsExpression} from "../src/lib/native-examples.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("native examples research follows the legacy and official greeting vocabulary",()=>{
 for(const v of nativeVariants){
  const legacy=researchQueries(v,"island.greet","legacy"),official=researchQueries(v,"island.greet","official");
  assert.equal(legacy.length,3);assert.equal(official.length,v.startsWith("es")?6:7);
  assert.equal(new Set(official.map(r=>r.chunk)).size,official.length);
  for(const r of [...legacy,...official]){
   const u=new URL(r.url);assert.equal(u.origin,"https://youglish.com");assert.equal(r.variant,v);
   assert.equal(decodeURIComponent(u.pathname.split("/")[2]),r.query);
   assert.equal(r.language,v.startsWith("es")?"spanish":"english");
  }
 }
 assert.equal(researchQueries("es-ES","island.greet","legacy").find(r=>r.chunk==="morning").query,"Buenos días");
 assert.deepEqual(researchQueries("es-ES","unknown","legacy"),[]);
});
test("no YouGlish request or learner video without reviewed media",()=>{
 assert.equal(youGlishIntegration.enabled,false);assert.equal(approvedNativeClips.length,0);
 const key={phase:"island.greet",chunk:"morning",variant:"es-ES",phrase:"¡Buenos días!"};
 assert.equal(nativeClipFor(key),undefined);
 const clip={...key,id:"fixture",provider:"local",src:"/media/native/fixture.mp4",captions:"/media/native/fixture.vtt",source:"fixture",rights:"fixture",reviewedOn:"2026-12-10",durationSeconds:3,transcript:"Buenos días",approved:true};
 assert.equal(nativeClipFor(key,[clip]),clip);
 const backup={...clip,id:"backup",src:"/media/native/backup.mp4"};assert.equal(nativeClipFor(key,[clip,{...backup,variant:"es-MX"},backup],[clip.id]),backup);assert.equal(nativeClipFor(key,[clip,backup],[clip.id,backup.id]),undefined);
 assert.equal(nativeClipFor({...key,variant:"es-MX"},[clip]),undefined);
 assert.equal(nativeClipFor(key,[{...clip,src:"https://example.invalid/video.mp4"}]),undefined);
 assert.equal(nativeClipFor(key,[{...clip,approved:false}]),undefined);
 const ui=read("src/InlineNativeVideo.tsx"),wrapper=read("src/LessonNativeExample.tsx");
 assert.match(wrapper,/if\(!clip\)return null/);assert.match(ui,/if\(failed\)return null/);assert.match(ui,/preload="auto"/);assert.match(ui,/className="native-video-play"/);assert.match(ui,/setTimeout\(fail,10000\)/);assert.match(ui,/onError=\{fail\}/);assert.match(ui,/kind="captions"/);assert.doesNotMatch(ui,/iframe|autoPlay|widget\.js|fetch\(/);
 assert.equal(transcriptContainsExpression("Hello!","Hi, my name is John"),false);
 assert.equal(transcriptContainsExpression("Hello!","Hello there"),true);
 assert.equal(transcriptContainsExpression("Hello!","helloworld"),false);
 assert.equal(transcriptContainsExpression("¡Buenos días!","¡Buenos días!"),true);
 assert.equal(nativeClipFor(key,[{...clip,transcript:"Hola, buenos tardes"}]),undefined);
 for(const p of ["IslandStudy","ReferenceLessonFlow"])assert.match(read("src/"+p+".tsx"),/<StandardLessonTemplate/);
 assert.match(read("src/StandardLessonTemplate.tsx"),/nativeExample=\{view.explore\?p.nativeExample:undefined\}/);
});

test("reference lesson editorial queue covers all four varieties without publishing clips",async()=>{
 const {greetingMediaQueue,createEditorialDraft,sourceLeads}=await import("../src/lib/native-media-research.ts");
 const queue=greetingMediaQueue();
 assert.equal(queue.length,26);
 assert.equal(queue.filter(q=>q.priority==="first").length,16);
 assert.equal(new Set(queue.map(q=>q.variant+":"+q.chunk)).size,26);
 assert.ok(queue.every(q=>q.leads.every(s=>s.status==="research"&&new URL(s.url).protocol==="https:")));
 const hello=queue.find(q=>q.variant==="en-US"&&q.chunk==="hello");
 assert.ok(sourceLeads(hello).some(s=>s.id==="voa-welcome"));
 assert.ok(!sourceLeads(queue.find(q=>q.variant==="en-GB"&&q.chunk==="hello")).some(s=>s.id.startsWith("voa")));
 const draft=createEditorialDraft(hello,"https://example.invalid/video","Licence still to verify");
 assert.equal(draft.approved,false);assert.equal(draft.status,"pending-review");
 assert.equal(nativeClipFor(draft),undefined);
 assert.equal(createEditorialDraft(hello,"javascript:alert(1)",""),null);
 assert.equal(createEditorialDraft(hello,"https://user:pass@example.invalid/",""),null);
 assert.equal(createEditorialDraft(hello,"https://example.invalid/","x".repeat(501)),null);
 const ui=read("src/NativeExamplesAdmin.tsx");
 assert.match(ui,/createEditorialDraft/);assert.match(ui,/status:"research-only"/);
 assert.doesNotMatch(ui,/fetch\(|invokeStudio|localStorage|iframe/);
});
