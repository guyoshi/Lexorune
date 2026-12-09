// Offline-only transform; fail closed if the legacy source changes.
import {readFileSync} from "node:fs";
const sourcePath=new URL("../supabase/migrations/20261209110955_stage_village_server_gates_disabled.sql",import.meta.url);
const fixture=name=>readFileSync(new URL("../supabase/staging/"+name,import.meta.url),"utf8");
function replaceOnce(s,from,to){
 if(s.split(from).length!==2)throw Error("legacy engine anchor missing or ambiguous: "+from);
 return s.replace(from,()=>to);
}
export function candidateEngineSQL(source=readFileSync(sourcePath,"utf8"),template=fixture("greeting_candidate_engine.sql")){
 const start=source.indexOf("CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()");
 if(start<0)throw Error("missing legacy engine");
 let sql=source.slice(start);
 const startAnchor=" new.target_locale:=v_locale;new.route_version:=v_version;";
 sql=replaceOnce(sql,startAnchor,startAnchor+"\n"+fixture("greeting_candidate_start.sql"));
 sql=replaceOnce(sql,"and route_version=v_version and mode='practice' and completed_at is not null)","and route_version=v_version and content_revision='legacy-'||v_version and mode='practice' and completed_at is not null)");
 const retentionAnchor=" if not found or v_transfer>now()-interval '24 hours' then raise exception 'retention not due' using errcode='42501';end if;";
 sql=replaceOnce(sql,retentionAnchor,retentionAnchor+"\n"+fixture("greeting_legacy_retention_guard.sql"));
 sql=replaceOnce(sql,"v_chunk text;v_correction text;","v_chunk text;v_correction text;v_granted boolean;");
 const gradeAnchor=" v_order:=v_run.activity_order;v_total:=v_run.total;";
 sql=replaceOnce(sql,gradeAnchor,fixture("greeting_candidate_grade.sql")+gradeAnchor);
 return replaceOnce(template,"-- CANDIDATE_ENGINE_FUNCTIONS",sql);
}
