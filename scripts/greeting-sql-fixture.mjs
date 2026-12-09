// Build a standalone, disposable PostgreSQL fixture from the real legacy
// DDL and current start/grade trigger definitions. NOT a full Supabase stack.
// No connection or credentials; only SQL output. A synthetic route RPC stands in for pack/gate logic.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {legacySeedRows,experimentSQL} from "./greeting-revision-sql.mjs";
import {candidateEngineSQL} from "./greeting-candidate-engine.mjs";
import {greetingClientStartSQL} from "./greeting-client-start-sql.mjs";
const migration=name=>readFileSync(new URL("../supabase/migrations/"+name,import.meta.url),"utf8");
const fixture=name=>readFileSync(new URL("../supabase/staging/"+name,import.meta.url),"utf8");
function slice(source,from,to){
 const start=source.indexOf(from),end=source.indexOf(to,start+from.length);
 if(start<0||end<0)throw Error("legacy DDL boundary changed: "+from);
 return source.slice(start,end);
}
const literal=v=>"'"+String(v).replaceAll("'","''")+"'";
export function buildGreetingFixture(){
 const base=migration("20261205215742_locale_routes_teaching_packs_and_study_runs.sql");
 const versioned=migration("20261205220417_versioned_locale_activity_keys_and_request_serialisation.sql");
 const adaptive=migration("20261206101421_adaptive_island_practice_and_spelling_feedback.sql");
 const grammar=migration("20261207153904_grammar_evidence_and_bounded_remediation.sql");
 const current=migration("20261209110955_stage_village_server_gates_disabled.sql");
 const locales=["en-GB","en-US","es-ES","es-MX"];
 const seeds=locales.flatMap(loc=>legacySeedRows(base).map(k=>"("+[loc,"0.1.0","island.greet",k.mode].map(literal).join(",")+","+k.ordinal+","+[k.step_id,k.kind].map(literal).join(",")+","+literal(JSON.stringify(loc.startsWith("es")?k.es:k.en))+"::jsonb)"));
 const start="CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()";
 if(!current.includes(start)||!current.trimEnd().endsWith("end $function$;"))throw Error("current trigger boundary changed");
 return [
 fixture("greeting_fixture_prelude.sql"),
 slice(base,"create table public.curriculum_locale_phases(","insert into public.curriculum_locale_phases"),
 "insert into public.curriculum_locale_phases(target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options) values\n"+locales.map(l=>"("+[l,"island.greet","island","0.1.0"].map(literal).join(",")+",1,true,'[]','[\"fixture\"]')").join(",\n")+";",
 slice(base,"create table public.locale_phase_approvals(","create function public.lexorune_locale_route"),
 slice(base,"create table public.island_study_runs(","create function lexorune_private.start_island_run"),
 slice(base,"create table public.island_study_receipts(","create function lexorune_private.grade_island_receipt"),
 slice(versioned,"create table lexorune_private.locale_activity_keys(","insert into lexorune_private.locale_activity_keys"),
 "alter table lexorune_private.locale_activity_keys enable row level security; revoke all on lexorune_private.locale_activity_keys from public,anon,authenticated;",
 "insert into lexorune_private.locale_activity_keys(target_locale,route_version,phase_id,mode,ordinal,step_id,kind,answers) values\n"+seeds.join(",\n")+";",
 slice(adaptive,"alter table public.island_study_runs","create table lexorune_private.island_minor_spelling"),
 slice(grammar,"alter table public.island_study_receipts","insert into lexorune_private.island_grammar_patterns"),
 current.slice(current.indexOf(start)),
 "revoke all on function lexorune_private.start_island_run(),lexorune_private.grade_island_receipt() from public,anon,authenticated;",
 "create trigger start_island_run before insert on public.island_study_runs for each row execute function lexorune_private.start_island_run();",
 "create trigger grade_island_receipt before insert on public.island_study_receipts for each row execute function lexorune_private.grade_island_receipt();",
 fixture("greeting_fixture_before.sql"),
 experimentSQL().replace(/rollback;\s*$/,()=>[fixture("greeting_fixture_after.sql"),candidateEngineSQL(),fixture("greeting_candidate_regression.sql"),greetingClientStartSQL(),fixture("greeting_client_start_regression.sql"),fixture("greeting_client_receipts.sql"),fixture("greeting_client_receipts_regression.sql"),fixture("greeting_client_status.sql"),fixture("greeting_client_status_regression.sql"),fixture("greeting_client_history.sql"),fixture("greeting_client_history_regression.sql"),"rollback;\n"].join("\n")),
 "do $$ begin if to_regclass('lexorune_private.phase_revision_keys') is not null or exists(select 1 from information_schema.columns where table_schema='public' and table_name='island_study_runs' and column_name='content_revision') then raise exception 'experiment failed to roll back'; end if; end $$;"
 ].join("\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==2)throw Error("fixture accepts no arguments");
 process.stdout.write(buildGreetingFixture());
}
