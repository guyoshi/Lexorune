import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";
import {buildFunnelPayload,funnelEvents,funnelSteps,funnelForbiddenFields,funnelAllowedFields} from "../src/lib/funnel-payload.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8"),v="123e4567-e89b-42d3-a456-426614174000";
test("payload keeps only allowed fields and drops personal data",()=>{
 const p=buildFunnelPayload("first_answer",v,{source:"ig_reel-1",version:"0.3.0",locale:"en-GB",elapsed_ms:4200.6,email:"a@b.c",name:"Ana",text:"hello",user_id:"x"});
 assert.deepEqual(Object.keys(p).sort(),["elapsed_ms","event","locale","source","version","visitor"]);
 assert.equal(p.elapsed_ms,4201);assert.equal(JSON.stringify(p).includes("a@b.c"),false);
 for(const f of funnelForbiddenFields)assert.equal(funnelAllowedFields.includes(f),false);
});
test("invalid event, visitor, source, locale and elapsed are rejected or nulled",()=>{
 assert.equal(buildFunnelPayload("page_view",v),null);assert.equal(buildFunnelPayload("demo_started","not-uuid"),null);
 const p=buildFunnelPayload("demo_started",v,{source:"Has Space!",locale:"fr-FR",version:"x",elapsed_ms:-5});
 assert.deepEqual([p.source,p.locale,p.version,p.elapsed_ms],[null,null,null,0]);
 assert.equal(buildFunnelPayload("mission_completed",v,{elapsed_ms:9e9}).elapsed_ms,3600000);
});
test("funnel steps show percentage of the previous step in order",()=>{
 const s=funnelSteps({demo_started:10,first_answer:8,mission_completed:4,account_created:1});
 assert.deepEqual(s.map(x=>x.fromPrevious),[null,80,50,25]);assert.deepEqual(funnelSteps({}).map(x=>x.visitors),[0,0,0,0]);
});
test("migration closes the table, dedupes and keeps reading owner-only; events match the contract",()=>{
 const sql=read("supabase/migrations/20261221230000_funnel_events.sql");
 for(const e of funnelEvents)assert.match(sql,new RegExp("'"+e+"'"));
 assert.match(sql,/enable row level security/);assert.match(sql,/revoke all on public\.funnel_events from public,anon,authenticated/);
 assert.match(sql,/grant execute on function public\.lexorune_funnel_summary\(integer\) to service_role/);
 assert.doesNotMatch(sql.replace(/--.*$/gm,""),/user_id|auth\.uid|email|transcript/);
 assert.match(sql,/on conflict do nothing/);
});
test("events are wired at the four product points and the owner read stays owner-only",()=>{
 assert.match(read("src/ExerciseControls.tsx"),/recordFunnel\("first_answer"\)/);
 assert.match(read("src/IslandStudy.tsx"),/recordFunnel\("mission_completed"/);
 assert.match(read("src/LearnerApp.tsx"),/recordFunnel\("account_created"\)/);
 assert.match(read("src/LessonReview.tsx"),/recordFunnel\("review_completed"/);
 assert.match(read("src/main.tsx"),/captureFunnelSource\(\);markFunnelOpened\(\)/);
 const f=read("src/lib/funnel-events.ts");assert.match(f,/doNotTrack/);assert.match(f,/catch\{/);
 assert.match(read("supabase/functions/guardian-audio-beta/index.ts"),/action==="funnel-summary"\)\{if\(!owner\)return reply\(\{error:"forbidden"\}/);
});
