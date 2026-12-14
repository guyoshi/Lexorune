import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {guardianReference} from "../src/lib/worlds/island/reference-checkpoints.ts";
import {referencePhaseChunks} from "../src/lib/worlds/island/reference-lessons.ts";
import {normaliseStudyAnswer} from "../src/lib/study/core.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("all Guardian forms contain five actual target-language interlocutor turns from taught material",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"])for(const f of [0,1]){
  const tasks=guardianReference(f,locale),turns=tasks.filter(t=>t.interaction),es=locale.startsWith("es");
  assert.equal(tasks.length,13);assert.equal(turns.length,5);
  const known=["greet","courtesy","name","repair","state","identify","have","need","location","help"].flatMap(p=>referencePhaseChunks("island."+p,locale));
  const utterances=new Set(known.map(c=>normaliseStudyAnswer(es?c.es:c.en)));
  for(const t of turns){assert.equal(t.modality,"speaking");assert.ok(utterances.has(normaliseStudyAnswer(es?t.interaction.audio.es:t.interaction.audio.en)),t.id);assert.ok(t.interaction.cue.pt&&t.interaction.cue.en);}
 }
});
test("preview does not promote oral fallback or simulated rescue to server evidence",()=>{
 const ui=read("src/IslandCheckpointPreview.tsx"),cinema=read("src/IslandGuardianCinematic.tsx");
 assert.match(ui,/audioTurn:!!task.interaction&&audio==="played"/);
 assert.match(ui,/audio==="fallback"\?"reading":"listening"/);
 assert.match(ui,/Simular resgate e próximo mundo/);
 assert.doesNotMatch(cinema,/supabase|\.rpc\(|localStorage|sanctuaryLearnerEnabled/);
 assert.match(cinema,/reducedMotion/);assert.match(read("src/lib/guardian-scenes.ts"),/\/lexovila\/npc\/oliver-rescued.webp/);
});
test("personal answers remain optional, explicit and target-first",()=>{
 const ui=read("src/LearningMemory.tsx");
 assert.match(ui,/useState<string\|null>\(null\)/);
 assert.match(ui,/q.target/);assert.match(ui,/Outra resposta/);assert.match(ui,/Prefiro não responder/);
 assert.match(ui,/freeFits/);assert.match(ui,/personalisation_consent/);assert.match(ui,/function saveChoice\(\)/);
});
