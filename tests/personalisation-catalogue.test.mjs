import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import {preferenceCatalogue,preferenceLabel,eligiblePreferenceFields,validatePreferenceChoice} from "../src/lib/preference-catalogue.ts";
import {canReserveUsage,planPersonalSlots,classifyAiPurpose} from "../src/lib/personalisation-planner.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("all preference fields have real curricular anchors in both languages and target labels",()=>{
 const dirs=readdirSync(new URL("../curriculum/worlds/",import.meta.url),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name);
 const all=dirs.filter(x=>/^\d\d-/.test(x)).flatMap(d=>["en","es"].map(lang=>({lang,phases:JSON.parse(read("curriculum/worlds/"+d+"/"+lang+".json")).phases})));
 assert.equal(all.length,30);
 const ids=new Set(preferenceCatalogue.map(f=>f.id));assert.equal(ids.size,preferenceCatalogue.length);
 for(const f of preferenceCatalogue){for(const lang of ["en","es"])assert.ok(all.some(w=>w.lang===lang&&w.phases.some(p=>p.shared.id===f.anchor)),f.id);
 for(const v of ["en-GB","en-US","es-ES","es-MX"]){assert.ok(preferenceLabel(f.label,v));for(const o of f.options??[])assert.ok(preferenceLabel(o.label,v));}
 if(f.parent)assert.ok(ids.has(f.parent.field));assert.ok(f.consumer);assert.equal(f.status,"candidate");}
 assert.equal(eligiblePreferenceFields("island.greet",{},true,true,true).length,0);
});
test("questions are contextual, consented, conditional and do not repeat",()=>{
 const all=eligiblePreferenceFields("harbour.workstudy",{"life.workstudy":"study"},true,true,true);
 assert.deepEqual(all.map(x=>x.id),["study.subject"]);
 assert.equal(eligiblePreferenceFields("harbour.workstudy",{},false,true,true).length,0);
 assert.equal(eligiblePreferenceFields("harbour.workstudy",{},true,true,false).length,0);
 assert.equal(eligiblePreferenceFields("harbour.workstudy",{},true,true,true,["life.workstudy"]).length,0);
 assert.equal(validatePreferenceChoice("films.genre","comedy",{"leisure.topic":"music"}),false);
 assert.equal(validatePreferenceChoice("films.genre","comedy",{"leisure.topic":"films"}),true);
});
test("automatic spend cannot exhaust reserved conscious usage, and global ceiling wins",()=>{
 const b={total:100,automaticCap:25,explicitReserve:75,globalCap:1000};
 assert.equal(canReserveUsage(b,{explicit:0,automatic:20,global:20},"automatic",5),true);
 assert.equal(canReserveUsage(b,{explicit:0,automatic:25,global:25},"automatic",1),false);
 assert.equal(canReserveUsage(b,{explicit:0,automatic:25,global:25},"explicit",75),true);
 assert.equal(canReserveUsage(b,{explicit:0,automatic:0,global:995},"explicit",6),false);
 assert.equal(canReserveUsage({...b,automaticCap:90},{explicit:0,automatic:0,global:0},"automatic",1),false);
 assert.equal(classifyAiPurpose("prepare_world"),"automatic");assert.equal(classifyAiPurpose("chat"),"explicit");assert.equal(classifyAiPurpose("moderation_input"),null);
});
test("new slots are incremental, revision-scoped, deduplicated and invalidated after revocation",()=>{
 const slots=[{id:"s1",version:1,fieldId:"films.title",locale:"en-GB",priority:1,needsGeneration:true,consumer:"lesson"},{id:"s2",version:1,fieldId:"films.title",locale:"en-GB",priority:0,needsGeneration:false,consumer:"lexo"}];
 const cache=[{slotId:"s1",slotVersion:1,locale:"en-GB",fieldId:"films.title",factRevision:2,state:"ready"}];
 const input={fieldId:"films.title",factRevision:2,consent:true,hasValue:true};
 assert.deepEqual(planPersonalSlots(slots,cache,input,true).generate,[]);
 assert.equal(planPersonalSlots(slots,cache,input,true).local[0].id,"s2");
 assert.equal(planPersonalSlots(slots,cache,{...input,factRevision:3},false).deferred[0].id,"s1");
 assert.equal(planPersonalSlots(slots,cache,{...input,consent:false},true).invalidate.length,1);
});
