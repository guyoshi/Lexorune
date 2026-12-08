import test from "node:test";
import assert from "node:assert/strict";
import {lexoRecognitionIds,islandImmersionLines} from "../src/lib/lexo-immersion.ts";
import {linePool,selectLine} from "../src/lib/lexo-lines.ts";
const now=new Date(2026,11,8,12),at=now.toISOString();
const ev=(item_id,modality="recognition",result="correct",created_at=at,error_kind=undefined)=>({id:item_id+modality+created_at,item_id,modality,result,created_at,error_kind});
test("only recent clean recognition unlocks exact authored chunks",()=>{
 assert.deepEqual(lexoRecognitionIds([ev("hello","writing"),ev("fine","listening"),ev("please","recognition","correct",new Date(+now-31*86400000).toISOString()),ev("thanks"),ev("bye")],now),["thanks"]);
 assert.deepEqual(lexoRecognitionIds([ev("hello"),ev("hello","recognition","incorrect")],now),[]);
 assert.deepEqual(lexoRecognitionIds([ev("hello","recognition","correct",at,"spelling")],now),[]);
 assert.deepEqual(lexoRecognitionIds([ev("hello","recognition","correct",new Date(+now+1000).toISOString())],now),[]);
});
test("four target variants and support locales, no invented phrases or exposure-only unlock",()=>{
 for(const t of ["en-GB","en-US","es-ES","es-MX"]){
 const lines=islandImmersionLines(t,"pt-BR",["hello","fine","invented"]);
 assert.equal(lines.length,2);
 assert.equal(lines[0].phrase,t.startsWith("en-")?"Hello!":"¡Hola!");
 assert.equal(lines[0].immersion.translation,"Olá!");
 assert.equal(islandImmersionLines(t,"pt-BR",[]).length,0);
 }
 assert.equal(islandImmersionLines("fr-FR","pt-BR",["hello"]).length,0);
 assert.equal(islandImmersionLines("en-US","en-GB",["hello"]).length,0);
 assert.equal(islandImmersionLines("es-MX","en-GB",["hello"])[0].immersion.translation,"Hello!");
});
test("immersion stays in ordinary practice rotation, special occasions and fallback unchanged",()=>{
 const c={locale:"pt-BR",country:"PT",target:"es-ES",completed:99,practised:[],immersionIds:["hello"]};
 assert.equal(linePool({...c,immersionIds:[]},now).filter(x=>x.immersion).length,0);
 assert.equal(linePool(c,now).filter(x=>x.immersion).length,1);
 assert.ok(linePool({...c,birthDate:"1995-12-08"},now).every(x=>x.category==="birthday"&&!x.immersion));
 const picked=selectLine(c,now,"test",null);assert.equal(selectLine(c,now,"test",picked.state).line.id,picked.line.id);
 const line=linePool(c,now).find(x=>x.immersion);
 const state={slot:"2026-12-08:99",id:line.id,recent:[]};
 assert.equal(selectLine(c,now,"test",state).line.id,line.id);
 assert.notEqual(selectLine({...c,immersionIds:[]},now,"test",state).line.id,line.id);
});
