import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {officialTask,publicTask,audioPhrases,gradeOfficialText,officialRevision} from "../supabase/functions/_shared/guardian-official.ts";
const locales=["en-GB","en-US","es-ES","es-MX"],oral=[0,2,3,7,9],listening=[1,4,5,8];
test("all four forms are versioned, with 13 tasks, no answer keys in public task projection",()=>{
 assert.equal(officialRevision,"island-guardian-audio-v2");
 for(const locale of locales)for(let form=0;form<4;form++)for(let i=0;i<13;i++){
  const t=officialTask(form,i,locale),p=publicTask(form,i,locale);
  assert.equal(p.ordinal,i);assert.equal(p.modality,oral.includes(i)?"speaking":listening.includes(i)?"listening":i===6?"writing":"reading");
  assert.deepEqual(Object.keys(p).sort(),["modality","options","ordinal","passage","prompt","scene"]);
  assert.ok(!("chunk" in p)&&!("interaction" in p)&&!("form" in p));
  if(oral.includes(i)||listening.includes(i))assert.ok(audioPhrases(form,i,locale).length>0);
  else assert.deepEqual(audioPhrases(form,i,locale),[]);
  if(oral.includes(i))assert.throws(()=>gradeOfficialText(form,i,locale,t.chunk.en),/audio required/);
  else if(listening.includes(i)){const n=t.options.findIndex(x=>x.id===t.chunk.id);assert.equal(gradeOfficialText(form,i,locale,n),"correct");assert.equal(gradeOfficialText(form,i,locale,(n+1)%t.options.length),"incorrect");assert.throws(()=>gradeOfficialText(form,i,locale,t.chunk.id));}
  else {assert.equal(gradeOfficialText(form,i,locale,locale.startsWith("es")?t.chunk.es:t.chunk.en),"correct");assert.equal(gradeOfficialText(form,i,locale,"unrelated xyz"),"incorrect");}
 }
 assert.throws(()=>officialTask(4,0,"en-GB"));assert.throws(()=>officialTask(0,13,"en-GB"));
});
test("official evidence and rescue presentation are distinct from beta and legacy",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),edge=read("supabase/functions/guardian-official/index.ts"),sql=read("supabase/migrations/20261211042638_guardian_official_four_form_runtime.sql"),presentation=read("supabase/migrations/20261211042441_guardian_rescue_cinematic_presentation.sql");
 assert.match(edge,/contract\.data\?\.enabled/);assert.match(edge,/gradeGuardianProviderAudio\(f,ordinal,locale/);assert.match(edge,/if\(result==="uncertain"\)return reply\(\{state:"retry"\}\)/);
 assert.match(edge,/lexorune_guardian_commit_v2/);assert.match(edge,/guardian_audio_deliveries/);assert.match(sql,/lexorune_finalize_guardian\(p_run\)/);assert.match(sql,/n<>p_ordinal/);assert.match(sql,/false from unnest/);assert.match(presentation,/references public.guardian_rescues/);
 assert.match(read("src/IslandStudy.tsx"),/<OfficialGuardian/);assert.match(read("src/LearnerApp.tsx"),/verifiedRescue onDone/);assert.doesNotMatch(read("supabase/functions/guardian-audio-beta/index.ts"),/lexorune_guardian_commit_v2/);
});

import {guardianMediaCatalogue,guardianMediaPhrases} from "../supabase/functions/_shared/guardian-media.ts";
test("media manifest covers every assessment stimulus and deduplicates per variant",async()=>{
 const rows=await guardianMediaCatalogue();assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 for(const locale of locales){const actual=new Set(rows.filter(r=>r.locale===locale&&r.assessment).map(r=>r.text));for(let f=0;f<4;f++)for(let i=0;i<13;i++)for(const p of audioPhrases(f,i,locale))assert.ok(actual.has(p.normalize("NFC").trim()));assert.equal(guardianMediaPhrases(locale).narrative.length,3);}
});

 test("one official stage entry and guardian preparation are distinct from rescue",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const stage=read("src/IslandRevisedLessons.tsx"),flow=read("src/GreetingRevisionFlow.tsx"),guardian=read("src/OfficialGuardian.tsx"),legacy=read("src/IslandStudy.tsx");
 assert.match(stage,/Desafio oficial da fase/);assert.doesNotMatch(stage,/Desafio e revisão da fase/);
 assert.match(flow,/Praticar mais \(opcional\)/);assert.match(flow,/learnerPractice&&next==="challenge"&&!open/);
 assert.match(guardian,/state==="preparation_required"&&<button/);assert.match(guardian,/legacy\(\(\)=>\{setLegacyOpen\(false\);void request\("status"\)/);
 assert.match(legacy,/guardianPreparation onExit=\{onReturn\} onAdvance=\{onReturn\}/);assert.match(legacy,/independent=\{passed&&!guardianPreparation\}/);
 });
