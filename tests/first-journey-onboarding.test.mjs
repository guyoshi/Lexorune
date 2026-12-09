import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultProfile,defaultAdventure,chooseTarget,upgradeFirstProfileDraft,prepareAdventureDraft,adventureWizardOrder,validFirstTarget,firstTargetKey,prepareFirstProfileDraft,profileWizardOrder} from "../src/lib/onboarding.ts";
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
test("v5 skips known target and removed questions, preserving draft answers",()=>{const initial={...p,interface_locale:"en-GB"};assert.deepEqual(profileWizardOrder("en-GB"),[0,2,4]);assert.deepEqual(profileWizardOrder(),[0,2,3,4]);const d=prepareFirstProfileDraft({profile:{...p,display_name:"Test",origin_country:"BR",native_language:"pt-BR",preferred_ai:"gemini",known_languages:["fr:basic"]},step:5,version:4,localeChosen:true,firstTarget:"es-ES"},initial,"es-ES");assert.equal(d.step,4);assert.equal(d.profile.interface_locale,"en-GB");assert.equal(d.profile.preferred_ai,"gemini");assert.deepEqual(d.profile.known_languages,["fr:basic"]);assert.equal(d.firstTarget,"es-ES");assert.equal(prepareFirstProfileDraft({profile:p,step:0},initial,"es-ES").step,0);});
test("target asked only when missing; interface and AI removed",()=>{const s=readFileSync(new URL("../src/LearnerApp.tsx",import.meta.url),"utf8");assert.match(s,/profileWizardOrder\(seed\)/);assert.match(s,/step===3&&<div className="choices" role="group"/);assert.match(s,/step===4&&<>.*<KnownLanguages/);assert.doesNotMatch(s,/Qual será o idioma da interface\?|Qual IA prefere usar\?|id="adventure-ui-language"/);assert.match(s,/saveFirstTarget\(userId,target\)/);assert.match(s,/clearFirstTarget\(userId\)/);assert.match(s,/markFirstTargetReset\(userId\)/);assert.match(s,/initialTargetAfterReset\(userId,initialTarget\)/);assert.match(s,/wizard-personalisation/);assert.match(s,/Sua aventura está pronta/);});
