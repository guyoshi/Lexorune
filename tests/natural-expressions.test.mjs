import test from "node:test";
import assert from "node:assert/strict";
import {naturalExpressions,islandLessonExpressions,villageCoreExpressions,villageSecretExpressions} from "../src/lib/natural-expressions.ts";
import {expressionAudioRows} from "../src/lib/expression-audio-inventory.ts";
import {villageStudyPhases,villageActivities} from "../src/lib/village-study.ts";
import {villageExpressions} from "../src/lib/village-discoveries.ts";
for(const locale of ["en-GB","en-US","es-ES"])test("Natural expressions and exact audio text: "+locale,()=>{
 const items=naturalExpressions(locale),audio=expressionAudioRows(locale);
 assert.equal(items.length,5);assert.equal(items.filter(x=>x.classification==="core").length,4);
 assert.equal(new Set(audio.map(x=>x.text)).size,17);
 assert.equal(new Set(audio.filter(x=>x.classification==="lesson").map(x=>x.text)).size,4);
 assert.equal(new Set(audio.filter(x=>x.classification==="secret").map(x=>x.text)).size,13);
 for(const x of items){assert.ok(audio.some(r=>r.text===x.phrase));assert.ok(x.context[0]&&x.meaning[0]&&x.transfer[0]&&x.review[0]);
 if(x.phase.startsWith("island.")){assert.ok(islandLessonExpressions(x.lesson,locale).some(r=>r.id===x.id));continue;}
 if(x.classification==="extra"){assert.ok(villageSecretExpressions(x.lesson,locale).some(r=>r.id===x.id));assert.ok(villageExpressions(x.lesson,locale).some(r=>r.text===x.phrase));assert.ok(!villageStudyPhases(locale).some(p=>p.chunks.some(c=>c.id===x.id)));continue;}
 const phase=villageStudyPhases(locale).find(p=>p.id===x.phase);assert.ok(phase);assert.ok(villageCoreExpressions(x.phase,locale).some(r=>r.id===x.id));for(const mode of ["practice","transfer","retention"])assert.ok(villageActivities(phase,mode).some(a=>a.chunk.id===x.id));}
});
test("Frozen Mexican variant gets no new expressions or audio rows",()=>{assert.deepEqual(naturalExpressions("es-MX"),[]);assert.deepEqual(expressionAudioRows("es-MX"),[]);});

import {readFileSync} from "node:fs";
test("Studio can select expression audio separately by world and lesson/secret without changing keys",()=>{const ui=readFileSync(new URL("../src/AudioAdmin.tsx",import.meta.url),"utf8");for(const world of ["island","village"])for(const kind of ["lesson","secret"]){assert.ok(ui.includes('value="expression-world:'+world+":"+kind+'"'));for(const locale of ["en-GB","en-US","es-ES"])assert.ok(expressionAudioRows(locale).some(x=>x.world===world&&x.classification===kind));}assert.ok(ui.includes('x.startsWith(bookFilter.slice("expression-world:".length)+":")'));assert.ok(ui.includes('visible.filter(r=>r.state==="missing")'));});
