import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {parseLayout,facadeLots,visibleLayout,canStand,facadeIds} from "../src/lib/sanctuary/layout.ts";
import {shopMilestones,shopIds,parseShopMilestones,unlockedShops,lockedShops,newShopOwners,shopAnnouncement,shopNoticeKey} from "../src/lib/sanctuary/shop-unlock.ts";
import {SHOP_OWNERS,ownerForShop,ownerById} from "../src/lib/sanctuary/shop-owners.ts";
import {local} from "../src/lib/npc/model.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
const layout=parseLayout(JSON.parse(read("public/worlds/02-village/lexovila/map/layout.json")));

test("nine shops, one owner per shop, one milestone per world, forms authored",()=>{
 assert.equal(shopMilestones.length,9);assert.deepEqual(new Set(shopIds),new Set(facadeIds));
 assert.deepEqual(parseShopMilestones(shopMilestones),shopMilestones);
 assert.equal(new Set(shopMilestones.map(m=>m.owner)).size,9);assert.equal(new Set(shopMilestones.map(m=>m.phase)).size,9);
 // One owner per world from world 2 to world 9. World 1 releases no owner at all (Gui, 16/12/2026).
 const perWorld=shopMilestones.map(m=>m.world);
 assert.equal(new Set(perWorld).size,8);
 assert.deepEqual([...new Set(perWorld)].sort(),["02-village","03-forest","04-city","05-desert","06-mountains","07-future","08-ocean","09-kingdom"]);
 assert.ok(shopMilestones.every(m=>!m.world.startsWith("01-")));
 assert.equal(perWorld.filter(w=>w==="02-village").length,2);
 for(const m of shopMilestones)assert.ok(m.forms.length>=1&&m.forms.every(f=>f.trim()===f&&f.length>0),m.shop);
 assert.equal(parseShopMilestones([...shopMilestones.slice(0,8),shopMilestones[0]]),null);
 assert.equal(parseShopMilestones(shopMilestones.slice(1)),null);
});
test("every milestone phase exists in its world curriculum",()=>{
 const worlds={"02-village":"village","03-forest":"forest","04-city":"city","05-desert":"desert","06-mountains":"mountains","07-future":"future","08-ocean":"ocean","09-kingdom":"kingdom"};
 const ids=new Set();for(const w of Object.keys(worlds)){const j=JSON.parse(read("curriculum/worlds/"+w+"/en.json"));for(const p of j.phases)ids.add(p.shared.id);}
 for(const m of shopMilestones){assert.ok(worlds[m.world],m.shop+" "+m.world);assert.ok(m.phase.startsWith(worlds[m.world]+"."),m.shop+" "+m.world);assert.ok(ids.has(m.phase),m.shop+" "+m.phase);}
 assert.equal(Object.keys(worlds).length,8);
});
test("server-approved phases unlock exactly their shop; nothing else does",()=>{
 assert.deepEqual(unlockedShops([]),[]);
 assert.deepEqual(unlockedShops(["island.greet","island.name","island.location","island.need","village.people"]),[]);
 assert.deepEqual(unlockedShops(["village.description"]),["market"]);
 assert.deepEqual(unlockedShops(["village.objects"]),["library"]);
 assert.deepEqual(unlockedShops(["mountains.experience"]),["travel"]);
 assert.deepEqual(unlockedShops(["future.invitations"]),["restaurant"]);
 assert.deepEqual(unlockedShops(["village.description","forest.time","city.requests"]),["market","cafe","post"]);
 assert.deepEqual(lockedShops(["travel"]),shopIds.filter(x=>x!=="travel"));
 assert.equal(lockedShops([]).length,9);
});
test("locked shops do not exist in the learner world: facade, door and interior are removed",()=>{
 const present=layout.residents.map(r=>r.id);
 assert.equal(facadeLots(layout).length,9);
 assert.equal(facadeLots(layout,[]).length,0);
 assert.equal(facadeLots(layout,["travel"]).length,1);assert.equal(facadeLots(layout,["travel"])[0].id,"lot-travel");
 const world=visibleLayout(layout,present,["travel"]);
 assert.equal(facadeLots(world,world.unlocked).length,1);
 assert.deepEqual(world.lots.filter(l=>l.kind==="establishment").map(l=>l.id),["lot-travel"]);
 const all=visibleLayout(layout,present);
 assert.equal(all.lots.filter(l=>l.kind==="establishment").length,9);
 assert.equal(all.objects.filter(o=>o.kind==="house").length,16);
 const none=visibleLayout(layout,present,[]);
 assert.equal(none.lots.filter(l=>l.kind==="establishment").length,0);
 assert.equal(none.objects.filter(o=>o.kind==="house").length,16);
});
test("collision only applies to shops that exist for the learner",()=>{
 const lot=layout.lots.find(l=>l.id==="lot-travel"),x=lot.door.x,y=lot.door.y+26;
 assert.equal(canStand(layout,{x,y}),false);
 assert.equal(canStand(visibleLayout(layout,layout.residents.map(r=>r.id),[]),{x,y}),true);
 assert.equal(canStand(visibleLayout(layout,layout.residents.map(r=>r.id),["travel"]),{x,y}),false);
});
test("shop owners in the data match the milestone owners: one owner per shop, residents are visitors",()=>{
 const rooms=JSON.parse(read("public/worlds/02-village/lexovila/interiors/rooms.json"));
 const residential=new Set(layout.residents.map(r=>r.id));
 const byShop=new Map(shopMilestones.map(m=>[m.shop,m]));
 for(const lot of layout.lots.filter(l=>l.kind==="establishment")){
  const shop=lot.id.slice(4);
  assert.deepEqual(lot.owners,[byShop.get(shop).owner],lot.id);
  assert.equal(residential.has(lot.owners[0]),false,lot.id+" still names a resident as owner");
 }
 for(const room of rooms.rooms.filter(r=>r.kind==="commercial"))assert.deepEqual(room.owners,[byShop.get(room.lot.slice(4)).owner],room.id);
 for(const room of rooms.rooms.filter(r=>r.kind==="home"))assert.equal(residential.has(room.owners[0])||room.owners[0]==="lexo",true,room.id);
});
test("every owner has a distinct species id, name in pt/en/es and gender; variants agree",()=>{
 const residents=new Set(layout.residents.map(r=>r.id));
 assert.deepEqual(Object.keys(SHOP_OWNERS).sort(),shopIds.slice().sort());
 assert.equal(new Set(Object.values(SHOP_OWNERS).map(o=>o.id)).size,9);
 for(const m of shopMilestones){
  const o=ownerForShop(m.shop);
  assert.equal(o.id,m.owner,m.shop+" owner id must equal the milestone owner");
  assert.equal(residents.has(o.id),false,m.shop+" owner species must not be a resident");
  assert.equal(o.id!=="lexo",true,m.shop+" owner species must not be Lexo (fox)");
  assert.ok(o.name.pt&&o.name.en&&o.name.es&&o.species.pt&&o.species.en&&o.species.es,m.shop);
  assert.equal(local(o.name,"en-GB"),local(o.name,"en-US"),m.shop);
  assert.equal(local(o.name,"es-ES"),local(o.name,"es-MX"),m.shop);
  assert.ok(ownerById(o.id),m.shop);
 }
});
test("notice fires once per owner, first snapshot silent, fixed copy in pt/en/es",()=>{
 assert.deepEqual(newShopOwners(null,["travel"]),[]);
 assert.deepEqual(newShopOwners(["travel"],["travel"]),[]);
 assert.deepEqual(newShopOwners(["travel"],["travel","restaurant"]),["restaurant"]);
 assert.deepEqual(newShopOwners([],["cafe","post"]),["cafe","post"]);
 assert.equal(newShopOwners(["travel"],["unknown-shop"]).length,0);
 assert.equal(shopAnnouncement.pt,"Há um morador novo na Lexovila");
 assert.equal(shopAnnouncement.en,"There's a new resident in Lexoville");
 assert.equal(shopAnnouncement.es,"Hay un residente nuevo en Lexovilla");
 assert.equal(shopNoticeKey("a1","en-GB"),"lexorune:shop-notice:a1:en-GB");
});
test("rendering, learner and notice follow the same gate and never use clicks or visits",()=>{
 const preview=read("src/SanctuaryPreview.tsx"),learner=read("src/SanctuaryLearner.tsx"),app=read("src/LearnerApp.tsx"),notice=read("src/ShopUnlockNotice.tsx"),card=read("src/ReleaseNotice.tsx");
 assert.match(preview,/visibleLayout\(layout,ctx\.residents,unlocked\)/);
 assert.match(preview,/facadeLots\(world,world\.unlocked\)/);
 assert.match(learner,/unlocked:invitations\?\.opened\?\?\[\]/);
 assert.match(learner,/lexorune_locale_route/);
 assert.match(app,/readShopInvitations\(active\)/);
 assert.doesNotMatch(preview,/facadeLots\(layout\)/);
 assert.doesNotMatch(learner,/localStorage|sessionStorage/);
 assert.match(notice,/release-dialog/);assert.match(notice,/release-card/);assert.match(card,/release-card/);
 assert.match(notice,/shopInviteAnnouncement\.pt/);
 assert.match(notice,/newShopOwners/);
 assert.match(app,/<ShopUnlockNotice/);
 const unlockedSource=preview.slice(preview.indexOf("const unlocked="),preview.indexOf("const unlocked=")+220);
 assert.match(unlockedSource,/previewAll\?undefined/);
});
test("approved milestone table is recorded in the editorial decision and no stale pending wording remains",()=>{
 const doc=read("docs/game/LEXOVILA_FREQUENTADORES.md");
 assert.match(doc,/Tabela aprovada por Gui \(16\/12\/2026\)/);
 assert.match(doc,/por marcos de vocabulário, proposta 16\/12/);
 assert.doesNotMatch(doc,/forma de desbloqueio ainda pendente/);
 assert.doesNotMatch(doc,/desbloqueio em aberto\)/);
 for(const m of shopMilestones){assert.ok(doc.includes("| "+m.shop+" | "+m.world+" | `"+m.phase+"` |"),m.shop+" row missing from the decision doc");assert.ok(doc.includes(m.forms.join(", ")),m.shop+" forms missing");}
 assert.match(doc,/mundo 1 n[ãa]o libera/i);
});
