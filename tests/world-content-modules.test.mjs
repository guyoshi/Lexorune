import test from "node:test";
import assert from "node:assert/strict";
import * as island from "../src/lib/early-island.ts";
import * as authored from "../src/lib/worlds/island/content.ts";
import {banks,overrides,alternatives,extraAlphabet} from "../src/lib/worlds/village/content.ts";
import {villageStudyPhases,villageAssessmentPrompt,villageActivities} from "../src/lib/village-study.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
test("Island facade reexports the authored bank and overlays without copies",()=>{
 for(const name of ["earlyPhases","variantOverrides","phaseTeachingRequirements","finalTeachingRequirements"])assert.equal(island[name],authored[name]);
 for(const locale of ["en-GB","en-US","es-ES","es-MX"])for(const p of island.earlyPhases)for(const mode of ["practice","transfer","retention"]){const list=island.studyActivities(p,mode);assert.ok(list.length,p.id);assert.equal(new Set(list.map(a=>a.id)).size,list.length,p.id);for(const a of list)if(a.kind==="recall")assert.equal(gradeActivity(a,locale,island.target(a.chunk,locale)),"correct",a.id);}
});
test("Village phase rows, overlays, alternatives and cues resolve from one authored bank",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){const es=locale.startsWith("es");for(const p of villageStudyPhases(locale,"staged-0.1.0")){const bank=banks.find(b=>b.id===p.id);assert.ok(bank,p.id);const rows=p.id==="village.alphabet"?[...extraAlphabet(locale),...bank.rows]:bank.rows;assert.deepEqual(p.chunks.map(c=>c.id),rows.map(r=>r[0]));for(const [i,c] of p.chunks.entries()){const r=rows[i],model=overrides[locale]?.[c.id]??r[es?2:1];assert.equal(es?c.es:c.en,model);assert.deepEqual(es?c.aliasesEs:c.aliasesEn,[model,...(alternatives[c.id]?.[es?"es":"en"]??[])]);for(const [mode,index] of [["practice",5],["transfer",7],["retention",9]]){assert.equal(villageAssessmentPrompt(p.id,c.id,locale,mode,"pt-BR"),r[index]);assert.equal(villageAssessmentPrompt(p.id,c.id,locale,mode,"en-GB"),r[index+1]);}}for(const mode of ["practice","transfer","retention"])assert.ok(villageActivities(p,mode).length);}}
});
