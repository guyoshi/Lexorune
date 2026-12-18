import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {researchQueries,nativeVariants} from "../src/lib/native-examples.ts";
import {greetingVisualFor} from "../src/lib/greeting-visuals.ts";
import {referenceReviewClip} from "../src/lib/native-review-clips.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const catalogue=JSON.parse(read("src/lib/external-media.json"));
test("all greeting discoveries in both revisions and four variants have contextual visual support",()=>{
 let count=0,video=0,photo=0;
 for(const v of nativeVariants)for(const mode of ["legacy","candidate"]){
  const queries=researchQueries(v,"island.greet",mode);
  for(const q of queries){const visual=greetingVisualFor(q.phase,q.chunk);assert.ok(visual,q.chunk);assert.ok(visual.fallback);if(visual.photo)assert.ok(catalogue.some(p=>p.sceneId===visual.photo&&p.license==="CC0-1.0"),visual.photo);
   if(mode==="candidate"){count++;if(referenceReviewClip(q))video++;else if(visual.photo)photo++;}
  }
 }
 assert.equal(count,26);assert.equal(video,24);assert.equal(photo,2);
 assert.equal(greetingVisualFor("island.greet","__proto__"),undefined);
 assert.equal(greetingVisualFor("island.courtesy","hello"),undefined);
});
test("video and photo do not duplicate; errors leave the model and discovery visual intact",()=>{
 const ui=read("src/LessonDiscoveryMedia.tsx");
 assert.match(ui,/if\(!failed&&\(nativeClipFor\(example\)\|\|released\.length\)\)return/);
 assert.match(ui,/if\(!failed&&preview&&referenceReviewClip\(example\)\)return/);
 assert.match(ui,/:<GreetingDiscoveryPhoto/);assert.match(ui,/kind="video" asset=\{failed\}/);
 assert.match(ui,/onUnavailable=\{asset=>setFailed\(asset\?\?"native:"\+example.chunk\)\}/);
 assert.match(ui,/referrerPolicy="no-referrer"/);
 assert.match(read("src/InlineNativeVideo.tsx"),/onUnavailable\?\.\(\)/);
 for(const p of ["IslandStudy","GreetingRevisionFlow"])assert.match(read("src/"+p+".tsx"),/<StandardLessonTemplate/);
 assert.match(read("src/StandardLessonTemplate.tsx"),/nativeExample=\{view.explore\?p.nativeExample:undefined\}/);
});
