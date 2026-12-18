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
 const s=readFileSync(new URL("../src/IslandStudy.tsx",import.meta.url),"utf8");const shared=readFileSync(new URL("../src/StandardLessonTemplate.tsx",import.meta.url),"utf8");assert.match(s,/<StandardLessonTemplate/);assert.match(shared,/disabled=\{!view.canSubmit\}/);assert.match(shared,/p.onSubmit\("skip"\)/);assert.match(shared,/audio==="playing"\?p.onStop:p.onPlay/);assert.match(shared,/Parar áudio/);assert.match(s,/function pauseAudio\(\)\{cancelAuto\(\);speech\.current\.stop\(\);setAudio\("idle"\);\}/);
});

test("cold-start network voice retries once without replaying speech already started",async()=>{
 const originalWindow=globalThis.window,originalUtterance=globalThis.SpeechSynthesisUtterance;
 const calls=[],states=[];globalThis.window={speechSynthesis:{getVoices:()=>[{lang:"en-GB"}],cancel(){},speak(u){calls.push(u);}}};globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
 const p=createSpeechPlayer(1500);
 try{
 p.play("Hello","en-GB",s=>states.push(s));calls[0].onerror({error:"network"});assert.equal(states.at(-1),"playing");
 await new Promise(r=>setTimeout(r,300));assert.equal(calls.length,2);calls[1].onstart();calls[1].onend();assert.equal(states.at(-1),"played");
 p.play("Hello","en-GB",s=>states.push(s));calls[2].onerror({error:"synthesis-failed"});p.stop();await new Promise(r=>setTimeout(r,300));assert.equal(calls.length,3);
 p.play("Hello","en-GB",s=>states.push(s));calls[3].onstart();calls[3].onerror({error:"network"});assert.equal(states.at(-1),"fallback");
 }finally{p.stop();if(originalWindow===undefined)delete globalThis.window;else globalThis.window=originalWindow;if(originalUtterance===undefined)delete globalThis.SpeechSynthesisUtterance;else globalThis.SpeechSynthesisUtterance=originalUtterance;}
});
