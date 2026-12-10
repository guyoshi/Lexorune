import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("admin entries remain lightweight and admin screens load on demand",()=>{
 const a=read("src/LearnerApp.tsx");
 assert.match(a,/const Studio=lazy\(\(\)=>import\("\.\/Studio"\)/);
 assert.match(a,/const AudioAdmin=lazy\(\(\)=>import\("\.\/AudioAdmin"\)/);
 assert.doesNotMatch(a,/^import .* from "\.\/(?:Studio|AudioAdmin)";/m);
 assert.match(read("src/SettingsView.tsx"),/from "\.\/StudioEntry"/);
 assert.doesNotMatch(read("src/AccountMenu.tsx"),/checkStudioAccess|from "\.\/StudioEntry"/);
 assert.doesNotMatch(read("src/StudioEntry.tsx"),/checkStudioAccess|useEffect|supabase/);
 assert.match(a,/checkStudioAccess\(\)/);
 assert.match(read("src/AudioAdminEntry.tsx"),/action:"plan"/);
 assert.match(read("src/DeferredScreen.tsx"),/<Suspense fallback=/);
 for(const p of ["src/AdventureView.tsx","src/WorldArrival.tsx","src/VillageLearnerMap.tsx"])assert.match(read(p),/from "\.\/VillageLandscape"/);
 assert.doesNotMatch(read("src/main.tsx"),/^import .* from "\.\/EarlyIslandLab";/m);
});
