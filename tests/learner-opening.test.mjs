import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("opening sound is armed only by the loaded adventure screen, never during sign-up",()=>{
 const learner=read("src/LearnerApp.tsx"),home=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx");
 assert.doesNotMatch(learner,/useLearnerOpening/);
 assert.match(learner,/openingSound=\{studioAccess==="ordinary"&&!loading&&!error\}/);
 assert.match(home,/useLearnerOpening\(transitionReady&&openingSound&&!!data&&!failed\)/);
 assert.equal((home.match(/useLearnerOpening\(/g)??[]).length,1);
});
test("opening is armed only after paint, with cancellation on screen exit",()=>{
 const hook=read("src/lib/use-learner-opening.ts");
 assert.match(hook,/requestAnimationFrame\(\(\)=>\{second=requestAnimationFrame/);
 assert.match(hook,/cancelAnimationFrame\(first\);cancelAnimationFrame\(second\);setLearnerOpeningReady\(false\)/);
});
test("opening attempts once after paint, never from unlock gestures",()=>{
 const s=read("src/lib/sfx.ts");
 assert.match(s,/function tryOpening\(\)\{if\(launchAttempted\|\|!launchReady\)return/);
 assert.match(s,/const audio=prepareOpening\(\);launchAttempted=true/);
 assert.match(s,/audio\.play\(\)\.catch/);
 assert.match(s,/function unlock\(\)\{cancelPendingOpening\(\)/);
 assert.equal((s.match(/tryOpening\(\)/g)??[]).length,2);
});
test("direct startup playback works without prior click and never retries blocked playback",async()=>{
 const originalAudio=globalThis.Audio,originalDoc=globalThis.document;let plays=0,stops=0,blocked=false;
 class MockAudio{constructor(url){assert.equal(url,"/audio/sfx/app-opening.mp3");}play(){plays++;if(blocked)return Promise.reject(Error("NotAllowedError"));this.onplaying?.();return Promise.resolve();}pause(){stops++;}removeAttribute(){}load(){}}
 globalThis.Audio=MockAudio;globalThis.document={hidden:false};
 try{
  const allowed=await import("../src/lib/sfx.ts?opening=allowed");assert.equal(plays,0);allowed.setLearnerOpeningReady(true);assert.equal(plays,1);allowed.setLearnerOpeningReady(false);assert.equal(stops,1);allowed.setLearnerOpeningReady(true);assert.equal(plays,1);
  blocked=true;const denied=await import("../src/lib/sfx.ts?opening=denied");denied.setLearnerOpeningReady(true);await Promise.resolve();assert.equal(plays,2);denied.setLearnerOpeningReady(false);denied.setLearnerOpeningReady(true);assert.equal(plays,2);assert.equal(denied.playSfx("launch"),false);
 }finally{if(originalAudio===undefined)delete globalThis.Audio;else globalThis.Audio=originalAudio;if(originalDoc===undefined)delete globalThis.document;else globalThis.document=originalDoc;}
});
