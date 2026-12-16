import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("opening sound is armed only by the loaded adventure screen, never during sign-up",()=>{
 const learner=read("src/LearnerApp.tsx"),home=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx");
 assert.doesNotMatch(learner,/useLearnerOpening/);
 assert.match(learner,/openingSound=\{studioAccess==="ordinary"&&!loading&&!error\}/);
 assert.match(home,/useLearnerOpening\(openingSound&&!!data&&!failed\)/);
 assert.equal((home.match(/useLearnerOpening\(/g)??[]).length,1);
});
test("opening is armed only after paint, with cancellation on screen exit",()=>{
 const hook=read("src/lib/use-learner-opening.ts");
 assert.match(hook,/requestAnimationFrame\(\(\)=>\{second=requestAnimationFrame/);
 assert.match(hook,/cancelAnimationFrame\(first\);cancelAnimationFrame\(second\);setLearnerOpeningReady\(false\)/);
});
test("unlock gestures alone never authorize opening; asynchronous playback is gated",()=>{
 const s=read("src/lib/sfx.ts");
 assert.match(s,/launchAttempted=false,launchReady=false/);
 assert.match(s,/function tryOpening\(\)\{if\(launchAttempted\|\|!launchReady/);
 assert.match(s,/if\(!playSfx\("launch"\)\)return false;launchAttempted=true/);
 assert.equal((s.match(/name==="launch"&&!launchReady/g)??[]).length,3);
 const unlock=s.slice(s.indexOf(" function unlock()"),s.indexOf(" const onClick="));
 assert.doesNotMatch(unlock,/playSfx\("launch"\)|launchReady=true/);
});
