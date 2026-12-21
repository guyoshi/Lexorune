import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {announcementTemplate,parseAnnouncement,announcementForVersion} from "../src/lib/release-announcements.ts";
import {studioTests,validationFor,countPassed,devices,variants,statuses} from "../src/lib/studio.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("announcements match exactly the approved release and do not activate on ordinary patch builds",()=>{
 const a=announcementTemplate("0.2.0");
 assert.deepEqual(parseAnnouncement(a),a);
 assert.equal(announcementForVersion([a],"0.1.1"),null);
 assert.deepEqual(announcementForVersion([a],"0.2.0"),a);
 assert.equal(announcementForVersion([{...a,enabled:false}],"0.2.0"),null);
 assert.equal(announcementForVersion([a,a],"0.2.0"),null);
 for(const invalid of [{...a,version:"latest"},{...a,image:"https://example.com/a.png"},{...a,image:"/worlds/../x.png"},{...a,en:{...a.en,body:""}},{...a,pt:{...a.pt,highlights:Array(6).fill("a")}}])assert.equal(parseAnnouncement(invalid),null);
 const catalogue=JSON.parse(read("src/release-announcements.json")).releases;
 assert.ok(catalogue.every(x=>parseAnnouncement(x)));
 assert.equal(new Set(catalogue.map(x=>x.version)).size,catalogue.length);
});
test("manual validation evidence is scoped to a build, device, variant and test",()=>{
 assert.equal(new Set(studioTests.map(x=>x.id)).size,studioTests.length);
 const v={build_id:"aaa",test_key:"audio",device:"desktop",variant:"en-GB",status:"passed",note:"",updated_at:"2026-01-01"};
 assert.equal(countPassed([v],"aaa","desktop","en-GB"),1);
 assert.equal(countPassed([v],"bbb","desktop","en-GB"),0);
 assert.equal(countPassed([v],"aaa","android-pwa","en-GB"),0);
 assert.equal(countPassed([v],"aaa","desktop","en-US"),0);
 assert.equal(validationFor([v],"aaa","voice","desktop","en-GB"),undefined);
 assert.ok(devices.includes("ios-pwa")&&variants.includes("es-MX")&&statuses.includes("blocked"));
});
test("admin access is enforced by server UUID, not email or local client state",()=>{
 const f=read("supabase/functions/studio/index.ts"),u=read("src/Studio.tsx"),m=read("supabase/migrations/20261208211332_studio_validation_and_aggregate_metrics.sql");
 assert.ok(f.indexOf("admin.auth.getUser(token)")<f.indexOf('b.action==="snapshot"'));
 assert.ok(f.indexOf("user.data.user.id!==uid")<f.indexOf('b.action==="save"'));
 assert.match(f,/\.eq\("admin_id",uid\)/);
 assert.match(f,/admin_id:uid/);
 assert.match(m,/enable row level security/i);
 assert.match(m,/revoke all on function public.studio_metrics\(uuid\) from public,anon,authenticated/i);
 assert.match(m,/security invoker/i);
 assert.match(read("src/lib/studio-access.ts"),/r.data\?\.admin===true/);
 assert.doesNotMatch(u,/SUPABASE_SERVICE_ROLE_KEY|LEXORUNE_AUDIO_ADMIN_ID|hotmail\.com/);
});
test("announcements are account-scoped and only shown at a safe home screen",()=>{
 const c=read("src/ReleaseNotice.tsx"),p=read("src/LearnerApp.tsx"),m=read("supabase/migrations/20261208211505_release_notice_seen_per_account.sql");
 assert.match(c,/announcementForVersion\(catalogue.releases,appVersion\)/);
 assert.match(c,/release-seen:"\+userId\+":"\+active.version/);
 assert.match(c,/\.eq\("user_id",userId\)\.eq\("version",active.version\)/);
 assert.match(p,/view==='home'&&profile\?\.onboarding_complete&&active&&!loading&&!error&&!goalOpen&&!guideVisible&&<ReleaseNotice/);
 assert.match(m,/primary key\(user_id,version\)/i);
 assert.match(m,/using \(\(select auth.uid\(\)\)=user_id\)/i);
 assert.match(m,/with check \(\(select auth.uid\(\)\)=user_id\)/i);
});
test("labs share real engines but do not write learning evidence",()=>{
 const s=read("src/Studio.tsx"),l=read("src/EarlyIslandLab.tsx"),p=read("src/PronunciationPractice.tsx"),w=read("public/pronunciada-worker.js");
 assert.match(s,/lessonMemory\(events,now\)/);
 assert.match(s,/planLessonReview\(known,events,now,minutes\)/);
 assert.match(s,/lab=\{\{strictness,threshold,references:phrases,onTest:saveTest\}\}/);
 assert.match(p,/if\(!lab\?\.onTest\|\|!id\)return/);
 assert.match(l,/studyActivities\(phase,mode\)/);
 assert.match(l,/<LocalStandardLesson/);assert.match(read("src/LocalStandardLesson.tsx"),/gradeGreetingAnswer\(activity,variant,value\)/);assert.doesNotMatch(read("src/LocalStandardLesson.tsx"),/supabase|approve_phase/);
 assert.doesNotMatch(l,/supabase|approve_phase/);
 assert.match(p,/lab\?\.strictness/);
 assert.match(w,/scorer.score\(samples,16000,target,labStrictness\):scorer.score\(samples,16000,target,0.3\)/);
 assert.doesNotMatch(s,/\.from\("island_study_runs"|\.from\("lesson_review_attempts"|\.rpc\("approve/);
});

test("owner routing is verified before onboarding and the AI lab is isolated",()=>{
 const a=read("src/LearnerApp.tsx"),f=read("supabase/functions/studio/index.ts"),lab=read("src/StudioAiLab.tsx"),p=read("src/TeachingPack.tsx");
 assert.ok(a.indexOf('if(view==="studio")return <DeferredScreen')<a.indexOf('if(!profile.onboarding_complete)return'));
 assert.match(a,/setView\(v=>v==="home"\?"studio":v\)/);
 assert.match(f,/user\.data\.user\.id!==uid\|\|!user\.data\.user\.email_confirmed_at/);
 assert.doesNotMatch(a,/8952017f|hotmail\.com/);
 assert.match(lab,/parseTeachingResponse\(raw,request,options\)/);
 assert.match(lab,/parseLexoSuggestions\(raw,context\)/);
 assert.match(lab,/standardTeachingSlots\(options,goal,"studio"\)/);
 assert.match(lab,/gradeActivity\(activity,variant,answer\)/);
 assert.doesNotMatch(lab,/supabase|localStorage|updateLexoLines|saveLineState/);
 assert.match(p,/preferencesReady\?sharedInterest\(\{\.\.\.prefs,share_interest:shareInterest\}\)/);
});

test("Studio calls explicitly carry the current session token and errors do not silently enter onboarding",()=>{const h=read("src/lib/studio-access.ts"),a=read("src/LearnerApp.tsx"),s=read("src/Studio.tsx");assert.match(h,/auth\.getSession\(\)/);assert.match(h,/Authorization:"Bearer "\+token/);assert.match(h,/apikey:import\.meta\.env\.VITE_SUPABASE_PUBLISHABLE_KEY/);assert.match(h,/response\.status===403/);assert.match(h,/payload\?\.admin===false/);assert.ok(a.indexOf('if(studioAccess==="unavailable"&&!allowLearnerFallback)')<a.indexOf("if(!profile.onboarding_complete)return"));assert.match(s,/invokeStudio\(\{action:"snapshot"\}\)/);assert.match(s,/invokeStudio\(\{action:"save"/);});

test("opening replay is admin-only and never marks normal onboarding complete",()=>{const s=read("src/SettingsView.tsx"),a=read("src/LearnerApp.tsx"),p=read("src/Studio.tsx");assert.doesNotMatch(s,/Replay opening|Rever abertura|go\("intro"\)/);assert.match(p,/if\(!snapshot\|\|replayBusy\)return/);assert.match(p,/if\(await checkStudioAccess\(\)==="allowed"\)setReplay\(true\)/);assert.match(p,/section==="validation"&&<>\{devToolsEnabled&&<div className="studio-card"/);assert.match(p,/snapshot&&replay&&<Intro onDone=\{\(\)=>setReplay\(false\)\}/);assert.doesNotMatch(p,/markIntroSeen\(/);assert.match(a,/setView\(!edit\?'memory-consent':'home'\)/);assert.match(a,/view==='memory-consent'&&active/);});


test("app and Studio share a persistent Lexo loading transition",()=>{
 const app=read("src/App.tsx"),learner=read("src/LearnerApp.tsx"),deferred=read("src/DeferredScreen.tsx"),studio=read("src/Studio.tsx"),transition=read("src/LexoTransition.tsx"),css=read("src/styles.css");
 assert.match(app,/<LexoTransitionProvider>\{isDemoRequest\(location\.search\)\?.*:<AppContent\/>/);assert.match(app,/loading\?<LexoLoading\/>/);assert.match(learner,/if\(loading\|\|studioAccess==="checking"\)return <LexoLoading\/>/);assert.match(deferred,/fallback=\{<LexoLoading\/>\}/);assert.match(studio,/if\(!snapshot&&!error\)return <LexoLoading\/>/);assert.doesNotMatch(deferred,/Opening…/);assert.doesNotMatch(studio,/Checking access and data…/);assert.match(transition,/inert=\{phase!=="ready"\}/);assert.match(transition,/setPhase\("fading"\)/);assert.match(transition,/prefers-reduced-motion|reducedMotion\(\)/);assert.match(css,/lexo-transition-overlay\[data-phase=fading\]\{opacity:0;transition:opacity 320ms/);
});

import {studioGroups,studioTools,studioShortcuts,studioGroupFor} from "../src/lib/studio-navigation.ts";
test("Studio has four goal areas, unique tools and direct home shortcuts",()=>{assert.equal(studioGroups.length,4);assert.equal(new Set(studioTools.map(x=>x.id)).size,studioTools.length);for(const t of studioTools)assert.equal(studioGroupFor(t.id),t.group);for(const g of studioGroups)assert.equal(studioGroupFor(g.landing),g.id);for(const id of studioShortcuts)assert.ok(studioTools.some(t=>t.id===id));assert.ok(studioShortcuts.includes("oral")&&studioShortcuts.includes("quotas"));const s=read("src/Studio.tsx");for(const t of studioTools)assert.ok(s.includes('section==="'+t.id+'"'),"missing tool "+t.id);assert.doesNotMatch(s,/studio-section-picker/);assert.match(s,/oralBetaAllowed\?<Suspense/);assert.match(s,/owner embedded onExit=\{\(\)=>go\("learning-home"\)\}/);assert.match(read("src/LearnerApp.tsx"),/oralBetaAllowed=\{!!active&&!!profile&&profile.onboarding_complete&&adultMemoryEligible\(profile.birth_date\)\}/);});

test("read-only permission probes never fail for an ordinary learner while every real action stays forbidden",()=>{
 const f=read("supabase/functions/studio/index.ts"),c=read("supabase/functions/course-audio/index.ts"),h=read("src/lib/studio-access.ts");
 assert.match(f,/return reply\(\{admin:false\},probe==="access"\?200:403\)/);
 assert.match(c,/return reply\(\{admin:false\},probe==="plan"\?200:403\)/);
 assert.ok(f.indexOf("user.data.user.id!==uid")<f.indexOf('probe==="access"'));
 assert.ok(f.indexOf('probe==="access"')<f.indexOf('b.action==="snapshot"'));
 assert.ok(c.indexOf("user.data.user.id!==uid")<c.indexOf('probe==="plan"'));
 assert.ok(c.indexOf('probe==="plan"')<c.indexOf('https://api.fish.audio/v1/tts'));
 assert.match(h,/response\.status===403/);assert.match(h,/payload\?\.admin===false/);assert.match(h,/r\.data\?\.admin===false/);
});
