// Navigation checkpoint only. Never creates assessment evidence or server approval.
export type PhaseSteps={oral:boolean;create:boolean;overheard?:boolean;creationIndex?:number;completedAt?:string};
export const emptyPhaseSteps:PhaseSteps={oral:false,create:false};
export function phaseStepKey(adventureId:string,variant:string,phase:string,run:string){return ["lexorune","phase-steps-v1",adventureId,variant,phase,run].join(":");}
export function readPhaseSteps(key:string):PhaseSteps{try{const p=JSON.parse(localStorage.getItem(key)??"null");return {oral:p?.oral===true,create:p?.create===true,...(p?.overheard===true?{overheard:true}:{}),...(typeof p?.completedAt==="string"&&Number.isFinite(Date.parse(p.completedAt))?{completedAt:p.completedAt}:{}),...(Number.isSafeInteger(p?.creationIndex)&&p.creationIndex>=0&&p.creationIndex<=100?{creationIndex:p.creationIndex}:{})};}catch{return {...emptyPhaseSteps};}}
export function savePhaseSteps(key:string,steps:PhaseSteps){try{localStorage.setItem(key,JSON.stringify(steps));}catch{/* navigation remains in memory */}}
export const lessonSteps=["lesson","oral","create"] as const;
export type LessonStep=typeof lessonSteps[number];
export type GuidedStep=LessonStep|"challenge"|"retention"|"map";
export function lessonStepState(steps:readonly GuidedStep[],current:GuidedStep|null,finished:readonly GuidedStep[]){
 if(current!==null&&!lessonSteps.includes(current as LessonStep))return [];
 return lessonSteps.filter(step=>steps.includes(step)).map(step=>({step,state:current===step?"current":finished.includes(step)?"done":"pending"} as const));
}
export function nextGuidedStep({practiced,approved,due,oral,create,done}:{practiced:boolean;approved:boolean;due:boolean;oral:boolean;create:boolean;done:PhaseSteps}):GuidedStep{
 if(approved)return due?"retention":"map";
 if(!practiced)return "lesson";
 if(oral&&!done.oral)return "oral";
 if(create&&!done.create)return "create";
 return "challenge";
}

 // Local navigation completion must be backed by a real completed practice run.
 // No local flag is used to grant official approval or retention.
 export function guidedCompletionAt(adventure:string,variant:string,lesson:string,practice:{runId:string;completedAt:string},now=Date.now()){
 const done=readPhaseSteps(phaseStepKey(adventure,variant,"island.revised."+lesson,practice.runId));
 if(!done.oral||!done.create)return null;
 const serverTime=Date.parse(practice.completedAt),localTime=Date.parse(done.completedAt??practice.completedAt);
 if(!Number.isFinite(serverTime)||!Number.isFinite(localTime)||serverTime>now||localTime>now)return null;
 return new Date(Math.max(serverTime,localTime)).toISOString();
 }
