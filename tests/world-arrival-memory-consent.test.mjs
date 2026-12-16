import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {adultMemoryEligible} from "../src/lib/personal-memory.ts";
import {defaultPreferences,nextMemoryQuestion,sharedInterest} from "../src/lib/ai-exchange.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("memory requires explicit opt-in, age pilot and spaced questions",()=>{
 assert.equal(defaultPreferences.personalisation_consent,false);
 assert.equal(nextMemoryQuestion(defaultPreferences,2,"r"),null);
 assert.equal(sharedInterest({...defaultPreferences,interest:"travel",share_interest:true}),null);
 const p={...defaultPreferences,personalisation_consent:true,memory_questions_enabled:true};
 assert.equal(nextMemoryQuestion(p,2,"r2"),"interest");assert.equal(nextMemoryQuestion(p,3,"r3"),null);assert.equal(nextMemoryQuestion(p,6,"r6"),"interest");
 const complete={...p,interest:"travel",interest_detail:"cities",interest_question_state:"complete",interest_prompt_run_id:"r3"};
 assert.equal(nextMemoryQuestion(complete,5,"r5"),"specific");assert.equal(nextMemoryQuestion(complete,6,"r6"),null);assert.equal(nextMemoryQuestion({...complete,specific_question_asked:true},9,"r9"),null);
 assert.equal(adultMemoryEligible("2008-12-09",new Date("2026-12-09T12:00Z")),true);
 assert.equal(adultMemoryEligible("2008-12-10",new Date("2026-12-09T12:00Z")),false);assert.equal(adultMemoryEligible(null),false);
 const sql=read("supabase/migrations/20261209122024_memory_personalisation_opt_in.sql");
 assert.match(sql,/personalisation_consent boolean not null default false/);assert.match(sql,/optional_memory_requires_consent/);assert.match(sql,/personal_memory='\{\}'::jsonb/);
 const guard=read("supabase/migrations/20261209122334_memory_adult_pilot_guard.sql");assert.match(guard,/18 years/);
 const m=read("src/LearningMemory.tsx");assert.match(m,/personalisation_consent:false,memory_questions_enabled:false,interest:null,interest_detail:null,share_interest:false,personal_memory:\{\}/);
});
test("opening ends at first-stage local map; cinematic world entry stays behind server gate",()=>{
 const a=read("src/LearnerApp.tsx"),i=read("src/Intro.tsx"),w=read("src/WorldArrival.tsx"),v=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx");
 assert.match(a,/view==='memory-consent'&&active/);assert.match(a,/id:"island.greet"\}\);setView\('map'\)/);assert.match(a,/startScope="local"/);
 assert.match(i,/vw-W\*s/);assert.match(i,/offset:\.77/);assert.match(i,/setPart\("fade"\)/);assert.match(i,/<WorldArrival world="island"/);
 assert.match(w,/Lexolândia/);assert.match(w,/islandLandmarks\["island.greet"\]/);assert.match(w,/playSfxOnce\("worldDiscovery"/);assert.match(w,/prefers-reduced-motion|reducedMotion\(\)/);
 assert.match(v,/localWorld==="village"&&canVillage&&arrival/);
 const file=readFileSync(new URL("../public/audio/sfx/world-discovery.mp3",import.meta.url));
 assert.equal(createHash("sha1").update("blob "+file.length+"\0").update(file).digest("hex"),"a5d7004e06019de58ad964ea64a9775e3155758c");
});

test("onboarding explains personalisation concretely and preserves a free choice",()=>{
 const c=read("src/MemoryConsent.tsx"),css=read("src/memory-consent.css");
 for(const term of ["Vamos nos conhecer melhor?","Adoro viajar!","Em outro dia","Não são notificações, lembretes ou gravações de voz","Seu progresso nas aulas é salvo com ou sem memória pessoal","Permitir personalização com memória","Continuar sem memória pessoal","todos os idiomas da sua conta","Configurações → Memória"])assert.ok(c.includes(term),term);
 assert.match(c,/personalisation_consent:allow&&eligible,memory_questions_enabled:allow&&eligible/);
 assert.match(c,/className="secondary" disabled=\{busy\} onClick=\{\(\)=>void finish\(true\)\}/);
 assert.match(c,/className="secondary" disabled=\{busy\} onClick=\{\(\)=>void finish\(false\)\}/);
 assert.match(css,/@media\(max-width:650px\)/);
 assert.doesNotMatch(c,/defaultChecked|autoFocus/);
});

test("memory settings permits voluntary manual edits; questions stay after learning encounters",()=>{
 const m=read("src/LearningMemory.tsx"),study=read("src/IslandStudy.tsx");
 const boundary=m.indexOf("// Settings is a memory review");
 assert.ok(boundary>0);
 const encounters=m.slice(0,boundary),settings=m.slice(boundary);
 assert.match(encounters,/if\(runId\)\{/);
 assert.match(encounters,/nextMemoryQuestion\(prefs,count,runId\)/);
 assert.match(encounters,/Prefiro não responder/);
 assert.match(settings,/personalMemoryKeys\.filter\(key=>!!prefs\.personal_memory\?\.\[key\]\?\.trim\(\)\)/);
 assert.match(settings,/!hasFacts&&!editDraft\?<><RuneCompanion/);
 assert.match(settings,/personalMemoryKeys\.map\(key=><label/);
 assert.doesNotMatch(settings,/questionText\(|optionText\(/);
 assert.match(settings,/Corrigir ou apagar registros/);
 assert.match(study,/firstApproval&&practiceId&&<LearningMemory/);
});
