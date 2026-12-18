import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {referenceReviewClip} from "../src/lib/native-review-clips.ts";
import {approvedNativeClips,nativeClipFor} from "../src/lib/native-examples.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("review clips are separate from approved course media, only at explicitly matched introductory greetings",()=>{
 for(const [variant,phrase,region] of [["es-MX","¡Hola!","Honduras"],["es-ES","¡Hola!","Honduras"]]){
 const key={phase:"island.greet",chunk:"hello",variant,phrase};const c=referenceReviewClip(key);
 assert.equal(c.region,region);assert.ok(c.end-c.start>1&&c.end-c.start<=12);
 assert.equal(new URL(c.src).origin,"https://upload.wikimedia.org");assert.ok(c.timedText.includes("TimedText:"));
 assert.equal(nativeClipFor(key),undefined);
 assert.equal(referenceReviewClip({...key,chunk:"bye"}),undefined);
 }
 for(const variant of ["en-US","en-GB"]){
 const key={phase:"island.greet",chunk:"hello",variant,phrase:"Hello!"};const c=referenceReviewClip(key);
 assert.equal(c.id,"review-blender-sprite-fright-hello");assert.equal(c.transcript,"Hello, Mr. Snail!");assert.equal(c.licence,"CC BY 4.0");assert.equal(c.start,17.375);assert.equal(c.end,19.458);assert.match(c.region,/accent unverified/);
 assert.equal(nativeClipFor(key),undefined);
 }
 assert.equal(approvedNativeClips.length,0);
});
test("video review is limited to preview, user-initiated and dismissible",()=>{
 const c=read("src/ReferenceVideoReview.tsx"),flow=read("src/GreetingRevisionFlow.tsx");
 assert.match(flow,/previewNative=\{!!previewClock\}/);assert.match(flow,/<StandardLessonTemplate/);assert.match(read("src/StandardLessonTemplate.tsx"),/nativeExample=\{view.explore\?p.nativeExample:undefined\}/);assert.match(read("src/lib/standard-lesson-template.ts"),/explore:study&&kind==="discover"&&!feedback/);assert.match(read("src/LessonDiscoveryMedia.tsx"),/!failed&&preview&&referenceReviewClip\(example\)/);
 assert.doesNotMatch(read("src/IslandStudy.tsx"),/ReferenceVideoReview/);
 assert.match(c,/<InlineNativeVideo/);
 const inline=read("src/InlineNativeVideo.tsx");
 assert.match(inline,/className="native-video-play"/);
 assert.match(inline,/v.currentTime>=end/);assert.match(inline,/video.current\?\.pause\(\)/);
 assert.match(inline,/if\(failed\)return null/);
 assert.doesNotMatch(inline,/autoPlay|iframe|invokeNativeAi/);
 assert.doesNotMatch(c,/Load video|Play excerpt|Test video/);
});

test("morning uses caption bounds; NASA afternoon includes audible-speech review margins without promotion",()=>{for(const variant of ["en-GB","en-US"])for(const [chunk,phrase,start,end] of [["morning","Good morning!",149.504,151.586],["greet-afternoon","Good afternoon!",370,379]]){const key={phase:"island.greet",chunk,variant,phrase},clip=referenceReviewClip(key);assert.ok(clip);assert.equal(clip.start,start);assert.equal(clip.end,end);assert.match(clip.region,/rights pending/);assert.equal(nativeClipFor(key),undefined);assert.equal(referenceReviewClip({...key,variant:"es-MX"}),undefined);assert.equal(referenceReviewClip({...key,phrase:"Good night!"}),undefined);}});

test("all English greetings now have exact caption-matched preview; Spanish gaps remain explicit",()=>{const phrases={hello:"Hello!",morning:"Good morning!","greet-afternoon":"Good afternoon!","greet-evening":"Good evening!","greet-night":"Good night!",bye:"Goodbye!","greet-day":"Have a good day."};for(const variant of ["en-GB","en-US"])for(const [chunk,phrase] of Object.entries(phrases)){const key={phase:"island.greet",chunk,variant,phrase};assert.ok(referenceReviewClip(key),chunk);assert.equal(nativeClipFor(key),undefined);}for(const variant of ["es-ES","es-MX"]){for(const [chunk,phrase] of [["morning","¡Buenos días!"],["greet-afternoon","¡Buenas tardes!"],["greet-night","¡Buenas noches!"],["bye","¡Adiós!"]])assert.ok(referenceReviewClip({phase:"island.greet",chunk,variant,phrase}));for(const [chunk,phrase] of [["greet-day","Que tengas un buen día."]])assert.equal(referenceReviewClip({phase:"island.greet",chunk,variant,phrase}),undefined);}});

test("lesson preview never exposes original-video navigation; editorial review retains source links",()=>{
 const preview=read("src/ReferenceVideoReview.tsx"),inline=read("src/InlineNativeVideo.tsx"),lesson=read("src/LessonDiscoveryMedia.tsx");
 assert.match(preview,/editorial=false/);assert.match(preview,/\{editorial&&<p><a href=\{clip.source\}/);assert.match(preview,/failed&&editorial/);assert.doesNotMatch(lesson,/editorial/);
 assert.match(read("src/StudioNativeMediaReview.tsx"),/<ReferenceVideoReview example=\{row\} editorial\/>/);assert.match(inline,/<Tip kind="info"/);assert.doesNotMatch(inline,/native-video-credit|ⓘ/);
});

test("NASA greeting has pre-roll and trailing context around its published cue",()=>{const c=referenceReviewClip({phase:"island.greet",chunk:"greet-afternoon",variant:"en-US",phrase:"Good afternoon!"});assert.ok(c.start<=375.541-3);assert.ok(c.end>=377.076+1);assert.ok(c.end-c.start<=12);});
