import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultProfile,defaultAdventure,chooseTarget,upgradeFirstProfileDraft,prepareAdventureDraft,adventureWizardOrder,validFirstTarget,firstTargetKey} from "../src/lib/onboarding.ts";
const p=defaultProfile("test");
test("old profile drafts resume at new target step without losing answers",()=>{
 const old={profile:{...p,known_languages:["fr:basic"],preferred_ai:"gemini"},step:4,version:3,localeChosen:true};
 const next=upgradeFirstProfileDraft(old,p);
 assert.equal(next.version,4);assert.equal(next.step,3);
 assert.deepEqual(next.profile.known_languages,["fr:basic"]);
 assert.equal(next.profile.preferred_ai,"gemini");
 assert.equal(upgradeFirstProfileDraft({...next,step:5,firstTarget:"es-ES"},p).step,5);
 assert.equal(upgradeFirstProfileDraft({...next,step:5,firstTarget:"en-US"},p).step,3);
});
test("first adventure reuses target and asks level before goals, existing journeys unchanged",()=>{
 assert.deepEqual(adventureWizardOrder(false,"es-ES"),[2,1,3,4]);
 assert.deepEqual(adventureWizardOrder(false),[0,1,2,3,4]);
 assert.deepEqual(adventureWizardOrder(true,"es-ES"),[0,1,3,4]);
 assert.equal(validFirstTarget("es-MX"),false);
 const d=prepareAdventureDraft({input:defaultAdventure(),step:0},"es-ES");
 assert.equal(d.input.target_language,"es");assert.equal(d.input.target_locale,"es-ES");
 const resumed={...d,step:2,input:{...d.input,goal:"travel"}};
 assert.deepEqual(prepareAdventureDraft(resumed,"es-ES"),resumed);
 assert.equal(prepareAdventureDraft(resumed,"en-GB").step,0);
 assert.notEqual(firstTargetKey("a"),firstTargetKey("b"));
});
test("target selection precedes other languages, with temporary handoff only",()=>{
 const s=readFileSync(new URL("../src/LearnerApp.tsx",import.meta.url),"utf8");
 assert.match(s,/step===3&&<div className="choices" role="group" aria-label=\{t\("Qual idioma quer aprender\?"\)\}/);
 assert.match(s,/step===4&&<>.*<KnownLanguages/);
 assert.match(s,/step===5&&<Choices/);
 assert.match(s,/saveDraft\(firstTargetKey\(userId\),\{target\}\)/);
 assert.match(s,/clearDraft\(firstTargetKey\(userId\)\)/);
});
