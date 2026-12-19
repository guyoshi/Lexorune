import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("teaching card and semantic theme are shared, isolated from map conversations",()=>{
 const c=read("src/LessonPrompt.tsx"),css=read("src/styles.css");
 assert.match(c,/<RuneCompanion mood=\{mood\} showName=\{false\}>/);assert.match(read("src/RuneCompanion.tsx"),/\/mascot\/lexo-head-/);
 assert.match(c,/notes&&<Tip kind="info"/);
 for(const p of ["IslandStudy","ReferenceLessonFlow"])assert.match(read("src/"+p+".tsx"),/<StandardLessonTemplate/);for(const p of ["StandardLessonTemplate","LessonReview"])assert.match(read("src/"+p+".tsx"),/<LessonPrompt(?:\s|>)/);
 assert.match(css,/:root\[data-theme=dark\] \.lesson-fit\{--lesson-bg:#17212b/);
 assert.match(css,/\.lesson-fit \.lesson-primary\{position:fixed/);
 assert.match(css,/\.lesson-fit \.adaptive-feedback\.note/);
});
test("quality is opt-in, server-only sampling with expiry and restricted studio reads",()=>{
 const sql=read("supabase/staging/lesson_quality_pilot.sql"),edge=read("supabase/functions/studio/index.ts"),settings=read("src/LessonQualityConsent.tsx");
 assert.match(sql,/values\(true,false\)/);
 assert.match(sql,/birth_date<=current_date-interval '18 years'/);
 assert.match(sql,/if p_enabled is false then\s+delete from lexorune_quality_private.consent/);
 assert.match(sql,/on delete cascade/);
 assert.match(sql,/safe_greeting\(new.answer\)/);
 assert.match(sql,/r.phase_id<>'island.greet'/);
 assert.match(sql,/having count\(distinct s.user_id\)>=5/);
 assert.match(sql,/interval '90 days'/);
 assert.match(sql,/revoke all on function public.studio_quality_snapshot\(uuid\) from public,anon,authenticated/);
 assert.ok(edge.indexOf("user.data.user.id!==uid")<edge.indexOf('if(b.action==="quality_snapshot")'));
 assert.match(settings,/p_enabled:null/);
 assert.match(settings,/change\(false\)/);
 assert.match(read("src/Studio.tsx"),/section==="quality"&&<><StudioLessonQuality\/>/);assert.match(read("src/Studio.tsx"),/section==="feedback"&&<StudioProductFeedback\/>/);
 assert.doesNotMatch(read("src/StudioLessonQuality.tsx"),/island_study_receipts|service_role|learner_personal_memory/);
});

test("app suppresses pull-to-refresh, preserves subtle phase art and separates support from AI",()=>{
 const css=read("src/styles.css"),aid=read("src/NativeLessonAid.tsx"),feedback=read("src/ProductFeedback.tsx"),sql=read("supabase/staging/product_feedback_pilot.sql"),edge=read("supabase/functions/studio/index.ts");
 assert.match(css,/html,body\{overscroll-behavior-y:none\}/);
 assert.match(css,/rgba\(245,242,233,\.92\)/);assert.match(css,/rgba\(23,33,43,\.92\)/);
 assert.match(css,/var\(--scene-light,none\)/);assert.match(css,/var\(--scene-dark,none\)/);
 assert.match(aid,/kind==="lesson_help"\?"tip-button":"aid-link"/);
 assert.match(feedback,/if\(!available\)return null/);assert.match(read("src/lib/feedback.ts"),/lexorune_send_feedback/);
 assert.doesNotMatch(feedback,/invokeNativeAi|Groq|MediaRecorder/);
 assert.match(sql,/insert into lexorune_feedback_private.config values\(true,false\)/);
 assert.match(sql,/on delete cascade/);assert.match(sql,/pg_advisory_xact_lock/);
 assert.match(sql,/revoke all on function public.studio_product_feedback/);
 assert.ok(edge.indexOf("user.data.user.id!==uid")<edge.indexOf('if(b.action==="product_feedback_list")'));
});
