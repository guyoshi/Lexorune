import test from "node:test";import assert from "node:assert/strict";import {mergeDaily,emptyDaily,activeDailySeconds} from "../src/lib/daily-journey.ts";
test("device buckets are idempotent and completed review wins over skipped",()=>{const a={...emptyDaily(),slots:[1,2],review:"skipped",celebrated:true};const b={...emptyDaily(),slots:[2,3],review:"done",quickDone:true};const c=mergeDaily(a,b);assert.equal(activeDailySeconds(c),15);assert.equal(c.review,"done");assert.equal(c.celebrated,true);assert.equal(c.quickDone,true);assert.deepEqual(mergeDaily(c,b),c);assert.deepEqual(mergeDaily(a,b),mergeDaily(b,a));});

test("daily snapshots ignore equivalent refreshes but preserve every meaningful change",async()=>{
 const {sameDailyState}=await import("../src/lib/daily-journey.ts");
 const a={...emptyDaily(),slots:[1,2]};
 assert.ok(sameDailyState(a,{...a,slots:[1,2]}));
 for(const b of [{...a,slots:[2,1]},{...a,slots:[1,2,3]},{...a,slots:[1,3]},{...a,review:"done"},{...a,quickDone:true},{...a,celebrated:true},{...a,welcomeSeen:true}])assert.equal(sameDailyState(a,b),false);
});
test("navigation does not recreate daily sync subscriptions or flush twice",async()=>{
 const {readFileSync}=await import("node:fs");
 const h=readFileSync(new URL("../src/lib/use-daily-journey.ts",import.meta.url),"utf8");
 const sync=h.slice(h.indexOf("export function useJourneySync"),h.indexOf("// Only count visible"));
 assert.match(sync,/setInterval\(sync,20000\)/);
 assert.match(sync,/void syncDaily\(a\)\.catch\(\(\)=>\{\}\);\s*\};\s*\},\[a\?\.id,a\?\.target_locale\]\);/);
 assert.match(sync,/if\(a&&!document.hidden\)void syncDaily\(a\)\.catch\(\(\)=>\{\}\);\s*\},\[a\?\.id,a\?\.target_locale,view\]\)/);
 assert.match(h,/previous.key===nextKey&&sameDailyState\(previous.state,state\)\?previous:/);
});
