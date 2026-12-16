import test from "node:test";import assert from "node:assert/strict";
import {huntRound3,huntPhrase3,huntLabel3,pairs3,pairsFor,needsMeaningCard,combos3} from "../src/lib/collections/sound-hunt-3.ts";
test("os cinco pares en e os dois pares es-ES aprovados por Gui estão ativos",()=>{
 assert.deepEqual(pairsFor("es").map(p=>p.id).sort(),["caro-carro","pero-perro"]);
 const ids=pairsFor("en").map(p=>p.id).sort();
 assert.deepEqual(ids,["hour-our","sun-son","wear-where","week-weak","work-walk"]);
});
test("rodada: resposta sempre nas opções, sem repetir par, pares não aprovados ficam fora",()=>{
 for(let i=0;i<500;i++){
  const r=huntRound3();assert.equal(r.length,7);
  for(const x of r){assert.ok(x.options.includes(x.answer));assert.equal(new Set(x.options).size,x.options.length);huntPhrase3(x.answer);huntLabel3(x.answer);}
  assert.equal(new Set(r.filter(x=>x.answer.startsWith("w:")).map(x=>x.answer.split(":")[1])).size,5);
 }
 {const r=huntRound3(Math.random,"es");assert.equal(r.length,4);for(const x of r){assert.ok(x.options.includes(x.answer));huntPhrase3(x.answer);}}
});
test("combinações geram frases diferentes entre as 4 opções; pares com palavra nova pedem cartão de sentido",()=>{
 const c=combos3[0];assert.deepEqual(["00","01","10","11"].map(o=>huntPhrase3("c:walk-work:"+o)),["I walk to walk.","I walk to work.","I work to walk.","I work to work."]);
 assert.equal(needsMeaningCard(pairs3.find(p=>p.id==="work-walk")),false);
 assert.equal(needsMeaningCard(pairs3.find(p=>p.id==="hour-our")),true);
});
import {soundHunt3Games,huntAudioTexts3,huntEmoji3} from "../src/lib/collections/sound-hunt-3.ts";
import {forestDoorGames,forestDoorAudioTexts} from "../src/lib/collections/forest-doors.ts";
import {validCollectionItem} from "../src/lib/collections/model.ts";
import {readFileSync} from "node:fs";
const engines=readFileSync(new URL("../src/lib/collections/game-engines.tsx",import.meta.url),"utf8");
test("jogos da Floresta são itens válidos com motor registrado e áudio inventariado",()=>{
 for(const g of [...soundHunt3Games,...forestDoorGames]){assert.ok(validCollectionItem(g),g.id);assert.ok(engines.includes('"'+g.engine+'":lazy'),g.engine);}
 assert.equal(huntAudioTexts3("es-ES").length,4);assert.equal(huntAudioTexts3("en-GB").length,18);
 assert.equal(forestDoorAudioTexts("en-GB").length,24);assert.equal(forestDoorAudioTexts("es-ES").length,24);
 assert.equal(huntEmoji3("c:walk-work:01"),"🚶 ▸ 💼");
});
