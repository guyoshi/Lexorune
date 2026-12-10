import test from "node:test";import assert from "node:assert/strict";
import {contextualGreetingActivities,contextualGreetingRevision,greetingContext,greetingCueLabel,greetingMeaningCue} from "../src/lib/worlds/island/greeting-context.ts";
import {compactGreetingActivities} from "../src/lib/worlds/island/greet-next.ts";
import {createRevisionPreview,parseRevisionRun,sendRevisionReceipt} from "../src/lib/study/revision-player.ts";
import {resolveGreetingActivities,resumeGreetingActivities} from "../src/lib/study/greeting-revision.ts";
import {target} from "../src/lib/early-island.ts";
for(const locale of ["en-GB","en-US","es-ES","es-MX"])test("contextual reference: four modalities, no extra vocabulary, preview only "+locale,async()=>{
 const practice=contextualGreetingActivities(locale,"practice"),old=compactGreetingActivities(locale,"practice"),ids=new Set(practice.map(a=>a.chunk.id));
 assert.equal(practice.length,old.length);assert.deepEqual([...ids],[...new Set(old.map(a=>a.chunk.id))]);
 for(const mode of ["transfer","retention"]){const bank=contextualGreetingActivities(locale,mode);assert.deepEqual(new Set(bank.map(a=>a.kind)),new Set(["listen","choose","repeat","recall"]));assert.deepEqual(new Set(bank.map(a=>a.chunk.id)),ids);assert.equal(new Set(bank.map(a=>a.id)).size,bank.length);for(const a of bank){assert.ok(a.options.every(o=>ids.has(o.id)));if(a.options.length)assert.equal(new Set(a.options.map(o=>greetingCueLabel(greetingMeaningCue(o.id,locale),"pt-BR"))).size,a.options.length);}}
 if(locale.startsWith("es")){const oral=contextualGreetingActivities(locale,"transfer").find(a=>a.id.endsWith(".extra"));assert.equal(greetingContext(oral.chunk.id,locale,"transfer",oral.kind,true).action,"leave");}
 assert.throws(()=>resolveGreetingActivities(locale,contextualGreetingRevision,"practice"),/unknown content/);
 const p=createRevisionPreview(locale,()=>Date.parse("2026-12-10T09:00:00Z"),"contextual"),t=p.transport;
 async function finish(mode){let r=await t.start(mode);assert.throws(()=>parseRevisionRun(r,locale));while(!r.completed_at){const a=resumeGreetingActivities(r)[r.cursor],value=a.kind==="discover"?"continue":a.kind==="repeat"?"skip":a.kind==="listen"?"read:"+a.chunk.id:a.kind==="choose"?a.chunk.id:target(a.chunk,locale);r=(await sendRevisionReceipt(t,r,{id:crypto.randomUUID(),run_id:r.id,revision:r.content_revision,ordinal:r.cursor,step_id:a.id},value)).run;}return t.get(r);}
 await finish("practice");const detail=await finish("transfer");assert.equal(detail.run.passed,true);assert.ok(detail.receipts.some(r=>r.observed_modality==="speaking-skipped"&&r.result==="ungraded"));assert.ok(detail.receipts.some(r=>r.observed_modality==="reading"));assert.ok(!detail.receipts.some(r=>r.observed_modality==="listening"));p.simulateDay();await finish("retention");
});
