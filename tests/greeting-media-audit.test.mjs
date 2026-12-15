import test from "node:test";
import assert from "node:assert/strict";
import {greetingManifest} from "../src/lib/worlds/island/greeting-authoring.ts";
import {nativeReviewRows} from "../src/lib/native-media-review.ts";
import {islandAudioInventory} from "../src/lib/worlds/island/island-audio-inventory.ts";
import {courseAudioKey} from "../src/lib/audio-key.ts";
import {readFileSync} from "node:fs";
test("greeting manifesto and editorial review agree on candidate by locale, chunk and sense",()=>{
 const rows=nativeReviewRows();
 for(const v of greetingManifest().variants){
  for(const m of v.media){
   const row=rows.find(r=>r.variant===v.language.locale&&r.chunk===m.chunkId&&(r.sense===m.sense||r.sense==="default"));
   assert.ok(row,JSON.stringify(m));
   if(m.video.status!=="approved")assert.equal(m.video.status,row.clip?"candidate":"missing");
   if(m.video.status==="candidate")assert.equal(m.video.reference,row.clip.id);
  }
  if(v.language.locale.startsWith("es")){
   assert.equal(v.media.find(m=>m.chunkId==="greet-night"&&m.sense==="night-arrival").video.status,"candidate");
   assert.equal(v.media.find(m=>m.chunkId==="greet-night"&&m.sense==="night-farewell").video.status,"missing");
  }
 }
});
test("greeting inventory covers authored model, dialogue, listening and retention audio, with stable role keys",async()=>{
 const rows=(await islandAudioInventory()).filter(r=>r.lessons.includes("island.greet"));
 const summary=[];
 for(const v of greetingManifest().variants){
  const locale=v.language.locale,audio=rows.filter(r=>r.locale===locale);
  assert.ok(audio.some(r=>r.voiceRole));assert.ok(audio.some(r=>r.uses.includes("dialogue")));assert.ok(audio.some(r=>r.uses.includes("retention")));
  for(const m of v.media)assert.ok(audio.some(r=>r.text===m.audio.phrase&&!r.voiceRole),m.audio.phrase);
  for(const r of audio)assert.equal(r.key,await courseAudioKey(locale,r.text,r.voiceRole));
  summary.push({locale,audioKeys:audio.length,audioBytes:audio.reduce((n,r)=>n+new TextEncoder().encode(r.text).length,0),videoScopes:v.media.length,candidates:v.media.filter(m=>m.video.status==="candidate").length,missing:v.media.filter(m=>m.video.status==="missing").length,approved:v.media.filter(m=>m.video.status==="approved").length});
 }
 assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 console.log("GREETING_MEDIA_AUDIT",JSON.stringify(summary));
});
test("editorial playback indicator listens to media events and cannot approve a candidate",()=>{
 const player=readFileSync("src/InlineNativeVideo.tsx","utf8"),preview=readFileSync("src/ReferenceVideoReview.tsx","utf8");
 assert.match(player,/onPlaying=\{\(\)=>\{[^}]*onPlaybackStarted\?\.\(\)/);
 assert.match(player,/onTimeUpdate=\{e=>\{[^}]*onPlaybackEnd\?\.\(\)/);
 assert.match(preview,/onPlaybackStarted=\{\(\)=>setPlayback/);
 assert.doesNotMatch(preview,/native_review_save|status:"approved"/);
});
