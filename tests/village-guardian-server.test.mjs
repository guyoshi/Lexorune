import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {officialRevision,villageTaskCount,villageOralOrdinals,villageListeningOrdinals,villageWritingOrdinal,officialTask,publicTask,audioPhrases,gradeOfficialText,gradeVillageSpeech} from "../supabase/functions/_shared/guardian-village.ts";
const locales=["en-GB","en-US","es-ES","es-MX"];
const sql=readFileSync("supabase/migrations/20261216186000_stage_village_guardian_disabled.sql","utf8");
test("o Guardião da Vila tem 15 tarefas por forma e as ordinais batem com as modalidades",()=>{
 assert.equal(officialRevision,"village-guardian-audio-v1");assert.equal(villageTaskCount,15);
 for(const l of locales)for(let f=0;f<4;f++)for(let o=0;o<villageTaskCount;o++){
  const t=officialTask(f,o,l),m=villageOralOrdinals.includes(o)?"speaking":villageListeningOrdinals.includes(o)?"listening":o===villageWritingOrdinal?"writing":"reading";
  assert.equal(t.modality,m,`${l} f${f} o${o}`);
  const p=publicTask(f,o,l);assert.ok(!("chunk" in p)&&!("answer" in p));
  if(m==="listening"||m==="speaking")assert.ok(audioPhrases(f,o,l).length>0,`${l} f${f} o${o} áudio`);
 }
});
test("correção de texto e de fala fechada, sem juiz generativo",()=>{
 const t=officialTask(0,11,"en-GB");
 assert.equal(gradeOfficialText(0,11,"en-GB",t.chunk.en),"correct");assert.equal(gradeOfficialText(0,11,"en-GB","zzz"),"incorrect");
 assert.throws(()=>gradeOfficialText(0,0,"en-GB","x"));
 assert.equal(gradeVillageSpeech(0,1,"en-GB",{text:"x"}).result,"uncertain");
});
test("a migração prepara o contrato desligado, o resgate do cão e a trava de orçamento",()=>{
 assert.match(sql,/'village-guardian-audio-v1','forest','dog',false/);
 assert.match(sql,/n<>15/);assert.match(sql,/village guardian must stay disabled/);
 assert.match(sql,/lexorune_village_guardian_beta_reserve/);assert.match(sql,/in \(0,2,4,6,8,10\)/);
 assert.doesNotMatch(sql,/enabled\s*=\s*true|set enabled/i);
 const fn=readFileSync("supabase/functions/guardian-village/index.ts","utf8");
 assert.match(fn,/world_id","village"\)\.eq\("resident_id","dog"\)/);assert.doesNotMatch(fn,/forest/);
});
