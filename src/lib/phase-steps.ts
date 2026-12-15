// Navigation checkpoint only. Never creates assessment evidence or server approval.
export type PhaseSteps={oral:boolean;create:boolean;creationIndex?:number;completedAt?:string};
export const emptyPhaseSteps:PhaseSteps={oral:false,create:false};
export function phaseStepKey(adventureId:string,variant:string,phase:string,run:string){return ["lexorune","phase-steps-v1",adventureId,variant,phase,run].join(":");}
export function readPhaseSteps(key:string):PhaseSteps{try{const p=JSON.parse(localStorage.getItem(key)??"null");return {oral:p?.oral===true,create:p?.create===true,...(typeof p?.completedAt==="string"&&Number.isFinite(Date.parse(p.completedAt))?{completedAt:p.completedAt}:{}),...(Number.isSafeInteger(p?.creationIndex)&&p.creationIndex>=0&&p.creationIndex<=100?{creationIndex:p.creationIndex}:{})};}catch{return {...emptyPhaseSteps};}}
export function savePhaseSteps(key:string,steps:PhaseSteps){try{localStorage.setItem(key,JSON.stringify(steps));}catch{/* navigation remains in memory */}}
export type GuidedStep="lesson"|"oral"|"create"|"challenge"|"retention"|"map";
export function nextGuidedStep({practiced,approved,due,oral,create,done}:{practiced:boolean;approved:boolean;due:boolean;oral:boolean;create:boolean;done:PhaseSteps}):GuidedStep{
 if(approved)return due?"retention":"map";
 if(!practiced)return "lesson";
 if(oral&&!done.oral)return "oral";
 if(create&&!done.create)return "create";
 return "challenge";
}
