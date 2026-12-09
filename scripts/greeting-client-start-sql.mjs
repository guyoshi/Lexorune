// Experimental explicit client start contract. No production migration or activation.
import {readFileSync} from "node:fs";
import {candidateEngineSQL} from "./greeting-candidate-engine.mjs";
const fixture=name=>readFileSync(new URL("../supabase/staging/"+name,import.meta.url),"utf8");
function replaceOnce(s,from,to){
 if(s.split(from).length!==2)throw Error("candidate start anchor changed: "+from);
 return s.replace(from,()=>to);
}
export function greetingClientStartSQL(){
 const engine=candidateEngineSQL();
 const from=engine.indexOf("CREATE OR REPLACE FUNCTION lexorune_private.start_island_run()");
 const to=engine.indexOf("CREATE OR REPLACE FUNCTION lexorune_private.grade_island_receipt()",from);
 if(from<0||to<0)throw Error("missing engine boundary");
 let start=engine.slice(from,to);
 start=replaceOnce(start," new.content_revision:='legacy-'||v_version;"," if new.content_revision is null then new.content_revision:='legacy-'||v_version;end if;");
 start=replaceOnce(start," if new.phase_id='island.greet' and v_version='0.1.0'"," if new.content_revision='greet-core-candidate-1' and new.phase_id='island.greet' and v_version='0.1.0'");
 start=replaceOnce(start," select count(*) into new.total from lexorune_private.locale_activity_keys"," if new.content_revision<>'legacy-'||v_version then raise exception 'requested revision unavailable' using errcode='42501';end if;\n select count(*) into new.total from lexorune_private.locale_activity_keys");
 return start+"\n"+fixture("greeting_client_start_contract.sql");
}
