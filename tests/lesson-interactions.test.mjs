import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("primary lesson action stays anchored in compact mobile layout after feedback",()=>{
 const css=read("src/styles.css");
 assert.match(css,/\.lesson-fit \.lesson-primary\{position:fixed/);
 assert.match(css,/\.lesson-fit:has\(\.lesson-primary\)\{padding-bottom:/);
 assert.match(css,/\.lesson-fit\[data-feedback=true\]/);
 for(const p of ["IslandStudy","GreetingRevisionFlow","LessonReview"]){const s=read("src/"+p+".tsx");assert.match(s,/lesson-fit/);assert.match(s,p==="LessonReview"?/className="lesson-primary"/:/<StandardLessonTemplate/);}
 assert.match(read("src/StandardLessonTemplate.tsx"),/className="lesson-primary"/);
});
test("recording shares hold semantics and cancels pending permissions",()=>{
 const h=read("src/lib/use-hold-recording.ts");
 for(const event of ["onPointerDown","onPointerUp","onPointerCancel","onLostPointerCapture","onKeyDown","onKeyUp"])assert.ok(h.includes(event));
 assert.match(h,/setPointerCapture/);
 const p=read("src/PronunciationPractice.tsx"),c=read("src/StudioLexoChat.tsx");
 assert.match(p,/permissionPending\.current/);assert.match(c,/token!==requestEpoch\.current/);
 for(const name of ["PronunciationPractice","StudioLexoChat","LessonReview"])assert.match(read("src/"+name+".tsx"),/useHoldRecording/);
});
test("received-message sound is the verified creator asset and only plays on actual learner replies",()=>{
 const bytes=readFileSync(new URL("../public/audio/sfx/lexo-message-received.mp3",import.meta.url));
 assert.equal(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),"722079958d170dace755c9db9e87d27d64222de2");
 assert.match(read("src/StudioLexoChat.tsx"),/if\(learner\)playSfx\("messageReceived"\)/);
 assert.match(read("src/lib/sfx.ts"),/messageReceived:file\("lexo-message-received"\)/);
});

test("repeat activities require completed recording or explicit skip, never a pronunciation grade",async()=>{
 const {recordingAttemptReady}=await import("../src/lib/pronunciation-practice.ts");
 assert.equal(recordingAttemptReady("idle",false,0,"unknown"),false);
 assert.equal(recordingAttemptReady("recording",true,2000,"usable"),false);
 assert.equal(recordingAttemptReady("ready",true,100,"unknown"),false);
 assert.equal(recordingAttemptReady("ready",false,1000,"usable"),false);
 assert.equal(recordingAttemptReady("ready",true,1000,"quiet"),false);
 assert.equal(recordingAttemptReady("ready",true,1000,"usable"),true);
 assert.equal(recordingAttemptReady("ready",true,1000,"unknown"),true);
 assert.equal(recordingAttemptReady("ready",true,1000,"clipped"),true);
 for(const name of ["IslandStudy","GreetingRevisionFlow"]){const code=read("src/"+name+".tsx");
 assert.match(code,/recordedStep===recordingStep/);
 assert.match(code,/kind==="repeat"&&value==="continue"&&!recordingReady/);
 assert.match(code,/<StandardLessonTemplate/);
 assert.match(code,/onRecordingReady=\{ready=>setRecordedStep/);

 }
 const shared=read("src/StandardLessonTemplate.tsx");assert.match(shared,/speech-skip-link/);assert.match(shared,/p.onSubmit\("skip"\)/);assert.match(shared,/disabled=\{!view.canSubmit\}/);
 assert.match(read("src/PronunciationPractice.tsx"),/recordingAttemptReady\(state,!!url,recordedMs,quality\)/);
});
