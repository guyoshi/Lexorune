import type {GrammarError} from "./review";
export type BlockExercise={id:string;phase_id:string;frame_id:string;required_chunks:string[];target_locale:string;prompt_pt:string;prompt_en:string;model:string};
export type BlockAttempt={id:string;exercise_id:string;mode:"model"|"recognition"|"production";result:"ungraded"|"correct"|"incorrect";grammar_error:GrammarError|null;created_at:string;elapsed_ms?:number|null};
export type BlockPlan={exercise:BlockExercise;scaffold:boolean};
// Prerequisites always come from real recorded teaching or recall. The database enforces them again.
export function planBlocks(bank:readonly BlockExercise[],known:readonly string[],open:ReadonlySet<string>,attempts:readonly BlockAttempt[],phase?:string,cap=3):BlockPlan[]{
 const seen=new Set(known),eligible=bank.filter(x=>open.has(x.phase_id)&&(!phase||x.phase_id===phase)&&x.required_chunks.every(k=>seen.has(k)));
 const recent=[...attempts].filter(x=>x.mode==="production"&&x.result!=="ungraded").sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||b.id.localeCompare(a.id));
 function profile(x:BlockExercise){const own=recent.filter(a=>a.exercise_id===x.id);const last=own[0];return {last,weak:last?.result==="incorrect",priority:last?.result==="incorrect"?0:!last?1:2};}
 return eligible.sort((a,b)=>profile(a).priority-profile(b).priority||(Date.parse(profile(a).last?.created_at??"")||0)-(Date.parse(profile(b).last?.created_at??"")||0)||a.id.localeCompare(b.id)).slice(0,Math.max(1,Math.min(5,cap))).map(exercise=>({exercise,scaffold:profile(exercise).weak}));
}
// Recognition uses exact lexical rearrangement, not another plausible equivalent sentence.
export function blockOptions(model:string):string[]{const tokens=model.split(" ");if(tokens.length<3)return [model];const bad=[...tokens];[bad[0],bad[1]]=[bad[1],bad[0]];const second=[...tokens];[second[1],second[2]]=[second[2],second[1]];return [...new Set([model,bad.join(" "),second.join(" ")])];}
