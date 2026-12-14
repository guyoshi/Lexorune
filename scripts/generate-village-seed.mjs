// Generate deterministic private answer keys and route rows from authored source.
// Run: node --experimental-strip-types scripts/generate-village-seed.mjs
// Output is staged SQL, never executes or enables the world.
import {villageStudyPhases,villageActivities} from "../src/lib/village-study.ts";
import {target} from "../src/lib/early-island.ts";
import {normalCue} from "../src/lib/learning-cues.ts";
const variants=["en-GB","en-US","es-ES","es-MX"],version="0.1.0",quote=x=>"'"+String(x).replaceAll("'","''")+"'",json=x=>quote(JSON.stringify(x))+"::jsonb";
export function generateVillageSeed(edition="staged-0.1.0"){
 const rows=[],routes=[],keys=[],seen=new Set();
 for(const variant of variants){
  const phases=villageStudyPhases(variant,edition);
  for(const [i,p] of phases.entries()){
   if(!seen.has(p.id)){seen.add(p.id);rows.push([quote(p.id),"'village'",quote(p.title.pt),seen.size,quote(version),"false","true"].join(","));}
   // One global route order; first Village stage depends on the Island Guardian.
   const requirements=[[i===0?"island.boss":phases[i-1].id]];
   const options=p.chunks.filter(c=>!c.id.startsWith("v-letter-")&&!c.id.startsWith("v-number-")).map(c=>target(c,variant));
   routes.push([quote(variant),quote(p.id),"'village'",quote(version),13+i,"false",json(requirements),json(options)].join(","));
   for(const mode of ["practice","transfer","retention"]){
    for(const [ordinal,a] of villageActivities(p,mode).entries()){
     const answers=a.kind==="recall"?[...new Set((variant.startsWith("es")?a.chunk.aliasesEs:a.chunk.aliasesEn).map(normalCue))]:a.kind==="listen"||a.kind==="choose"?[a.chunk.id]:[];
     keys.push([quote(variant),quote(version),quote(p.id),quote(mode),ordinal,quote(a.id),quote(a.kind),json(answers)].join(","));
    }
   }
  }
 }
 const insert=(table,cols,records)=>"insert into "+table+"("+cols+") values\n"+records.map(r=>"("+r+")").join(",\n")+";\n";
 return "-- World 2 staged; no public activation. Existing user data untouched.\n"+insert("public.curriculum_phases","id,world_id,title,display_order,curriculum_version,enabled,requires_pack",rows)+insert("public.curriculum_locale_phases","target_locale,phase_id,world_id,route_version,display_order,released,requirement_groups,phrase_options",routes)+insert("lexorune_private.locale_activity_keys","target_locale,route_version,phase_id,mode,ordinal,step_id,kind,answers",keys);
}
if(process.argv[1]&&new URL(import.meta.url).pathname.endsWith(process.argv[1].replaceAll("\\","/")))process.stdout.write(generateVillageSeed());
