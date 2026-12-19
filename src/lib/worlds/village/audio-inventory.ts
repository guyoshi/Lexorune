// Village (world 2) configuration for the shared audio-inventory factory:
// study phases and reference activities, plus discovery expressions and
// Guardian tasks as extra per-locale sources, in the original order.
import {villageStudyPhases} from "../../village-study.ts";
import {villageExpressions} from "../../village-discoveries.ts";
import {villageReferenceActivities} from "./reference-activities.ts";
import {villageGuardianReference} from "./guardian.ts";
import {target} from "../../early-island.ts";
import {makeAudioInventory} from "../shared/audio-inventory.ts";
export const villageAudioInventory=makeAudioInventory({
 studyPhases:villageStudyPhases,
 referenceActivities:villageReferenceActivities,
 extras:async(add,v)=>{
  for(const id of ["village.extra.01","village.extra.02"])for(const entry of villageExpressions(id,v))await add(v,entry.text,id,"discovery");
  for(let form=0;form<4;form++)for(const task of villageGuardianReference(form,v)){
   if(task.modality==="listening")for(const text of task.audioSequence?.map(x=>v.startsWith("es")?x.es:x.en)??[target(task.chunk,v)])await add(v,text,"village.boss","guardian-listening");
   if(task.interaction)await add(v,v.startsWith("es")?task.interaction.audio.es:task.interaction.audio.en,"village.boss","guardian-dialogue");
  }
 }
});
