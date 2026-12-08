import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultProfile,editableProfile} from "../src/lib/onboarding.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("daily plan shows a review and a lesson; pedagogical detail is on demand",()=>{
 const home=read("src/AdventureView.tsx").split("export function AdventureMap")[0];
 assert.match(home,/Objetivo de hoje/);
 assert.match(home,/1 revisão \+ 1 aula/);
 assert.match(home,/<Tip kind="note"><strong>\{l\("Próximo objetivo"/);
 assert.match(home,/Fases com retenção confirmada após 24h/);
 assert.doesNotMatch(home,/className="journey-stat-row home-stats"/);
 assert.match(home,/Nenhuma revisão pendente/);
 assert.match(home,/adventure\.daily_minutes/);
});
test("both maps retain pinch and overview without +/- buttons or overlay heading",()=>{
 for(const path of ["src/ArchipelagoMap.tsx","src/WorldAtlas.tsx"]){
  const source=read(path);
  assert.match(source,/useMapPinch\(viewport,pinch,setPinch\)/);
  assert.match(source,/Ver tudo/);
  assert.doesNotMatch(source,/className="mobile-only map-zoom-controls"/);
 }
 assert.match(read("src/styles.css"),/\.map-screen \.map-heading\{position:relative;inset:auto;[^}]*flex:none/);
 assert.doesNotMatch(read("src/AdventureView.tsx"),/use \+ and −|ou \+ e −/);
});
test("Gemini can be selected, persisted and opened in manual handoff",()=>{
 assert.equal(editableProfile({...defaultProfile("test"),preferred_ai:"gemini"}).preferred_ai,"gemini");
 assert.match(read("src/LearnerApp.tsx"),/\['gemini','Gemini'\]/);
 assert.match(read("src/ProfileEditor.tsx"),/\["gemini","Gemini"\]/);
 assert.match(read("src/AiHandoff.tsx"),/preferredAi==="gemini"\?"https:\/\/gemini\.google\.com\/app"/);
 assert.match(read("supabase/migrations/20261208104342_allow_gemini_preferred_ai.sql"),/'chatgpt','claude','gemini','other'/);
});
