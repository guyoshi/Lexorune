import test from "node:test";
import assert from "node:assert/strict";
import {localFirstSpeechRoute as route} from "../src/lib/local-first-speech.ts";
import {readFileSync} from "node:fs";
test("local repetition waits for the local engine and skips external speech checks when useful",()=>{
 const input={localAvailable:true,quality:"good",requested:false};
 for(const localKind of ["no-signal","practice","natural-variation","idle"])assert.equal(route({...input,localKind}),"local");
 assert.equal(route({...input,localKind:"pending"}),"wait");
 for(const localKind of ["unavailable","reference","uncertain","coverage"])assert.equal(route({...input,localKind}),"remote");
 assert.equal(route({...input,localKind:"no-signal",requested:true}),"remote");
 assert.equal(route({...input,localKind:"idle",localAvailable:false}),"remote");
 for(const quality of ["quiet","clipped"])assert.equal(route({...input,localKind:"idle",quality,localAvailable:false}),"local");
 assert.equal(route({...input,localKind:"quiet",requested:true}),"remote");
});
test("local first and explicit transcription share captured blob, no auto-upload while waiting",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const p=read("src/PronunciationPractice.tsx"),s=read("src/SpeechTranscript.tsx");
 assert.match(p,/speechRoute==="remote"/);
 assert.match(p,/localAvailable:canAssess&&!assessmentTask/);
 assert.match(p,/setTranscriptRequested\(false\)/);
 assert.match(p,/recording=\{captured.current\}/);
 assert.match(s,/Transcrever áudio/);
 assert.match(s,/onClick=\{onRequest\}/);
});
