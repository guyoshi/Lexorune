import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {visibleSecretClues} from "../src/lib/secret-clues.ts";
import {eligibleExtras} from "../src/lib/expression-extras.ts";
import {islandPhoneticSlot} from "../src/lib/phonetic-discovery.ts";
import {SHOP_OWNERS} from "../src/lib/sanctuary/shop-owners.ts";
import {residents} from "../src/lib/npc/catalogue.ts";
import {local} from "../src/lib/npc/model.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const ids=items=>items.map(s=>s.id);
test("three eligible Island secrets after courtesy show one at a time",()=>{
 const eligible=[...eligibleExtras([{id:"island.courtesy",state:"approved"}],true),islandPhoneticSlot];
 assert.equal(eligible.length,3);
 const [first,second,third]=ids(eligible);
 assert.deepEqual(ids(visibleSecretClues(eligible,[])),[first]);
 assert.deepEqual(ids(visibleSecretClues(eligible,[first],true)),[first]);
 assert.deepEqual(ids(visibleSecretClues(eligible,[first])),[first,second]);
 assert.deepEqual(ids(visibleSecretClues(eligible,[first,second],true)),[first,second]);
 assert.deepEqual(ids(visibleSecretClues(eligible,[first,second])),[first,second,third]);
 assert.deepEqual(visibleSecretClues([],[]),[]);
 assert.deepEqual(ids(visibleSecretClues(eligible,[first,second,third])),[first,second,third]);
});
test("each learner map shares the same one-clue rule and icon; no entrance movement",()=>{
 for(const file of ["ArchipelagoMap","VillageLearnerMap","ForestLearnerMap"]){
  const source=read("src/"+file+".tsx");assert.match(source,/visibleSecretClues\(/);assert.match(source,/<MapSecretGlimmer\/>/);
 }
 const css=read("src/styles.css"),icon=read("src/MapSecretGlimmer.tsx");
 assert.match(css,/\.secret-glimmer\{width:16px;height:16px/);
 assert.match(css,/@keyframes secret-pulse\{0%,100%\{opacity:1\}50%\{opacity:\.42\}\}/);
 assert.doesNotMatch(icon,/secret-halo|secret-dust/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.secret-glimmer\{animation:none/);
 assert.match(read("src/village-preview.css"),/secret-clue[^{}]*\{width:44px;height:44px/);
});
test("shop names are natural localised choices, unique among established NPCs",()=>{
 for(const locale of ["pt-BR","en-GB","en-US","es-ES","es-MX"]){
  const names=[...residents,...Object.values(SHOP_OWNERS)].map(n=>local(n.name,locale).toLocaleLowerCase(locale));
  assert.equal(new Set(names).size,names.length,locale);
 }
 assert.equal(local(SHOP_OWNERS.cafe.name,"en-GB"),"Brewster");
 assert.equal(local(SHOP_OWNERS.hotel.name,"en-US"),"Finn");
 assert.equal(local(SHOP_OWNERS.workshop.name,"pt-BR"),"Remendo");
 assert.equal(local(SHOP_OWNERS.workshop.name,"es-ES"),"Teo");
});
