// Produce the reviewable, disabled-by-default installation package.
// Offline only. No connection or linked project, no fixture data or enrollment.
// This is NOT a deployed migration. CI applies it only to a disposable database.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {experimentSQL} from "./greeting-revision-sql.mjs";
import {candidateEngineSQL} from "./greeting-candidate-engine.mjs";
import {greetingClientStartSQL} from "./greeting-client-start-sql.mjs";
const fixture=name=>readFileSync(new URL("../supabase/staging/"+name,import.meta.url),"utf8");
export function buildGreetingPilotPackage(){
 const source=experimentSQL(),begin=source.indexOf("\nbegin;\n"),end=source.indexOf("\n-- Synthetic regression of structural invariants");
 if(begin<0||end<=begin)throw Error("unexpected experimental boundaries");
 const ddl=source.slice(begin+"\nbegin;\n".length,end);
 // The interim legacy pin is immediately replaced in the same transaction.
 return [
 "-- Reviewable greeting revision package; candidate DISABLED, no enrollment.",
 "begin;",
 ddl,candidateEngineSQL(),greetingClientStartSQL(),
 fixture("greeting_client_receipts.sql"),fixture("greeting_client_status.sql"),fixture("greeting_client_history.sql"),
 "drop function lexorune_private.stage_legacy_run_pin();",
 "do $$ begin",
 " if (select count(*) from lexorune_private.phase_revision_keys)<>182 then raise exception 'incomplete candidate bank';end if;",
 " if exists(select 1 from lexorune_private.phase_content_revisions where content_revision='greet-core-candidate-1' and enabled) or exists(select 1 from lexorune_private.greeting_candidate_enrollment) then raise exception 'candidate unexpectedly active';end if;",
 " if exists(select 1 from public.island_study_runs where content_revision<>'legacy-'||route_version) then raise exception 'historical revision changed';end if;",
 " if has_column_privilege('authenticated','public.island_study_runs','content_revision','INSERT') or has_table_privilege('authenticated','lexorune_private.phase_revision_keys','SELECT') then raise exception 'revision privilege invalid';end if;",
 "end $$;",
 "commit;"
 ].join("\n");
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==2)throw Error("package generator accepts no arguments");
 process.stdout.write(buildGreetingPilotPackage());
}
