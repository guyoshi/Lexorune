import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {referenceReviewClip} from "../src/lib/native-review-clips.ts";
import {approvedNativeClips,nativeClipFor} from "../src/lib/native-examples.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("review clips are separate from approved course media, only at the introductory greeting",()=>{
 for(const [variant,phrase,region] of [["en-US","Hello!","United States"],["en-GB","Hello!","United States"],["es-MX","¡Hola!","Honduras"],["es-ES","¡Hola!","Honduras"]]){
 const key={phase:"island.greet",chunk:"hello",variant,phrase};const c=referenceReviewClip(key);
 assert.equal(c.region,region);assert.ok(c.end-c.start>1&&c.end-c.start<=12);
 assert.equal(new URL(c.src).origin,"https://upload.wikimedia.org");assert.ok(c.timedText.includes("TimedText:"));
 assert.equal(nativeClipFor(key),undefined);
 assert.equal(referenceReviewClip({...key,chunk:"bye"}),undefined);
 }
 assert.equal(approvedNativeClips.length,0);
});
test("video review is limited to preview, user-initiated and dismissible",()=>{
 const c=read("src/ReferenceVideoReview.tsx"),flow=read("src/GreetingRevisionFlow.tsx");
 assert.match(flow,/previewClock&&study&&a.kind==="discover"&&!feedback&&<ReferenceVideoReview/);
 assert.doesNotMatch(read("src/IslandStudy.tsx"),/ReferenceVideoReview/);
 assert.match(c,/setLoading\(true\);v.src=clip.src/);
 assert.match(c,/currentTime>=clip.end/);assert.match(c,/video.current\?\.pause\(\)/);
 assert.match(c,/Video unavailable. Continue with the model audio/);
 assert.doesNotMatch(c,/autoPlay|iframe|invokeNativeAi/);
});
