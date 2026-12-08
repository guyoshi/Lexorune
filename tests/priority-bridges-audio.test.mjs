import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {priorityEn,priorityEs,priorityCloze} from "../src/lib/priority-frequency.ts";
import {lexicalSetsForLocale,lexicalCatalogue,lexicalEntries,isLexicalItemId} from "../src/lib/island-lexical.ts";
import {earlyPhases} from "../src/lib/early-island.ts";
import {planLessonReview} from "../src/lib/review.ts";
import {bridgeLanguages,bridgePrompt,languageBridge} from "../src/lib/language-bridges.ts";
import {packPrompt,standardTeachingSlots,parseTeachingSlots} from "../src/lib/locale-route.ts";
import {defaultGameMix,normaliseGameMix} from "../src/lib/sfx.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const ledger=JSON.parse(read("curriculum/planning/high-frequency-100.json"));
test("all 100 reference forms per language have authored contextual models; regional variants preserve IDs and prerequisites",()=>{
 for(const [lang,rows] of [["en",priorityEn],["es",priorityEs]]){
  assert.equal(rows.length,100);assert.deepEqual(rows.map(x=>x[0]).sort(),ledger[lang].map(x=>x.form).sort());
  for(const [form,pt,en,model,translation] of rows){assert.ok(pt&&en&&model&&translation,form);assert.ok(priorityCloze(form,model).includes("___"),form);}
 }
 const ids=new Set();
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const sets=lexicalSetsForLocale(locale).filter(s=>s.priority),entries=sets.flatMap(s=>lexicalEntries(s,locale));
  assert.equal(entries.length,100);assert.equal(lexicalCatalogue(locale).length,164);
  for(const s of sets){assert.ok(s.priority.length>=2&&s.priority.length<=5);assert.ok(earlyPhases.some(p=>p.id===s.phase&&p.chunks.length));for(const e of lexicalEntries(s,locale)){assert.ok(e.cloze.includes("___"));assert.ok(isLexicalItemId(e.id));assert.ok(!ids.has(e.id));ids.add(e.id);}}
 }
 assert.equal(ids.size,400);
});
test("priority forms use contextual recall after learning; not isolated pronunciation assessment or route gate",()=>{
 const id=lexicalCatalogue("es-MX").find(e=>e.id.includes("-freq-")).id,at=new Date("2026-12-08T10:00:00Z");
 const events=[{id:"first",item_id:id,modality:"recognition",result:"correct",created_at:at.toISOString()}];
 assert.deepEqual(planLessonReview([id],events,new Date(+at+86399999),15,[],true,undefined,{dueOnly:true}),[]);
 const next=planLessonReview([id],events,new Date(+at+86400000),15,[],true,undefined,{dueOnly:true});assert.deepEqual(next,[{item_id:id,modality:"recognition"}]);
 assert.ok(planLessonReview([id],events,new Date(+at+86400000),15,[],true,id).every(x=>["recognition","writing"].includes(x.modality)));
 const ui=read("src/LexicalPractice.tsx");assert.match(ui,/entry\.cloze/);assert.doesNotMatch(ui,/approve_phase|locale_phase_approvals/);
});
test("language bridges are level-bounded, optional and never presumed vocabulary evidence",()=>{
 assert.ok(languageBridge("morning","es-ES","pt-BR",["it:basic"])?.includes("buongiorno"));
 assert.equal(languageBridge("my-name","es-ES","pt-BR",["it:basic"]),null);
 assert.ok(languageBridge("my-name","es-MX","pt-BR",["it:intermediate"])?.includes("mi chiamo"));
 assert.equal(languageBridge("my-name","es-MX","pt-BR",[]),null);
 assert.deepEqual(bridgeLanguages(["it:intermediate","es:advanced","invalid:advanced"],"es-MX"),[{code:"it",level:"intermediate"}]);
 assert.equal(bridgePrompt([],"es-MX","pt-BR"),"");
 assert.match(bridgePrompt(["it:basic"],"es-MX","pt-BR"),/autodeclaradas.*basic/);
 const req={id:"req",world_id:"island",target_locale:"es-MX",curriculum_version:"0.1.0"},options=[{id:"island.greet",order:1,phrases:["¡Hola!"]}];
 const standard=standardTeachingSlots(options,"travel");
 assert.deepEqual(parseTeachingSlots(standard,options),standard);
 assert.ok(!packPrompt(req,options,"travel","pt-BR").includes("it:basic"));
 assert.match(packPrompt(req,options,"travel","pt-BR","beginner",["it:basic"]),/"code":"it","level":"basic"/);
 const session=read("src/SessionExchange.tsx");assert.match(session,/shareLanguages\?knownLanguages:\[\]/);assert.match(session,/prompt=\{manualPrompt\}/);assert.match(session,/prompt=\{githubPrompt\}/);
});
test("audio reset uses the established default mix and does not reset adventure or account",()=>{
 assert.deepEqual(normaliseGameMix(null),defaultGameMix);assert.equal(defaultGameMix.effectsVolume,30);assert.equal(defaultGameMix.musicVolume,16);
 const ui=read("src/SettingsView.tsx");assert.match(ui,/setMix\(updateGameMix\(defaultGameMix\)\)/);assert.match(ui,/setHapticOn\(setHapticsEnabled\(true\)\)/);assert.match(ui,/Restaurar padrão/);
});
