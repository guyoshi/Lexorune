import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("admin entries remain lightweight and admin screens load on demand",()=>{
 const a=read("src/LearnerApp.tsx");
 assert.match(a,/const Studio=lazy\(\(\)=>import\("\.\/Studio"\)/);
 assert.match(a,/const AudioAdmin=lazy\(\(\)=>import\("\.\/AudioAdmin"\)/);
 assert.doesNotMatch(a,/^import .* from "\.\/(?:Studio|AudioAdmin)";/m);
 for(const p of ["src/AccountMenu.tsx","src/SettingsView.tsx"])assert.match(read(p),/from "\.\/StudioEntry"/);
 assert.match(read("src/StudioEntry.tsx"),/checkStudioAccess\(\)/);
 assert.match(read("src/AudioAdminEntry.tsx"),/action:"plan"/);
 assert.match(read("src/DeferredScreen.tsx"),/<Suspense fallback=/);
 for(const p of ["src/AdventureView.tsx","src/WorldArrival.tsx","src/VillageLearnerMap.tsx"])assert.match(read(p),/from "\.\/VillageLandscape"/);
 assert.doesNotMatch(read("src/main.tsx"),/^import .* from "\.\/EarlyIslandLab";/m);
});
