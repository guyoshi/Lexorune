import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {eligibleShopInvitations,invitationOptions,invitedShops,legacyShopInvitations,meetsShopRequirements,parseShopInvitations,shopInviteKey,shopInvitations,shopInvitationCutover,invitationGreeting} from "../src/lib/sanctuary/shop-unlock.ts";
import {availableShopMissions} from "../src/lib/sanctuary/shop-missions.ts";
import {ownerForShop} from "../src/lib/sanctuary/shop-owners.ts";
const evidence=(approved=[],known=[])=>({approved,known});
const first=evidence(["island.greet","village.description","village.objects"]);
test("first two invitations appear together; one or zero when only one or none is eligible",()=>{
 assert.deepEqual(invitationOptions(evidence(["island.greet"]),[]),[]);
 assert.deepEqual(invitationOptions(evidence(["village.description"]),[]),[]);
 assert.deepEqual(invitationOptions(first,[]).map(x=>x.shop),["market","library"]);
 assert.deepEqual(invitationOptions(first,["market"]).map(x=>x.shop),["library"]);
 assert.deepEqual(invitationOptions(first,["library"]).map(x=>x.shop),["market"]);
 assert.deepEqual(invitationOptions(first,["market","library"]),[]);
 const later=evidence([...first.approved,"forest.time","city.menu","city.requests"]);
 assert.equal(invitationOptions(later,[]).length,2);
 assert.equal(eligibleShopInvitations(later,[]).length,5);
 assert.deepEqual(invitationOptions(later,["market","library","cafe"]).map(x=>x.shop),["restaurant","post"]);
});
test("approved phase makes invitation possible, not a building; preserve old approved buildings",()=>{
 assert.deepEqual(invitedShops(first,[],[]),[]);
 assert.deepEqual(invitedShops(first,["market"],[]),["market"]);
 assert.deepEqual(invitedShops(evidence(["island.greet"]),["market"],[]),[]);
 const old=legacyShopInvitations([{phase_id:"village.description",transfer_at:"2026-12-17T00:00:00Z"},{phase_id:"village.objects",transfer_at:shopInvitationCutover}]);
 assert.deepEqual(old,["market"]);
 assert.deepEqual(invitedShops(evidence(["village.description"]),[],old),["market"]);
 assert.deepEqual(invitedShops(evidence(["city.menu"]),["restaurant"],[]),["restaurant"]);
});
test("author requirements are phase and known item IDs, no empty condition",()=>{
 assert.equal(meetsShopRequirements({},first),false);
 assert.equal(meetsShopRequirements({items:["hello"]},evidence([],["hello"])),true);
 assert.equal(meetsShopRequirements({phases:["village.objects"],items:["v-whose"]},first),false);
 assert.equal(meetsShopRequirements({phases:["village.objects"],items:["v-whose"]},evidence(first.approved,["v-whose"])),true);
 for(const m of shopInvitations)assert.ok(ownerForShop(m.shop).name.pt);
 assert.equal(new Set(shopInvitations.map(x=>x.shop)).size,9);
});
test("separate account keys preserve independent concurrent invitations and language adventures",()=>{
 const a=shopInviteKey("a","en-GB","market"),b=shopInviteKey("a","en-GB","library"),c=shopInviteKey("a","es-ES","market"),d=shopInviteKey("b","en-GB","market");
 const rows=[a,b,c,d].map(key=>({key,value:"true"}));
 assert.deepEqual(parseShopInvitations(rows,"a","en-GB").sort(),["library","market"]);
 assert.deepEqual(parseShopInvitations(rows,"a","es-ES"),["market"]);
 assert.deepEqual(parseShopInvitations([{key:a,value:"false"}],"a","en-GB"),[]);
});
test("shop missions reuse known lines across all four locales and never render partly unknown dialogue",()=>{
 const known=["hello","bye","v-whose","v-yours","v-your-bag","v-red-phone"];
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
 const library=availableShopMissions("library",evidence(first.approved,known),locale);
 assert.equal(library.length,2);
 assert.equal(library[0].response,invitationGreeting(locale).correct);
 assert.ok(library[1].line);assert.notEqual(library[1].response,library[1].distractor);
 assert.equal(availableShopMissions("market",evidence(first.approved,known),locale).length,2);
 assert.equal(availableShopMissions("library",evidence(first.approved,["hello","bye","v-whose","v-yours"]),locale).length,1);
 }
});
test("learner account writes are confirmed after current route and invitation eligibility; no grade or migration",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),account=read("src/lib/sanctuary/shop-invitations-account.ts");
 assert.match(account,/lexorune_locale_route/);assert.match(account,/acceptShopInvitation/);assert.match(account,/invitationOptions\(snapshot.evidence,snapshot.opened\)/);assert.match(account,/from\("learner_state"\).upsert/);assert.match(account,/updated.opened.includes\(shop\)/);
 assert.match(read("src/SanctuaryLearner.tsx"),/unlocked:invitations\?\.opened/);
 assert.match(read("src/ShopInvitations.tsx"),/invitationOptions\(state.evidence,state.opened\)/);
 assert.doesNotMatch(account,/insert\(.*(?:approvals|receipts)/);
});
