import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {defaultProfile,editableProfile} from "../src/lib/onboarding.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("daily plan shows a review and a lesson; pedagogical detail is on demand",()=>{
 const home=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx").split("export function AdventureMap")[0];
 assert.match(home,/Objetivo de hoje/);
 assert.match(home,/1 revisão \+ 1 aula/);
 assert.match(home,/<Tip kind="note" label=\{l\("Progresso e próximo objetivo","Progress and next goal"\)\}><strong>\{l\("Próximo objetivo"/);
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
 assert.doesNotMatch(read("src/AdventureView.tsx")+read("src/AdventureMap.tsx"),/use \+ and −|ou \+ e −/);
});
test("Legacy Gemini preferences persist, but selection is removed from the learner profile",()=>{
 assert.equal(editableProfile({...defaultProfile("test"),preferred_ai:"gemini"}).preferred_ai,"gemini");
 assert.doesNotMatch(read("src/LearnerApp.tsx"),/Qual IA prefere usar\?/);
 assert.doesNotMatch(read("src/ProfileEditor.tsx"),/\["gemini","Gemini"\]/);
 assert.match(read("src/AiHandoff.tsx"),/preferredAi==="gemini"\?"https:\/\/gemini\.google\.com\/app"/);
 assert.match(read("supabase/migrations/20261208104342_allow_gemini_preferred_ai.sql"),/'chatgpt','claude','gemini','other'/);
});

test("quick mission has a separate accessible first-use note and reduced-motion support",()=>{
 const home=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx");
 const tip=read("src/Tip.tsx");
 const css=read("src/styles.css");
 assert.match(home,/className="home-quick-row"/);
 assert.match(home,/kind="note" important seenKey=\{"home-quick-v1:"\+profile\.user_id\}/);
 assert.match(home,/O que é a missão rápida\?/);
 assert.match(home,/não uma aula completa/);
 assert.match(tip,/seen\(seenKey\)/);
 assert.match(tip,/markSeen\(seenKey\)/);
 assert.match(tip,/aria-label=\{label\?\?/);
 assert.match(css,/button\.tip-button, \.lesson-fit button\.tip-button, \.practice button\.tip-button\{[^}]*width:28px;[^}]*height:28px;/);assert.doesNotMatch(css,/\.home-quick-row \.tip-button\{[^}]*44px/);
 assert.match(css,/prefers-reduced-motion:reduce\)\{\.tip-blink\{animation:none/);
});
