import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {researchQueries,nativeVariants,youGlishIntegration,nativeClipFor,approvedNativeClips} from "../src/lib/native-examples.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("native examples research follows the published and candidate greeting vocabulary",()=>{
 for(const v of nativeVariants){
  const legacy=researchQueries(v,"island.greet"),candidate=researchQueries(v,"island.greet","candidate");
  assert.equal(legacy.length,3);assert.equal(candidate.length,v.startsWith("es")?6:7);
  assert.equal(new Set(candidate.map(r=>r.chunk)).size,candidate.length);
  for(const r of [...legacy,...candidate]){
   const u=new URL(r.url);assert.equal(u.origin,"https://youglish.com");assert.equal(r.variant,v);
   assert.equal(decodeURIComponent(u.pathname.split("/")[2]),r.query);
   assert.equal(r.language,v.startsWith("es")?"spanish":"english");
  }
 }
 assert.equal(researchQueries("es-ES","island.greet").find(r=>r.chunk==="morning").query,"Buenos días");
 assert.deepEqual(researchQueries("es-ES","unknown"),[]);
});
test("no YouGlish request or learner video without reviewed media",()=>{
 assert.equal(youGlishIntegration.enabled,false);assert.equal(approvedNativeClips.length,0);
 const key={phase:"island.greet",chunk:"morning",variant:"es-ES",phrase:"¡Buenos días!"};
 assert.equal(nativeClipFor(key),undefined);
 const clip={...key,id:"fixture",provider:"local",src:"/media/native/fixture.mp4",captions:"/media/native/fixture.vtt",source:"fixture",rights:"fixture",reviewedOn:"2026-12-10",durationSeconds:3,transcript:"Buenos días",approved:true};
 assert.equal(nativeClipFor(key,[clip]),clip);
 assert.equal(nativeClipFor({...key,variant:"es-MX"},[clip]),undefined);
 assert.equal(nativeClipFor(key,[{...clip,src:"https://example.invalid/video.mp4"}]),undefined);
 assert.equal(nativeClipFor(key,[{...clip,approved:false}]),undefined);
 const ui=read("src/LessonNativeExample.tsx");assert.match(ui,/if\(!clip\|\|failed\)return null/);assert.match(ui,/preload="none"/);assert.match(ui,/kind="captions"/);assert.doesNotMatch(ui,/iframe|autoPlay|widget\.js|fetch\(/);
 for(const p of ["IslandStudy","GreetingRevisionFlow"])assert.match(read("src/"+p+".tsx"),/nativeExample=\{a.kind==="discover"&&study/);
});
