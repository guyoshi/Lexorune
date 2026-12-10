import type {Bilingual,EarlyActivity,TargetLocale} from "./core.ts";
import {gradeActivity} from "./core.ts";
export type GuardianSkill={id:string;label:Bilingual;phaseId:string;modality:"writing"|"reading"|"listening"|"speaking"|"interaction"};
export type GuardianStep={id:string;skill:string};
export type GuardianReceipt={step_id:string;result:"correct"|"incorrect"|"ungraded";feedback_note?:string|null};
export type GuardianDefinition={id:string;worldId:string;residentId:string;promise:Bilingual;skills:readonly GuardianSkill[]};
export type GuardianFeedback={status:"incomplete"|"strong"|"focused"|"broad";observed:number;correct:number;gaps:GuardianSkill[];spelling:GuardianSkill[]};
const b=(pt:string,en:string):Bilingual=>({pt,en});
// Presentation only: never calculates a server pass threshold or confers approval.
export function guardianFeedback(def:GuardianDefinition,steps:readonly GuardianStep[],receipts:readonly GuardianReceipt[]):GuardianFeedback{
 const ids=new Set(steps.map(s=>s.id)),skillIds=new Set(def.skills.map(s=>s.id));
 const incomplete:GuardianFeedback={status:"incomplete",observed:0,correct:0,gaps:[],spelling:[]};
 if(!steps.length||ids.size!==steps.length||steps.some(s=>!skillIds.has(s.skill))||new Set(receipts.map(r=>r.step_id)).size!==receipts.length||receipts.length!==steps.length||receipts.some(r=>!ids.has(r.step_id)||!["correct","incorrect"].includes(r.result)))return incomplete;
 const byId=new Map(receipts.map(r=>[r.step_id,r]));
 const wrong=steps.filter(s=>byId.get(s.id)?.result==="incorrect"),notes=steps.filter(s=>byId.get(s.id)?.result==="correct"&&byId.get(s.id)?.feedback_note==="spelling");
 return {status:wrong.length===0?"strong":wrong.length*2>=steps.length?"broad":"focused",observed:steps.length,correct:steps.length-wrong.length,gaps:def.skills.filter(s=>wrong.some(w=>w.skill===s.id)),spelling:def.skills.filter(s=>notes.some(w=>w.skill===s.id))};
}
export function guardianMessage(result:GuardianFeedback,passed:boolean):Bilingual{
 if(result.status==="incomplete")return b("Ainda não conseguimos consultar todos os resultados. Você pode rever a prática ou tentar novamente.","We couldn't retrieve all the results yet. You can review the practice or try again.");
 if(result.status==="strong"&&passed)return b("Muito bem! Você completou estas tarefas por conta própria. Continue praticando.","Well done! You completed these tasks independently. Keep practising.");
 if(result.status==="strong")return b("Você respondeu corretamente aos itens observados. Ainda não temos confirmação de aprovação.","You answered the observed items correctly. We do not yet have confirmation that you passed.");
 if(result.status==="focused")return b(passed?"Você avançou! Vale reforçar alguns pontos específicos.":"Você acertou várias tarefas! Só precisamos reforçar os pontos abaixo.",passed?"You progressed! A few specific areas are worth revisiting.":"You got several tasks right! Let's revisit the areas below.");
 if(result.correct===0)return b("Obrigado por tentar! Vamos voltar aos pontos principais, um de cada vez.","Thank you for trying! Let's revisit the main areas, one at a time.");
 return b("Você já conseguiu responder a algumas tarefas. Vamos praticar mais alguns pontos, no seu ritmo.","You managed to answer some tasks. Let's practise a few more areas at your own pace.");
}
export function nextGuardianForm<T extends {id:string}>(forms:readonly T[],used:readonly string[]):T|null{return forms.find(f=>!used.includes(f.id))??null;}
export function gradeGuardianPreview(activity:EarlyActivity,locale:TargetLocale,answer:string):GuardianReceipt{return {step_id:activity.id,result:gradeActivity(activity,locale,answer),feedback_note:null};}
// Future integration only. Pure identity projection, not authorization or persistence.
export function guardianRescueKey(def:GuardianDefinition,scope:{adventureId:string;locale:TargetLocale;approvedPhaseId:string;serverConfirmed:boolean;rescueEnabled:boolean}):string|null{
 if(!scope.rescueEnabled||!scope.serverConfirmed||scope.approvedPhaseId!==def.id||!scope.adventureId)return null;
 return JSON.stringify([scope.adventureId,scope.locale,def.worldId,def.residentId]);
}
