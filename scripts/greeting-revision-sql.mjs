// Offline-only compiler for the disposable greeting SQL experiment.
// No database connection, environment credentials, or deployment side effects.
import {readFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {compileGreetingKeys,greetingLocales,legacyGreetingRevision} from "../src/lib/study/greeting-revision.ts";
import {greetingContentRevision} from "../src/lib/worlds/island/greet-next.ts";
const modes=["practice","transfer","retention"];
const sourcePath=new URL("../supabase/migrations/20261205215742_locale_routes_teaching_packs_and_study_runs.sql",import.meta.url);
const prototypePath=new URL("../supabase/staging/greeting_revision_contract.sql",import.meta.url);
const literal=value=>"'"+String(value).replaceAll("'","''")+"'";
const json=value=>literal(JSON.stringify(value))+"::jsonb";
const sorted=a=>[...new Set(a)].sort();
const signature=a=>JSON.stringify(sorted(a));
export function legacySeedRows(source=readFileSync(sourcePath,"utf8")){
 const rows=[];
 const pattern=/^\('island\.greet','(practice|transfer|retention)',(\d+),'([^']+)','([^']+)','((?:[^']|'')*)'::jsonb,'((?:[^']|'')*)'::jsonb\),?;?$/gm;
 for(const m of source.matchAll(pattern))rows.push({mode:m[1],ordinal:Number(m[2]),step_id:m[3],kind:m[4],en:JSON.parse(m[5].replaceAll("''","'")),es:JSON.parse(m[6].replaceAll("''","'"))});
 if(rows.length!==21)throw Error("legacy greeting seed must contain exactly 21 rows");
 return rows;
}
export function verifyLegacyGreetingSeed(rows=legacySeedRows()){
 let graded=0,ungraded=0;
 for(const locale of greetingLocales)for(const mode of modes){
  const keys=compileGreetingKeys(locale,legacyGreetingRevision,mode),seed=rows.filter(r=>r.mode===mode);
  if(keys.length!==seed.length)throw Error("legacy mode size mismatch");
  for(const key of keys){
   const old=seed.find(r=>r.ordinal===key.ordinal);
   if(!old||old.step_id!==key.step_id||old.kind!==key.kind)throw Error("legacy step mismatch: "+key.step_id);
   if(["discover","repeat"].includes(key.kind)){
    // Historical bank stores the chunk ID but the trigger ignores its answers and accepts only continue/skip.
    if(signature(key.answers)!==signature(["continue","skip"]))throw Error("invalid self-report contract");
    ungraded++;continue;
   }
   if(signature(key.answers)!==signature(locale.startsWith("es")?old.es:old.en))throw Error("legacy answers mismatch: "+locale+" "+key.step_id);
   graded++;
  }
 }
 return {graded,ungraded,total:graded+ungraded};
}
export function candidateGreetingKeys(){
 const keys=greetingLocales.flatMap(locale=>modes.flatMap(mode=>compileGreetingKeys(locale,greetingContentRevision,mode)));
 if(keys.length!==182||new Set(keys.map(k=>[k.target_locale,k.mode,k.ordinal].join("|"))).size!==keys.length)throw Error("unexpected candidate key count or identity");
 return keys;
}
export function candidateInsertSQL(keys=candidateGreetingKeys()){
 // All rows come exclusively from the authored compiler; no user input or credentials.
 const rows=keys.map(k=>"("+[k.target_locale,k.phase_id,k.route_version,k.content_revision,k.mode].map(literal).join(",")+","+k.ordinal+","+[k.step_id,k.chunk_id,k.kind].map(literal).join(",")+","+json(k.answers)+")");
 return "insert into lexorune_private.phase_revision_keys(target_locale,phase_id,route_version,content_revision,mode,ordinal,step_id,chunk_id,kind,answers) values\n"+rows.join(",\n")+";\n";
}
export function experimentSQL(prototype=readFileSync(prototypePath,"utf8")){
 verifyLegacyGreetingSeed();
 const marker="-- IMPORT_CANDIDATE_GREETING_KEYS";
 if(prototype.split(marker).length!==2||!/^rollback;\s*$/m.test(prototype))throw Error("unexpected SQL experiment template");
 return prototype.replace(marker,candidateInsertSQL());
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(process.argv.length!==3||process.argv[2]!=="--experiment")throw Error("usage: node --experimental-strip-types scripts/greeting-revision-sql.mjs --experiment");
 process.stdout.write(experimentSQL());
}
