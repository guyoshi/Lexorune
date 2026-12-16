import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {npcCatalogue as cat} from "../src/lib/npc/catalogue.ts";
import {replayNpcEvents} from "../src/lib/npc/replay.ts";
import {albumView,residentCompanionship,validateNpcCatalogue} from "../src/lib/npc/engine.ts";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const all=["island.greet","island.name","island.help","village.people","village.ability","forest.routine","city.menu"];
const ctx=(locale="en-GB")=>({adventureId:"staging-owner",locale,residents:["rabbit","dog"],evidence:all,time:"day"});
const stream=c=>({adventureId:c.adventureId,locale:c.locale,catalogueRevision:cat.revision,events:["rabbit.hello","dog.hello","scene.village.welcome","scene.village.activity","scene.village.activity.reply.draw","npc.rabbit.favorite_food.reveal"].map((nodeId,i)=>({seq:i+1,nodeId,choiceId:i===3?"draw":null}))});
test("authenticated event stream deterministically reconstructs fictional choices and discoveries in four variants",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){const c=ctx(locale),s=stream(c),first=replayNpcEvents(cat,c,s),second=replayNpcEvents(cat,{...c,time:"night"},s);assert.ok(first.ok);assert.deepEqual(first,second);assert.equal(first.state.revision,6);assert.deepEqual(first.state.discovered,["npc.rabbit.favorite_food"]);assert.ok(residentCompanionship(cat,first.state,c).activity);assert.equal(albumView(cat,first.state,c).filter(x=>x.unlocked).length,2);}
});
test("stale, malformed, forged, cross-adventure and cross-variant streams fail closed",()=>{
 const c=ctx(),s=stream(c);
 for(const [input,reason] of [[{...s,adventureId:"other"},"scope"],[{...s,locale:"es-MX"},"scope"],[{...s,catalogueRevision:1},"version"],[{...s,events:[s.events[1]]},"invalid-event"],[{...s,events:[{...s.events[0],payload:"raw"}]},"invalid-event"],[{...s,events:[...s.events,{seq:7,nodeId:"owl.hello",choiceId:null}]},"unavailable"],[{...s,events:[...s.events,{seq:7,nodeId:"rabbit.hello",choiceId:null}]},"unavailable"],[{...s,events:s.events.map((e,i)=>i===4?{...e,nodeId:"scene.village.activity.reply.read"}:e)},"unavailable"]])assert.deepEqual(replayNpcEvents(cat,c,input),{ok:false,reason});
 assert.deepEqual(replayNpcEvents(cat,{...c,residents:["rabbit"]},s),{ok:false,reason:"unavailable"});
 assert.deepEqual(replayNpcEvents(cat,{...c,evidence:[]},s),{ok:false,reason:"unavailable"});
});
test("complete NPC catalogue references actual editorial phases in both languages and the art has the exact resident identities",()=>{
 assert.deepEqual(validateNpcCatalogue(cat),[]);
 const worlds=read("curriculum/worlds/catalog.json").worlds;
 for(const lang of ["en","es"]){
 const ids=new Set(worlds.flatMap(w=>read("curriculum/worlds/"+w.folder+"/"+lang+".json").phases.map(p=>p.shared.id)));
 const missing=[...new Set(cat.nodes.flatMap(n=>n.requires).filter(id=>!ids.has(id)))];assert.deepEqual(missing,[],lang+" missing anchors");
 }
 const layout=read("public/worlds/02-village/lexovila/map/layout.json");assert.deepEqual(layout.residents.map(r=>r.id).sort(),cat.residents.map(r=>r.id).sort());
});
