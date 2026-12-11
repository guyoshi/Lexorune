import {referenceInventory} from "../src/lib/worlds/island/reference-inventory.ts";
import {readFileSync} from "node:fs";
import {referenceActivities} from "../src/lib/worlds/island/reference-lessons.ts";
import {referenceCompositions,checkComposition,compositionVariants} from "../src/lib/worlds/island/reference-compositions.ts";
import {referenceUnits} from "../src/lib/worlds/island/reference-units.ts";
import {target} from "../src/lib/early-island.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {islandDialogues,dialogueChunk,dialogueTurn,taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues.ts";
import {islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("dialogue coverage and prior teaching "+locale,()=>{
 const ids=["island.greet",...islandReferenceLessons.map(l=>l.id)];
 assert.equal(Object.keys(islandDialogues).length,24);
 for(const id of ids){const known=taughtDialogueIds(id,locale),turns=islandDialogues[id];assert.ok(turns.length>=2&&turns.length<=3,id);
  for(const t of turns){for(const key of [...t.audio,...(t.kind==="speak"?t.answers:[])])assert.ok(known.has(dialogueChunk(key,locale).id),id+":"+key);
   if(t.kind==="listen")assert.ok(t.correct>=0&&t.correct<t.choices.length);
  }
 }
});

test("each fresh unit has separate contexts",()=>{for(const u of referenceUnits){assert.notEqual(u.transfer.pt,u.retention.pt,u.chunk.id);assert.notEqual(u.transfer.en,u.retention.en,u.chunk.id);}});
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("cumulative creation "+locale,()=>{
 for(const [id,spec] of Object.entries(referenceCompositions)){const known=taughtDialogueIds(id,locale);
  for(const key of [...spec.first,...spec.second])assert.ok(known.has(dialogueChunk(key,locale).id),id+":"+key);
  const a=spec.first[0],b=spec.second.find(k=>!spec.distinct||k!==a);
  assert.ok(b,id);assert.ok(checkComposition(id,locale,[target(dialogueChunk(a,locale),locale),target(dialogueChunk(b,locale),locale)]),id);
  assert.equal(checkComposition(id,locale,["",""]),false);
 }
});

for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("cumulative review only covers taught units "+locale,()=>{
 for(const lesson of islandReferenceLessons){const taught=taughtDialogueIds(lesson.id,locale),local=new Set(lesson.units.map(u=>u.chunk.id));const review=referenceActivities(lesson.id,locale,"retention");
  const prior=review.filter(a=>!local.has(a.chunk.id));assert.equal(prior.length,2,lesson.id);
  for(const a of review){assert.ok(taught.has(a.chunk.id),lesson.id+":"+a.chunk.id);for(const option of a.options)assert.ok(taught.has(option.id));}
 }
});

for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("linked source audit "+locale,()=>{
 const inventory=referenceInventory(locale),audit=JSON.parse(readFileSync(new URL("../curriculum/worlds/01-island/audit-"+locale.slice(0,2)+".json",import.meta.url),"utf8"));
 assert.equal(audit.entries.length,203);assert.equal(inventory.lessons,24);
 const essential=audit.entries.filter(e=>e.decision==="nucleo-existente"||e.decision==="nucleo-ilha-proposto");
 const missing=essential.filter(e=>!inventory.sources.includes(e.id));
 assert.deepEqual(missing.map(e=>e.id),[],"unlinked proposed core (link is not sense/mastery)");
});

for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("dialogue responds to a verified prior intention "+locale,()=>{
 const utterance=key=>target(dialogueChunk(key,locale),locale);
 assert.deepEqual(dialogueTurn("island.state.1",1,locale,utterance("sad")).audio,["sorry"]);
 assert.deepEqual(dialogueTurn("island.state.1",1,locale,utterance("happy")).audio,["okay"]);
 assert.deepEqual(dialogueTurn("island.state.1",1,locale,"unrecognised").audio,["okay"]);
 assert.deepEqual(dialogueTurn("island.location.1",1,locale,utterance("where-station")).audio,["here"]);
 assert.deepEqual(dialogueTurn("island.location.1",1,locale,utterance("toilet")).audio,["there"]);
 for(const id of ["island.state.1","island.location.1"]){const known=taughtDialogueIds(id,locale);for(const key of islandDialogues[id][0].answers){const turn=dialogueTurn(id,1,locale,utterance(key));for(const word of [...turn.audio,...turn.answers])assert.ok(known.has(dialogueChunk(word,locale).id),id+":"+word);}}
});

for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("productive slots use taught nouns and reject future vocabulary "+locale,()=>{
 const es=locale.startsWith("es");
 assert.ok(checkComposition("island.have.1",locale,es?["Tengo un mapa","No"]:["I have a phone","No"]));
 assert.ok(checkComposition("island.need.1",locale,es?["Necesito una llave","Quisiera un mapa"]:["I need a key","I'd like a map"]));
 assert.ok(checkComposition("island.need.2",locale,es?["Quisiera pan","Dos cafés, por favor"]:["Can I have some bread","I'd like two coffees"]));
 assert.ok(!compositionVariants("island.have.1",locale,"have-map").includes(es?"Tengo un café":"I have a coffee"));
 assert.ok(!checkComposition("island.need.1",locale,es?["No necesito agua","Quisiera un mapa"]:["I don't need water","I'd like a map"]));
});

for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("every lesson after greetings explicitly reuses a previous expression in dialogue or composition "+locale,()=>{
 for(const lesson of islandReferenceLessons){const local=new Set(lesson.units.map(u=>u.chunk.id)),known=taughtDialogueIds(lesson.id,locale),prior=new Set([...known].filter(k=>!local.has(k))),turns=islandDialogues[lesson.id],composition=referenceCompositions[lesson.id];
 const refs=[...turns.flatMap(t=>[...t.audio,...(t.kind==="speak"?t.answers:[])]),...composition.first,...composition.second].map(k=>dialogueChunk(k,locale).id);
 assert.ok(refs.some(k=>prior.has(k)),lesson.id);
 }
});

test("situational dialogue cues are short and do not instruct a translation",()=>{for(const [id,turns] of Object.entries(islandDialogues))for(const t of turns){for(const cue of [t.cue.pt,t.cue.en]){assert.ok(cue.trim().length>0&&cue.length<=85,id+":"+cue);if(t.kind==="speak")assert.doesNotMatch(cue,/^(?:pergunte|peça|diga|responda|agradeça|traduza|ask|say|reply|respond|thank|translate)\b/i,id);}}assert.match(islandDialogues["island.need.3"][0].cue.pt,/pão.*preço/);});
