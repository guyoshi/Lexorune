import test from "node:test";
import assert from "node:assert/strict";
import {audioFeedbackKind} from "../src/lib/audio-feedback.ts";
import {readFileSync} from "node:fs";
test("one result, local failure never contradicts confirmed meaning",()=>{
 for(const local of ["unavailable","reference","pending","no-signal","practice","quiet"])assert.equal(audioFeedbackKind(local,{kind:"correct"}),"understood");
 assert.equal(audioFeedbackKind("no-signal",{kind:"incorrect"}),"meaning-different");
 assert.equal(audioFeedbackKind("no-signal",{kind:"unavailable"}),"pronunciation-only");
 assert.equal(audioFeedbackKind("unavailable",{kind:"uncertain"}),"meaning-uncertain");
 assert.equal(audioFeedbackKind("no-signal",null),null);
 assert.equal(audioFeedbackKind("unavailable",{kind:"pending"}),null);
 assert.equal(audioFeedbackKind("no-signal",{kind:"idle"}),"no-signal");
 assert.equal(audioFeedbackKind("unavailable"),"unavailable");
 assert.equal(audioFeedbackKind("pending"),null);
});
test("shared in-flow Lexo feedback, accessible motion and no duplicate semantic result",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 assert.match(read("src/PronunciationPractice.tsx"),/onState=\{setMeaning\}/);
 assert.doesNotMatch(read("src/LessonOralBeta.tsx"),/lesson-oral-result/);
 const css=read("src/lesson-guidance.css");
 assert.match(css,/lexo-audio-feedback-fade/);
 assert.match(css,/prefers-reduced-motion:reduce[^\n]*lexo-audio-feedback/);
 assert.doesNotMatch(css,/\.lexo-audio-feedback[^{}]*\{[^}]*(position:fixed|position:absolute)/);
 assert.match(read("src/StandardLessonTemplate.tsx"),/LessonFeedback audio=\{kind==="listen"\|\|kind==="repeat"\}/);
});
