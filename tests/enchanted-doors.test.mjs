import test from "node:test";
import assert from "node:assert/strict";
import {doorRun,doorGames,doorCore,clueText,lessons,matches,doorsReady} from "../src/lib/collections/enchanted-doors.ts";
import {eligibleCollection} from "../src/lib/collections/model.ts";
import {banks} from "../src/lib/worlds/village/content.ts";
import {createGameSoundLifecycle} from "../src/lib/collections/presentation.ts";
test("doors: Village prerequisites and active locales only",()=>{
 const engines=new Set(["enchanted-doors"]);
 assert.deepEqual(doorGames.map(x=>x.locale),["en-GB","en-US","es-ES"]);
 for(const g of doorGames){
  const show=p=>eligibleCollection(doorGames,"games",g.locale,p,engines);
  assert.deepEqual(show(g.requiredPhases),[g]);
  for(const p of g.requiredPhases)assert.equal(show(g.requiredPhases.filter(x=>x!==p)).length,0);
  const rows=banks.filter(b=>g.requiredPhases.includes(b.id)).flatMap(b=>b.rows);
  for(const id of doorCore)assert.ok(rows.some(x=>x[0]===id&&x[1]&&x[2]));
  for(const [id,index] of [["v-on",0],["v-under",2]])assert.deepEqual(rows.find(r=>r[0]===id).slice(1,4),clueText({axis:2,value:index,negative:false}));
 }
 assert.ok(doorsReady(new Set([0,1,2,3])));
 assert.ok(!doorsReady(new Set([0,1,2])));
});
test("doors: five rooms, unique solution, every clue needed, all forms introduced",()=>{
 let seed=73;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let n=0;n<1000;n++){
  const run=doorRun(rng);
  assert.deepEqual(run.map(r=>r.doors.length),[3,3,3,4,4]);
  for(const {doors,clues,answer} of run){
   const solve=cs=>doors.filter(d=>cs.every(c=>matches(d,c)));
   assert.deepEqual(solve(clues),[doors[answer]]);
   for(const c of clues){
    assert.ok(solve(clues.filter(x=>x!==c)).length>1);
    assert.ok(lessons.flat().some(x=>x.axis===c.axis&&x.value===c.value));
    if(c.negative)assert.ok(lessons.flat().some(x=>x.axis===c.axis&&x.negative));
    assert.ok(clueText(c).every(x=>x&&!x.includes("undefined")));
   }
  }
 }
});
test("doors replay uses a single sound lifecycle per round",()=>{
 const calls=[],send=createGameSoundLifecycle(e=>calls.push(e));
 for(let i=0;i<2;i++)for(const evt of ["start","end","results"]){send(evt);send(evt);}
 assert.deepEqual(calls,["start","end","results","start","end","results"]);
});
