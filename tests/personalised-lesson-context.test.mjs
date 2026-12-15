import test from "node:test";
import assert from "node:assert/strict";
import {personalisedGreetingScene as scene} from "../src/lib/personalised-lesson-context.ts";
test("goal bank personalises safe greeting practice without changing assessments",()=>{
 assert.equal(scene("travel","cat:world","meetup","practice","hello"),"station");
 assert.equal(scene("work","cat:clients","meetup","practice","hello"),"information");
 assert.equal(scene("culture","cat:books","meetup","practice","hello"),"cafe");
 assert.equal(scene("unknown",null,"meetup","practice","hello"),"meetup");
 for(const mode of ["transfer","retention"])assert.equal(scene("travel","cat:world","street",mode,"hello"),"street");
 assert.equal(scene("travel","cat:world","cafe","practice","greet-night"),"cafe");
});
