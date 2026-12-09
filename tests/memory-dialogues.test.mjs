import test from "node:test";
import assert from "node:assert/strict";
import {memoryOption,memoryQuestion,memoryPresentation,desertTransportQuestion,transportDialogues,detailDialogues} from "../src/lib/memory-dialogues.ts";
import {interestTree} from "../src/lib/ai-exchange.ts";
import {linePool} from "../src/lib/lexo-lines.ts";
test("all existing options have target translations in four locales",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"])for(const key of [...Object.keys(interestTree),...Object.values(interestTree).flat()]){const x=memoryOption(key,"pt-BR",locale);assert.ok(x.target);assert.notEqual(x.target,key);}
 assert.equal(memoryOption("car","pt-BR","es-ES").target,"Coche");assert.equal(memoryOption("car","pt-BR","es-MX").target,"Carro");
 assert.equal(memoryOption("travel","en-GB","en-GB").distinct,false);
 assert.equal(memoryQuestion("interest","pt-BR","es-MX").target,"¿Qué te gusta hacer en tu tiempo libre?");
 assert.equal(memoryPresentation("B2",false),"bilingual");assert.equal(memoryPresentation("B1",true),"target");assert.equal(memoryPresentation(null,true),"bilingual");
});
test("specific answers affect local dialogue pool; no detail lines absent a preference",()=>{
 const c={locale:"pt-BR",country:"PT",practised:[],completed:0,interest:"travel",worldId:"city"},now=new Date(2027,1,1,12);
 assert.ok(linePool({...c,interestDetail:"cities"},now).some(x=>x.id==="interest:detail:cities"));
 assert.ok(!linePool({...c,interestDetail:"parks"},now).some(x=>x.id==="interest:detail:cities"));
 assert.ok(!linePool({...c,interest:null,interestDetail:"cities"},now).some(x=>x.id==="interest:detail:cities"));
 for(const key of Object.values(interestTree).flat())assert.ok(detailDialogues[key]);
 for(const key of desertTransportQuestion.options){assert.ok(transportDialogues[key]);assert.ok(memoryOption(key,"pt-BR","es-MX").target);}
 assert.equal(desertTransportQuestion.status,"reserved-not-active");
});
