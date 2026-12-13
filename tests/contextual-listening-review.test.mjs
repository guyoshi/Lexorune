import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {exerciseTemplates,exerciseVariants,effectiveExerciseReviews} from "../src/lib/exercise-library.ts";
import {microTask} from "../src/lib/exercise-micro-tasks.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
import {target} from "../src/lib/early-island.ts";
import {catalogue} from "../supabase/functions/course-audio/catalog.ts";
test("15th model is approved without replacing earlier versions",()=>{assert.equal(exerciseTemplates.length,15);assert.equal(exerciseTemplates.at(-1).id,"contextual-listen-identify");assert.equal(effectiveExerciseReviews()["contextual-listen-identify:v1"].status,"approved");});
test("contextual recognition presents known expressions, one matching answer and an authored sentence in all four varieties",async()=>{const {rows}=await catalogue();for(const v of exerciseVariants){const t=microTask("contextual-listen-identify",v),a=t.activity,s=t.audio[0];assert.equal(t.contextual,true);assert.ok(s.toLowerCase().includes(target(a.chunk,v).toLowerCase()));assert.equal(a.options.filter(o=>gradeActivity(a,v,o.id)==="correct").length,1);assert.ok(rows.some(r=>r.locale===v&&r.text===s));}});
test("candidate review opens immediately and retains a source link even if embedded playback fails",()=>{const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");assert.match(read("src/StudioNativeMediaReview.tsx"),/setOpen\(!!k\)/);assert.match(read("src/StudioNativeMediaReview.tsx"),/scrollIntoView/);assert.match(read("src/ReferenceVideoReview.tsx"),/setFailed\(true\)/);assert.match(read("src/ReferenceVideoReview.tsx"),/href=\{clip.source\}/);});
