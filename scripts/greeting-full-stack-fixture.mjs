// Generate a rollback-only integration test for an empty, fully migrated Supabase local stack.
// No database connection, credentials or migrations are performed by this generator.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {experimentSQL} from "./greeting-revision-sql.mjs";
import {candidateEngineSQL} from "./greeting-candidate-engine.mjs";
import {greetingClientStartSQL} from "./greeting-client-start-sql.mjs";
const fixture=name=>readFileSync(new URL("../supabase/staging/"+name,import.meta.url),"utf8");
export function buildFullStackGreetingFixture(){
 const experiment=experimentSQL();
 if(!/^--[\s\S]*?\nbegin;\n/.test(experiment)||!/\nrollback;\s*$/.test(experiment))throw Error("unexpected experiment boundaries");
 const body=experiment.replace(/^([\s\S]*?)\nbegin;\n/,(_,comments)=>comments+"\n").replace(/\nrollback;\s*$/,"");
 const candidate=fixture("greeting_candidate_regression.sql");
 const marker="insert into lexorune_private.greeting_candidate_enrollment";
 const idx=candidate.indexOf(marker);
 if(idx<0)throw Error("candidate fixture setup changed");
 return [
 "begin;",
 fixture("greeting_full_stack_seed.sql"),
 fixture("greeting_fixture_before.sql"),
 body,
 fixture("greeting_fixture_after.sql"),
 candidateEngineSQL(),
 candidate.slice(idx),
 greetingClientStartSQL(),
 fixture("greeting_client_start_regression.sql"),
 fixture("greeting_client_receipts.sql"),
 fixture("greeting_client_receipts_regression.sql"),
 fixture("greeting_client_status.sql"),
 fixture("greeting_client_status_regression.sql"),
 fixture("greeting_client_history.sql"),
 fixture("greeting_client_history_regression.sql"),
 fixture("greeting_full_stack_reset.sql"),
 "rollback;",
 "do $$ begin if exists(select 1 from auth.users) or exists(select 1 from public.adventures) or to_regclass('lexorune_private.phase_revision_evidence') is not null then raise exception 'full stack fixture rollback failed';end if;end $$;"
 ].join("\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==2)throw Error("fixture accepts no arguments");
 process.stdout.write(buildFullStackGreetingFixture());
}
