import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {createSpeechPlayer} from "../src/lib/speech.ts";
test("speech timeout, successful completion, error, synchronous throw and stale cancellation",async()=>{
 const originalWindow=globalThis.window,originalUtterance=globalThis.SpeechSynthesisUtterance;
 let last,cancelled=0,resumed=0,fail=false,voices=[{lang:"es-ES"}];
 const engine={getVoices:()=>voices,paused:true,resume(){resumed++;this.paused=false;},cancel(){cancelled++;},speak(u){last=u;if(fail)throw Error("engine failure");}};
 globalThis.window={speechSynthesis:engine};globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 const p=createSpeechPlayer(10),states=[];
 try{
 p.play("¡Hola!","es-ES",s=>states.push(s));assert.equal(last.lang,"es-ES");assert.equal(states.at(-1),"playing");assert.equal(resumed,1);
 await new Promise(resolve=>setTimeout(resolve,30));assert.equal(states.at(-1),"fallback");
 p.play("Hola","es-ES",s=>states.push(s));last.onend();assert.equal(states.at(-1),"played");
 p.play("Hola","es-ES",s=>states.push(s));const stale=last.onend;p.stop();const n=states.length;stale();assert.equal(states.length,n);
 p.play("Hola","es-ES",s=>states.push(s));last.onerror();assert.equal(states.at(-1),"fallback");
 fail=true;p.play("Hola","es-ES",s=>states.push(s));assert.equal(states.at(-1),"fallback");
 voices=[{lang:"es-MX"}];p.play("Hola","es-ES",s=>states.push(s));assert.equal(states.at(-1),"fallback");assert.ok(cancelled>0);
 }finally{p.stop();if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;if(originalUtterance===undefined)delete globalThis.SpeechSynthesisUtterance;else globalThis.SpeechSynthesisUtterance=originalUtterance;}
});
test("discovery advances without model playback; repeat requires recording or explicit skip; audio can stop",()=>{
 const s=readFileSync(new URL("../src/IslandStudy.tsx",import.meta.url),"utf8");assert.match(s,/disabled=\{busy\|\|a.kind==="repeat"&&!recordingReady\} onClick=\{\(\)=>void submit\("continue"\)\}/);assert.match(s,/submit\("skip"\)/);assert.match(s,/audio==="playing"\?pauseAudio:speak/);assert.match(s,/audio==="playing"\?t\("Pausar"\):t\("Ouvir"\)/);assert.match(s,/function pauseAudio\(\)\{cancelAuto\(\);speech\.current\.stop\(\);setAudio\("idle"\);\}/);
});
