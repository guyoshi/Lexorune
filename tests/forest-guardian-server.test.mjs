import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {officialTask,publicTask,audioPhrases,gradeOfficialText,gradeForestSpeech,forestOralOrdinals,forestListeningOrdinals,forestTaskCount,officialRevision} from "../supabase/functions/_shared/guardian-forest.ts";
const locales=["en-GB","en-US","es-ES","es-MX"];
const payload=text=>({text,duration:2,segments:[{no_speech_prob:.01,avg_logprob:-.2,compression_ratio:1.2}]});
test("Forest guardian modality map matches the SQL contract in every form and locale",()=>{
 const sql=readFileSync(new URL("../supabase/migrations/20261216165000_stage_forest_guardian_disabled.sql",import.meta.url),"utf8");
 assert.ok(sql.includes("ordinal in (0,2,4,6,8,10,11) then 'interaction' when ordinal in (1,3,5,7) then 'listening' when ordinal=9 then 'writing'"));
 for(const l of locales)for(let f=0;f<4;f++)for(let o=0;o<forestTaskCount;o++){
  const t=officialTask(f,o,l),m=forestOralOrdinals.includes(o)?"speaking":forestListeningOrdinals.includes(o)?"listening":o===9?"writing":"reading";
  assert.equal(t.modality,m,l+f+o);assert.equal(!!t.interaction,forestOralOrdinals.includes(o));
  assert.ok(publicTask(f,o,l).modality);
  assert.equal(audioPhrases(f,o,l).length>0,m==="speaking"||m==="listening");
 }
});
test("Forest guardian grades text and speech deterministically",()=>{
 for(const l of locales)for(let f=0;f<4;f++){
  const es=l.startsWith("es");
  for(const o of forestOralOrdinals){const t=officialTask(f,o,l),ok=es?t.chunk.es:t.chunk.en;
   assert.equal(gradeForestSpeech(f,o,l,payload(ok)).result,"correct",l+f+o);
   assert.equal(gradeForestSpeech(f,o,l,payload("banana")).reason,"meaning_uncertain");}
  assert.equal(gradeForestSpeech(f,1,l,payload("x")).result,"uncertain");
  assert.equal(gradeOfficialText(f,9,l,es?officialTask(f,9,l).chunk.es:officialTask(f,9,l).chunk.en),"correct");
  assert.equal(gradeOfficialText(f,9,l,"zzz"),"incorrect");
  assert.throws(()=>gradeOfficialText(f,0,l,"x"));
 }
});
test("Forest guardian edge function and SQL stay staged and Forest-only",()=>{
 const fn=readFileSync(new URL("../supabase/functions/guardian-forest/index.ts",import.meta.url),"utf8"),sql=readFileSync(new URL("../supabase/migrations/20261216165000_stage_forest_guardian_disabled.sql",import.meta.url),"utf8");
 assert.ok(!/island|rabbit|_v2/.test(fn));assert.ok(fn.includes('"hazel"')&&fn.includes("lexorune_forest_guardian_commit"));
 assert.equal(officialRevision,"forest-guardian-audio-v1");assert.ok(sql.includes("'forest-guardian-audio-v1'")&&sql.includes("false from unnest")&&sql.includes("must stay disabled"));
 assert.ok(!/guardian_assessment_receipts|update public\.guardian_assessment_contracts/.test(sql));
});

test("a tela do Guardião chama guardian-forest na Floresta e abre pela fase forest.boss", async () => {
  const { readFileSync } = await import("node:fs");
  const ui = readFileSync("src/OfficialGuardian.tsx", "utf8"), study = readFileSync("src/IslandStudy.tsx", "utf8"), map = readFileSync("src/lib/forest-learner-map-config.tsx", "utf8");
  assert.match(ui, /world==="forest"\?"guardian-forest":world==="village"\?"guardian-village":"guardian-official"/);
  assert.match(ui, /total=world==="island"\?13:15/);
  assert.match(study, /<WorldRoute adapter=\{adapterForPhase\(props\.phaseId\)\}/);assert.match(readFileSync("src/lib/world-adapters.ts", "utf8"), /officialGuardian:\{phaseId:"forest\.boss",locales:\["en-GB","en-US","es-ES"\],world:"forest"\}/);assert.match(readFileSync("src/lib/world-adapter-views.tsx", "utf8"), /<OfficialGuardian \{\.\.\.\(guardian\.world\?\{world:guardian\.world/);
  assert.match(map, /forest\.boss/);
});
