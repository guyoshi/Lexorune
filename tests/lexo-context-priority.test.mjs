import test from "node:test";import assert from "node:assert/strict";import {linePool,selectLine,lexoEditorialCatalogue,parseLexoSuggestions} from "../src/lib/lexo-lines.ts";
const base={worldId:"island",locale:"pt-BR",country:"PT",target:"en-GB",interest:null,practised:[],completed:0};
test("context precedes generic copy, with Sunday humour and special occasion priority",()=>{
 const c={...base,practised:[{id:"thanks",phrase:"Thank you."},{id:"please",phrase:"Please."}],immersionIds:["thanks"],dueCount:1};
 assert.equal(selectLine(base,new Date(2027,1,1,12),"x",null).line.category,"general");
 for(const d of [1,2,3,4,5,6])assert.equal(selectLine(c,new Date(2027,1,d,12),"x",null).line.category,"practice");
 assert.equal(selectLine(c,new Date(2027,1,7,12),"x",null).line.category,"general");
 assert.equal(selectLine({...c,birthDate:"1995-02-07"},new Date(2027,1,7,12),"x",null).line.category,"birthday");
 assert.ok(linePool(c,new Date(2027,1,1,12)).some(x=>x.id==="practice:thanks:context-0"&&x.text.includes("biscoitos")));
 assert.ok(!linePool(base,new Date(2027,1,1,12)).some(x=>x.id.includes(":context-0")||x.binding==="review-due"));
});
test("approved AI learning choices precede generic fallback; retired imports cannot revive inactive lines",()=>{
 const c={...base,practised:[{id:"thanks",phrase:"Thank you."}]},date=new Date(2027,1,1,12);
 const ai=parseLexoSuggestions('[{"template_id":"practice:thanks:1"}]',c);
 assert.equal(selectLine(c,date,"x",null,ai).line.text,ai[0].text);
 assert.ok(!linePool(c,date,[{id:"ai:retired",category:"general",binding:"",text:"Retired text"}]).some(x=>x.id==="ai:retired"));
 const a=lexoEditorialCatalogue();assert.ok(a.some(x=>x.id==="general::100"));assert.ok(a.some(x=>x.id==="practice:thanks:context-0"));
});

test("generic fallback stays stable when all contextual lines were already shown",()=>{const c={...base,practised:[{id:"thanks",phrase:"Thank you."}]},date=new Date(2027,1,1,12),prior={slot:"2027-01-31:0",id:"general::0",recent:linePool(c,date).filter(x=>x.category!=="general").map(x=>x.id)};const a=selectLine(c,date,"stable",prior);assert.equal(a.line.category,"general");assert.equal(selectLine(c,date,"stable",a.state).line.id,a.line.id);});
