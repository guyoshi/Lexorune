// Generate immutable rules for rollback-only SQL tests. No personal data or connection.
import {npcCatalogue as cat} from "../src/lib/npc/catalogue.ts";
import {validateNpcCatalogue} from "../src/lib/npc/engine.ts";
if(process.argv.length!==2)throw Error("no parameters accepted");
const errors=validateNpcCatalogue(cat);if(errors.length)throw Error(errors.join(", "));
const sql=x=>"'"+String(x).replaceAll("'","''")+"'";
for(const n of cat.nodes){
 const rule={kind:n.kind,residents:n.residents,requires:n.requires,after:n.after,conditions:n.conditions??[],choices:(n.choices??[]).map(o=>({id:o.id,requiresResidents:o.requiresResidents??[]})),fact:n.fact??null};
 process.stdout.write("insert into lexorune_private.npc_preview_rules(revision,node_id,rule) values ("+cat.revision+","+sql(n.id)+","+sql(JSON.stringify(rule))+"::jsonb);\n");
}
