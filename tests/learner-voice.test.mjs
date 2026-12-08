import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {learnerName,addressLearner,nameOnExercise} from "../src/lib/learner-voice.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("vocatives preserve the chosen name, punctuation and empty-name fallback",()=>{
 assert.equal(addressLearner("Parabéns!"," Guilherme "),"Parabéns, Guilherme!");
 assert.equal(addressLearner("How would you say this?","Alex"),"How would you say this, Alex?");
 assert.equal(addressLearner("Ouça e repita.","Ana Maria"),"Ouça e repita, Ana Maria.");
 assert.equal(addressLearner("Vamos tentar de novo.",""),"Vamos tentar de novo.");
 assert.equal(addressLearner("Correct!","Alex",false),"Correct!");
 assert.equal(learnerName("  José\n  Silva  "),"José Silva");
});
test("exercise names use stable, sparse, distinct instruction and feedback turns",()=>{
 assert.deepEqual(Array.from({length:15},(_,i)=>i).filter(i=>nameOnExercise(i)),[2,7,12]);
 assert.deepEqual(Array.from({length:15},(_,i)=>i).filter(i=>nameOnExercise(i,"feedback")),[4,9,14]);
 assert.equal(nameOnExercise(-1),false);
});
test("personalisation is restricted to learner-facing text",()=>{
 assert.match(read("src/LearnerApp.tsx"),/<LearnerVoiceProvider name=\{profile\?\.display_name\}>/);
 for(const p of ["src/IslandStudy.tsx","src/LessonReview.tsx","src/DailyGoal.tsx"])assert.match(read(p),/const learner=useLearnerName\(\)/);
 assert.match(read("src/IslandStudy.tsx"),/addressLearner\(instruction,learner,study&&nameOnExercise/);
 assert.match(read("src/LexoGreeting.tsx"),/addressLearner\(line.text,profile.display_name/);
});
