import test from "node:test";import assert from "node:assert/strict";
import {forestDoorRun,clueText2,matches2,doorSign} from "../src/lib/collections/forest-doors.ts";
test("1000 partidas: cada sala tem exatamente uma solução e todas as pistas são necessárias",()=>{
 for(let i=0;i<1000;i++){
  const run=forestDoorRun();assert.equal(run.length,5);
  for(const room of run){
   assert.equal(room.doors.filter(d=>room.clues.every(c=>matches2(d,c))).length,1);
   if(room.clues.length>1)for(const skip of room.clues)assert.ok(room.doors.filter(d=>room.clues.filter(c=>c!==skip).every(c=>matches2(d,c))).length>1,"pista dispensável");
  }
 }
});
test("textos nos três idiomas e negativas usam doesn't / no abre",()=>{
 assert.deepEqual(clueText2({axis:0,value:0,negative:false}),["The door opens on Monday.","La puerta abre el lunes.","A porta abre na segunda-feira."]);
 assert.match(clueText2({axis:1,value:1,negative:true})[0],/doesn't open at a quarter to nine/);
 assert.match(clueText2({axis:1,value:1,negative:true})[1],/no abre a las nueve menos cuarto/);
 assert.equal(doorSign([2,0,0],0),"Friday · half past seven");
});
