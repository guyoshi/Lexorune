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
 assert.match(read("src/lib/world-adapter-views.tsx"),/<OfficialGuardian/);assert.match(read("src/IslandStudy.tsx"),/<WorldRoute/);assert.match(read("src/LearnerApp.tsx"),/verifiedRescue onDone/);assert.doesNotMatch(read("supabase/functions/guardian-audio-beta/index.ts"),/lexorune_guardian_commit_v2/);
});

import {guardianMediaCatalogue,guardianMediaPhrases} from "../supabase/functions/_shared/guardian-media.ts";
test("media manifest covers every assessment stimulus and deduplicates per variant",async()=>{
 const rows=await guardianMediaCatalogue();assert.equal(new Set(rows.map(r=>r.key)).size,rows.length);
 for(const locale of locales){const actual=new Set(rows.filter(r=>r.locale===locale&&r.assessment).map(r=>r.text));for(let f=0;f<4;f++)for(let i=0;i<13;i++)for(const p of audioPhrases(f,i,locale))assert.ok(actual.has(p.normalize("NFC").trim()));assert.equal(guardianMediaPhrases(locale).narrative.length,3);}
});

 test("one official stage entry and guardian preparation are distinct from rescue",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const stage=read("src/IslandRevisedLessons.tsx"),flow=read("src/ReferenceLessonFlow.tsx"),guardian=read("src/OfficialGuardian.tsx"),legacy=read("src/IslandStudy.tsx");
 assert.match(stage,/Desafio oficial da fase/);assert.doesNotMatch(stage,/Desafio e revisão da fase/);
 assert.match(flow,/Praticar mais \(opcional\)/);assert.match(flow,/learnerPractice&&next==="challenge"&&!open/);
 assert.match(guardian,/state==="preparation_required"&&<button/);assert.doesNotMatch(guardian,/setLegacyOpen|Continuar preparação/);
 const views=read("src/lib/world-adapter-views.tsx");assert.match(views,/<OfficialGuardian \{\.\.\.\(guardian\.world\?\{world:guardian\.world as "forest"\|"village"\}:\{\}\)\} adventure=\{props\.adventure\} onExit=/);assert.doesNotMatch(views,/<OfficialGuardian[^>]*legacy=/);assert.match(read("src/lib/world-adapters.ts"),/officialGuardian:\{phaseId:"island\.boss",locales:\["en-GB","en-US","es-ES","es-MX"\]\}/);
 });


import {officialStageAction} from "../src/lib/study/official-stage-action.ts";
test("one official phase action follows persisted history without requiring duplicate preparation",()=>{
 const now=Date.parse("2026-12-14T12:00:00Z");
 const blank={approval:null,legacyPracticed:false,openTransfer:false,openRetention:false};
 assert.equal(officialStageAction(true,null,now),null);
 assert.equal(officialStageAction(false,blank,now),null);
 assert.equal(officialStageAction(true,blank,now),"challenge");
 assert.equal(officialStageAction(false,{...blank,legacyPracticed:true},now),"challenge");
 assert.equal(officialStageAction(false,{...blank,openTransfer:true},now),"resume");
 const approved={...blank,approval:{transfer_at:new Date(now-86399999).toISOString(),retained_at:null}};
 assert.equal(officialStageAction(true,approved,now),"passed");
 assert.equal(officialStageAction(true,approved,now+1),"review");
 assert.equal(officialStageAction(false,{...approved,openRetention:true},now),"review");
 assert.equal(officialStageAction(false,{...approved,approval:{...approved.approval,retained_at:new Date(now).toISOString()}},now+86400000),"passed");
 assert.equal(officialStageAction(false,{...approved,openTransfer:true},now),"passed");
});
test("Guardian reconnect is read-only and reconciles final rescue before displaying failure",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 const edge=read("supabase/functions/guardian-official/index.ts"),ui=read("src/OfficialGuardian.tsx");
 const status=edge.split('if(b.action==="status"){')[1].split('if(b.action==="start"){')[0];
 assert.match(status,/\.is\("completed_at",null\)/);
 assert.match(status,/\.not\("completed_at","is",null\)/);
 assert.match(status,/\.eq\("adventure_id",b.adventure\)\.eq\("user_id",uid\)\.eq\("target_locale",locale\)/);
 assert.doesNotMatch(status,/\.insert\(|\.update\(|\.rpc\(/);
 assert.match(edge,/b.action==="start"\|\|b.action==="task"\|\|b.action==="status"/);
 const terminal=edge.split('if(run.data.completed_at||ordinal===13){')[1].split("const f=run.data.form")[0];
 assert.match(terminal,/guardian_rescues/);assert.match(terminal,/if\(confirmed.data\)return reply\(\{state:"rescued"\}\)/);
 assert.match(edge,/if\(t.modality==="listening"\)\{\s*const delivered=await admin.from\("guardian_audio_deliveries"\)/);
 assert.match(ui,/rescueHandled.current=true;onRescue\(\)/);
 assert.match(ui,/recovered.task.ordinal>ordinal/);
 assert.match(ui,/cancelPlayback.current=null;cancel\?\.\(\)/);
 assert.match(read("src/IslandRevisedLessons.tsx"),/officialStageAction\(ready,official\)/);
 assert.match(read("src/IslandRevisedLessons.tsx"),/<OfficialPhaseChallenge/);assert.doesNotMatch(read("src/IslandRevisedLessons.tsx"),/renderLegacy|Retomar percurso anterior/);
});

test("beta replaces written Guardian checkpoint without bypassing the eleven prior stages or rescue",()=>{
 const sql=readFileSync(new URL("../supabase/migrations/20261214125850_guardian_beta_single_official_checkpoint.sql",import.meta.url),"utf8");
 assert.match(sql,/i\.phase_id<>'island.boss'\)=11/);
 assert.match(sql,/i\.phase_id<>'island.boss' and not exists/);
 assert.match(sql,/when r\.phase_id='island.boss' then case when exists\(select 1 from public\.guardian_rescues/);
 assert.match(sql,/m\.member_id='island.boss' and exists\(select 1 from public\.guardian_rescues/);
 assert.match(sql,/new\.phase_id='island.boss' then raise exception 'official guardian only'/);
 assert.doesNotMatch(sql,/insert into public\.(guardian_rescues|locale_phase_approvals)/);
});

test("official Guardian and phase beta share target-guided speech and abstain on uncertain evidence",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");for(const p of ["supabase/functions/guardian-official/index.ts","supabase/functions/_shared/phase-beta.ts"]){const code=read(p);assert.match(code,/betaStrongRecognition/);assert.match(code,/betaTargetSpeechEvidence/);assert.doesNotMatch(code,/upload\.set\("prompt"/);}assert.match(read("supabase/functions/guardian-official/index.ts"),/betaNearSilence\(wav\)/);});
import {readFileSync as readMig} from "node:fs";
test("rescue threshold: all 8 non-oral correct and at least 4 of 5 oral",()=>{
 const sql=readMig(new URL("../supabase/migrations/20261215001500_guardian_mastery_threshold.sql",import.meta.url),"utf8");
 assert.match(sql,/total<>13 or written<>8 or oral<4/);
 assert.match(sql,/modality in \('listening','reading','writing'\)/);
});
