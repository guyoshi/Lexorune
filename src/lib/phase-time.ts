import {earlyPhases,studyActivities} from "./early-island";
import type {ActivityKind} from "./early-island";
// Segundos típicos por tipo de atividade (estimativa inicial; ajustar com dados reais de sessões).
export const kindSeconds:Record<ActivityKind,number>={discover:12,repeat:10,listen:10,choose:8,recall:20};
/** Tempo estimado da fase pelo conteúdo: prática + desafio. */
export function phaseSeconds(phaseId:string){
 const phase=earlyPhases.find(p=>p.id===phaseId);if(!phase)return 0;
 return (["practice","transfer"] as const).reduce((sum,mode)=>sum+studyActivities(phase,mode).reduce((s,a)=>s+kindSeconds[a.kind],0),0);
}
export const phaseMinutes=(phaseId:string)=>Math.max(1,Math.round(phaseSeconds(phaseId)/60));
/** Tempo ativo a partir dos horários das respostas: cada intervalo conta no máximo `cap` segundos (pausas não contam). */
export function activeSeconds(times:readonly string[],cap=90,first=15){
 const t=times.map(x=>Date.parse(x)).filter(Number.isFinite).sort((a,b)=>a-b);
 if(!t.length)return 0;
 let total=first;for(let i=1;i<t.length;i++)total+=Math.min(cap,(t[i]-t[i-1])/1000);
 return Math.round(total);
}
