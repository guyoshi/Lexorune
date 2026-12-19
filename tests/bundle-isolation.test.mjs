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
 for(const p of ["src/AdventureView.tsx","src/WorldArrival.tsx","src/lib/village-learner-map-config.tsx"])assert.match(read(p),/from "\.\.?\/VillageLandscape"/);
 assert.doesNotMatch(read("src/main.tsx"),/^import .* from "\.\/EarlyIslandLab";/m);
});
test("learner screens outside the first view load on demand",()=>{
 const a=read("src/LearnerApp.tsx");
 const lazy=[["AdventureMap","./AdventureMap"],["IslandStudy","./IslandStudy"],["Review","./Review"],["LessonReview","./LessonReview"],["Practice","./Practice"],["TeachingPack","./TeachingPack"],["LearningMemory","./LearningMemory"],["ExchangePreferences","./ExchangePreferences"]];
 for(const [name,path] of lazy){
  assert.match(a,new RegExp("const "+name+"=lazy\\(\\(\\)=>import\\(\""+path.replace(/\//g,"\\/")+"\"\\)"));
  assert.doesNotMatch(a,new RegExp("^import .* from \""+path.replace(/\//g,"\\/")+"\";","m"));
 }
 assert.match(a,/<Suspense fallback=\{<LexoLoading\/>\}>\{page\}<\/Suspense>/);
 assert.match(read("src/AdventureMap.tsx"),/export function AdventureMap\(/);
 assert.doesNotMatch(read("src/AdventureView.tsx"),/export function AdventureMap\(/);
});
