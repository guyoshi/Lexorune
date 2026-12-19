import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {lessonOralBetaTask} from "../src/lib/lesson-oral-beta.ts";import {oralIntent} from "../supabase/functions/_shared/guardian-intent.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("only adult opt-in supported single-intent lesson tasks map to existing beta rubrics",()=>{const t=lessonOralBetaTask("island.need",["like-water"],"en-GB",true);assert.deepEqual(t,{form:0,ordinal:7});assert.equal(oralIntent(t.form,t.ordinal),"water");assert.equal(lessonOralBetaTask("island.help",["lost","can-help"],"en-GB",true),undefined);assert.equal(lessonOralBetaTask("island.courtesy",["thanks"],"en-GB",true),undefined);assert.equal(lessonOralBetaTask("island.need",["like-water"],"en-GB",false),undefined);assert.equal(lessonOralBetaTask("island.need",["like-water"],"fr-FR",true),undefined);});
test("learner feedback shares captured recording and never changes receipts or local grading",()=>{const p=read("src/PronunciationPractice.tsx"),b=read("src/LessonOralBeta.tsx");assert.match(p,/oralBetaActive=!!\(!lab&&state==="ready"/);assert.match(p,/recording=\{captured.current\}/);const transport=read("src/lib/speech-recognition.ts");assert.match(transport,/guardian-audio-beta/);assert.match(transport,/speech-recognise/);assert.match(b,/Autorizar envio e verificar/);assert.match(b,/howToSeenAccount\("oral-consent"\)/);assert.match(b,/markHowToSeenAccount\("oral-consent"\)/);assert.match(transport,/official!==false/);assert.doesNotMatch(b,/submit\(|onRecordingReady|guardian_assessment_receipts|guardian_rescues/);assert.match(read("src/IslandStudy.tsx"),/oralBetaTask=\{lessonOralBetaTask/);});

test("meaning feedback publishes only distinct states and does not depend on parent callback identity",()=>{const b=read("src/LessonOralBeta.tsx");assert.match(b,/stateSink\.current=onState/);assert.match(b,/prev\?\.kind===next\.kind&&prev\.text===next\.text&&prev\.reason===next\.reason/);assert.match(b,/reported\.current=next;stateSink\.current\(next\)/);assert.match(b,/\},\[result,consent,busy\]\)/);});

import {createRecordingRecognitionGate} from "../src/lib/recording-recognition-gate.ts";
test("recognition, feedback and transcript have unique React keys for a recording",()=>{
 const p=read("src/PronunciationPractice.tsx");
 assert.match(p,/<LessonOralBeta key=\{"recognition:"\+url\}/);
 assert.match(p,/<SpeechTranscript key=\{"transcript:"\+url\}/);
 assert.match(p,/<LexoAudioFeedback key=\{"feedback:"\+url\+":"\+resultKind\}/);
});
test("automatic recognition is single-flight and retained across remounts, explicit retry is a new attempt",async()=>{
 const gate=createRecordingRecognitionGate(),recording=new Blob(["first"]);let calls=0;
 const start=async()=>++calls;
 const first=gate(recording,start),second=gate(recording,start);
 assert.equal(first,second);assert.equal(await first,1);assert.equal(await gate(recording,start),1);
 assert.equal(await gate(recording,start,true),2);assert.equal(await gate(recording,start),2);
 assert.equal(await gate(new Blob(["second"]),start),3);
 assert.match(read("src/LessonOralBeta.tsx"),/await recogniseOnce\(recording,/);
});
