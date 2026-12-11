import type {DueApproval} from "./study-session.ts";
import type {LessonEvent} from "./review.ts";
import {lessonKey,requiredMasteryModalities} from "./review.ts";
import {earlyPhases} from "./early-island.ts";
// Prioritise each missing modality after the actual 24-hour boundary.
// Daily observations cannot grant a phase seal or substitute for server assessment.
export function dailyRetentionKeys(approvals:readonly DueApproval[],known:readonly string[],attempts:readonly LessonEvent[],now=Date.now()):Set<string>{
 const eligible=new Set(known),keys=new Set<string>();
 for(const approval of approvals){
  const at=Date.parse(approval.transfer_at)+86400000;
  if(approval.retained_at||!Number.isFinite(at)||at>now)continue;
  const phase=earlyPhases.find(p=>p.id===approval.phase_id);
  for(const c of phase?.chunks??[]){
   if(!eligible.has(c.id))continue;
   for(const modality of requiredMasteryModalities(c.id)){
    const observations=attempts.filter(e=>e.item_id===c.id&&e.modality===modality&&Date.parse(e.created_at)>=at&&Date.parse(e.created_at)<=now).sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
    if(!observations.length||observations[0].result!=="correct"||observations[0].error_kind)keys.add(lessonKey({item_id:c.id,modality}));
   }
  }
 }
 return keys;
}
