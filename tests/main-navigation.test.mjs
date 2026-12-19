import test from "node:test";
import assert from "node:assert/strict";
import {mainNavigation,mainTabs,isMainTab} from "../src/lib/main-navigation.ts";
import {tabs,swipeDestination} from "../src/lib/page-swipe.ts";
test("main navigation, swipe and header use the same four destinations",()=>{
 assert.equal(tabs,mainTabs);
 assert.deepEqual(mainTabs,["home","map","sanctuary","review"]);
 assert.deepEqual(mainNavigation.map(t=>t.id),["home","map","sanctuary","bag"]);
 for(const [i,view] of mainTabs.entries()){
  assert.equal(isMainTab(view),true);
  assert.equal(swipeDestination(view,-120,0,200,360),mainTabs[i+1]??null);
  assert.equal(swipeDestination(view,120,0,200,360),mainTabs[i-1]??null);
 }
 for(const view of ["settings","study","practice","sanctuary-preview","bag"])assert.equal(isMainTab(view),false);
});
