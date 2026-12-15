import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {mediaSpeeds,mediaSpeed,applyMediaSpeed,nextMediaSpeed,mediaSpeedLevel} from "../src/lib/media-speed.ts";
import {createRecordedBookPlayer} from "../src/lib/collections/book-audio.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("three optional playback speeds preserve pitch and reject unknown settings",()=>{
 assert.deepEqual(mediaSpeeds,[1,.85,.7]);assert.equal(mediaSpeed(2),1);assert.equal(mediaSpeed(NaN),1);assert.equal(mediaSpeed(.7),.7);
 const media={defaultPlaybackRate:1,playbackRate:1,preservesPitch:false};applyMediaSpeed(media,.7);assert.deepEqual(media,{defaultPlaybackRate:.7,playbackRate:.7,preservesPitch:true});applyMediaSpeed(null,1);
});
test("recorded audiobook rate applies before first play, changes live, and persists across cues",()=>{
 const heard=[],states=[];let audio;
 const player=createRecordedBookPlayer(path=>audio={src:path,preservesPitch:false,playbackRate:1,defaultPlaybackRate:1,play(){heard.push(this.playbackRate);return Promise.resolve();},pause(){},removeAttribute(){},load(){}},1000,0);
 player.setRate(.7);player.play("/one.webm",s=>states.push(s));assert.equal(heard[0],.7);assert.equal(audio.preservesPitch,true);
 player.setRate(.85);assert.equal(audio.playbackRate,.85);audio.onended();player.play("/two.webm",s=>states.push(s));assert.equal(heard[1],.85);audio.onended();assert.deepEqual(states,["playing","played","playing","played"]);
});
test("reader, local film and native clips expose controls without changing media timeline",()=>{
 const room=read("src/RoomCollection.tsx");assert.ok(room.includes("<MediaSpeedControl rate={rate}"));assert.ok(room.includes("recorded.current.setRate(rateRef.current)"));assert.ok(room.includes("book.locale,notify,rateRef.current"));assert.ok(room.includes("<MediaSpeedControl rate={filmRate}"));assert.equal(room.split("applyMediaSpeed(v,filmRate)").length-1,2);assert.ok(room.includes("p.render(video.current?.currentTime??0)"));assert.ok(room.includes("cueAt(cues,now)"));
 assert.ok(read("src/InlineNativeVideo.tsx").includes("applyMediaSpeed(v,rate)"));assert.ok(read("src/ExternalVideoPlayer.tsx").includes('embed.kind==="mp4"&&<MediaSpeedControl'));
 const course=read("src/lib/course-audio.ts");assert.ok(course.includes("if(context&&rate===1)"));assert.ok(course.includes("applyMediaSpeed(player,rate)"));assert.ok(read("src/lib/speech.ts").includes("utterance.rate=.85*mediaSpeed(rate)"));
});

test("single speed icon cycles normal, slow, medium, normal and is not a select",()=>{
 let rate=1;assert.equal(mediaSpeedLevel(rate),3);rate=nextMediaSpeed(rate);assert.equal(rate,.7);assert.equal(mediaSpeedLevel(rate),1);rate=nextMediaSpeed(rate);assert.equal(rate,.85);assert.equal(mediaSpeedLevel(rate),2);assert.equal(nextMediaSpeed(rate),1);
 const control=read("src/MediaSpeedControl.tsx");assert.match(control,/onClick=\{\(\)=>onChange\(next\)\}/);assert.match(control,/aria-label=\{label\}/);assert.doesNotMatch(control,/<select/);assert.match(read("src/InlineNativeVideo.tsx"),/className="native-video-tools"><MediaSpeedControl/);
});
