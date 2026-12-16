import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {npcCatalogue as cat} from "../src/lib/npc/catalogue.ts";
import {newNpcState} from "../src/lib/npc/model.ts";
import {dialogueView,commitDialogue,optionalScenes,residentCompanionship,validateNpcCatalogue,residentProfile} from "../src/lib/npc/engine.ts";
import {timeAtHour,localAmbient,guestAnchor,meetingAnchor} from "../src/lib/sanctuary/ambient.ts";
import {parseLayout,canStand} from "../src/lib/sanctuary/layout.ts";
const read=p=>JSON.parse(readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const all=["island.greet","island.name","island.help","island.identify","village.people","village.ability","village.home","village.alphabet","forest.routine","forest.likes","city.shopping","city.menu"];
const ctx=(locale="en-GB",residents=["rabbit","dog"],evidence=all)=>({adventureId:"stage6",locale,residents,evidence,time:"day",knownItems:[]});
const apply=(id,s,c,kind="confirm",choiceId)=>commitDialogue(cat,id,s,c,{kind,choiceId,expectedRevision:s.revision});
const greet=(s,c)=>apply("dog.hello",apply("rabbit.hello",s,c),c);
test("two optional encounters and three delayed branches, four variants, no forced friendship or lost facts",()=>{
 assert.deepEqual(validateNpcCatalogue(cat),[]);
 for(const locale of ["en-GB","en-US","es-ES","es-MX"])for(const choice of ["read","draw","either"]){
 const c=ctx(locale),s=newNpcState("stage6",locale),a=greet(s,c),welcome="scene.village.welcome",activity="scene.village.activity",reply=activity+".reply."+choice;
 assert.equal(residentCompanionship(cat,s,c),null);assert.equal(dialogueView(cat,welcome,s,c),null);
 assert.ok(dialogueView(cat,welcome,a,c));assert.equal(apply(welcome,a,c,"skip"),a);
 const b=apply(welcome,a,c);assert.ok(residentCompanionship(cat,b,c));assert.equal(residentCompanionship(cat,b,c).activity,null);
 assert.equal(dialogueView(cat,activity,b,{...c,evidence:c.evidence.filter(p=>p!=="village.ability")}),null);
 const d=apply(activity,b,c,"choose",choice);assert.equal(d.sceneChoices[activity],choice);
 assert.equal(residentCompanionship(cat,d,c).activity,null);
 const early={...c,evidence:c.evidence.filter(p=>p!=="forest.routine")};assert.equal(dialogueView(cat,reply,d,early),null);
 assert.ok(dialogueView(cat,reply,d,c));assert.equal(apply(reply,d,c,"skip"),d);
 for(const other of ["read","draw","either"].filter(x=>x!==choice))assert.equal(dialogueView(cat,activity+".reply."+other,d,c),null);
 const end=apply(reply,d,c);assert.ok(residentCompanionship(cat,end,c).activity);assert.equal(end.discovered.length,0);
 assert.equal(residentCompanionship(cat,end,ctx(locale,["rabbit"])),null);
 assert.equal(residentCompanionship(cat,end,{...c,adventureId:"other"}),null);
 assert.equal(residentProfile(cat,"rabbit",end,c).fields.find(f=>f.id.endsWith("closest_friend")).value,"???");
 assert.ok(dialogueView(cat,"npc.rabbit.favorite_food.reveal",s,c));assert.ok(dialogueView(cat,"npc.rabbit.favorite_food.reveal",end,c));
 }
});
test("local clock only affects eligible greeting and ambient tint, all hours allow same scenes",()=>{
 const c=ctx(),s=greet(newNpcState("stage6","en-GB"),c);
 assert.deepEqual([0,5,6,11,12,17,18,20,21,23].map(timeAtHour),["night","night","morning","morning","day","day","evening","evening","night","night"]);
 assert.equal(localAmbient("auto",new Date(2026,0,1,7)),"morning");assert.equal(localAmbient("night",new Date(2026,0,1,7)),"night");
 for(const time of ["morning","day","evening","night"])assert.deepEqual(optionalScenes(cat,s,{...c,time}).map(n=>n.id),optionalScenes(cat,s,c).map(n=>n.id));
 const fresh=newNpcState("stage6","en-GB");assert.match(dialogueView(cat,"rabbit.hello",fresh,{...c,time:"night"}).phrase,/Hello!/);
 assert.match(dialogueView(cat,"rabbit.hello",fresh,{...c,time:"night",knownItems:["evening"]}).phrase,/Hello!/); // retired legacy id is not mastery of the current chunk
 assert.match(dialogueView(cat,"rabbit.hello",fresh,{...c,time:"night",knownItems:["greet-evening"]}).phrase,/Good evening!/);
 assert.doesNotMatch(dialogueView(cat,"rabbit.hello",fresh,{...c,time:"night",knownItems:["greet-evening"]}).phrase,/Good night/);
});
test("population slot agreement, target names and earlier residents' later vocabulary are gated",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 const c=ctx(locale),s=greet(newNpcState("stage6",locale),c);
 const one=dialogueView(cat,"rabbit.village.count",s,{...c,residents:["rabbit"]});const two=dialogueView(cat,"rabbit.village.count",s,c);
 assert.match(one.phrase,locale.startsWith("es")?/Hay 1 habitante/:/There is 1 resident/);
 assert.match(two.phrase,locale.startsWith("es")?/Hay 2 habitantes/:/There are 2 residents/);
 assert.equal(dialogueView(cat,"rabbit.village.count",s,{...c,evidence:["island.greet","island.name"]}),null);
 const welcome=dialogueView(cat,"scene.village.welcome",s,c);assert.doesNotMatch(welcome.phrase,/\{\{/);assert.match(welcome.support,locale.startsWith("es")?/Chispín/:/Charlie/);
 assert.ok(dialogueView(cat,"rabbit.forest.map",s,c));assert.ok(dialogueView(cat,"dog.forest.ball",s,c));
 assert.equal(dialogueView(cat,"rabbit.forest.map",s,{...c,evidence:c.evidence.filter(x=>x!=="forest.likes")}),null);
 }
});
test("candidate new phase anchors exist in both editorial curricula (not proof of vocabulary mastery)",()=>{
 const worlds=read("curriculum/worlds/catalog.json").worlds;
 for(const lang of ["en","es"]){
 const ids=new Set(worlds.flatMap(w=>read("curriculum/worlds/"+w.folder+"/"+lang+".json").phases.map(p=>p.shared.id)));
 for(const n of cat.nodes.filter(n=>n.id.startsWith("scene.village.")||["rabbit.village.count","rabbit.forest.map","dog.forest.ball"].includes(n.id)))for(const id of n.requires)assert.ok(ids.has(id),lang+":"+id);
 }
});
test("guest uses safe Work map anchor, optional sprite manifest validates paired entries",()=>{
 const raw=read("public/worlds/02-village/lexovila/map/layout.json"),l=parseLayout(raw);assert.ok(l);assert.ok(canStand(l,guestAnchor(l)));assert.ok(canStand(l,meetingAnchor(l)));
 assert.equal(parseLayout({...raw,assets:{...raw.assets,dog:"../npc/dog.webp"}}),null);
 assert.ok(parseLayout({...raw,assets:{...raw.assets,dog:"../npc/dog.webp"},atlas:{...raw.atlas,dog:raw.atlas.rabbit}}));
});

test("structured personalisation slot uses authored choices only, consent and evidence, no state writes",()=>{const c=ctx(),s=greet(newNpcState("stage6","en-GB"),c),id="rabbit.forest.map",generic=dialogueView(cat,id,s,c);assert.match(generic.phrase,/What about you/);for(const x of [{consent:false,leisureTopic:"reading"},{consent:true,leisureTopic:"arbitrary text"},{consent:true,leisureTopic:"__proto__"}])assert.equal(dialogueView(cat,id,s,{...c,personalisation:x}).phrase,generic.phrase);assert.match(dialogueView(cat,id,s,{...c,personalisation:{consent:true,leisureTopic:"reading"}}).phrase,/You like reading/);assert.match(dialogueView(cat,id,s,{...c,personalisation:{consent:true,leisureTopic:"art"}}).phrase,/You like art/);assert.equal(dialogueView(cat,id,s,{...c,evidence:[],personalisation:{consent:true,leisureTopic:"art"}}),null);assert.equal(s.discovered.length,0);});
