import {earlyPhases,target} from "./early-island.ts";
import type {TargetLocale} from "./early-island";
import type {GrammarError} from "./review";
export type BlockExercise={id:string;phase_id:string;frame_id:string;required_chunks:string[];target_locale:string;prompt_pt:string;prompt_en:string;model:string};
export type BlockAttempt={id:string;exercise_id:string;mode:"model"|"recognition"|"production";result:"ungraded"|"correct"|"incorrect";grammar_error:GrammarError|null;feedback_note?:"spelling"|null;created_at:string;elapsed_ms?:number|null};
export type BlockPlan={exercise:BlockExercise;scaffold:boolean};
// Model words must come from the actual taught canonical forms, not merely a phase's theme.
const chunks=new Map(earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,c] as const)));
const variants=["en-GB","en-US","es-ES","es-MX"];
export const blockTokens=(s:string)=>s.normalize("NFC").toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)*/gu)??[];
// These are explicit, narrowly scoped structural/name substitutions, never an open vocabulary whitelist.
export function blockAdaptation(e:BlockExercise):{tokens:string[];pt:string;en:string}|null{
 if(e.id==="introduce-leo")return {tokens:["leo"],pt:"Troque Ana pelo nome fictício Leo. O bloco de apresentação não muda.",en:"Replace Ana with the fictional name Leo. The introduction chunk stays the same."};
 if(e.id==="greet-introduce")return {tokens:["eva"],pt:"Una o cumprimento ao bloco de apresentação e use o nome fictício Eva.",en:"Join the greeting to the introduction and use the fictional name Eva."};
 if(e.id==="where-map"&&e.target_locale.startsWith("es"))return {tokens:["el"],pt:"El mapa = o mapa. Ao trocar la estación por el mapa, use el, pois mapa é masculino.",en:"El mapa = the map. When replacing la estación with el mapa, use el because mapa is masculine."};
 return null;
}
export function blockVocabularySafe(e:BlockExercise,known:ReadonlySet<string>){
 if(!variants.includes(e.target_locale)||!e.required_chunks.length||!e.required_chunks.includes(e.frame_id)||e.required_chunks.some(id=>!known.has(id)||!chunks.has(id)))return false;
 const words=new Set(e.required_chunks.flatMap(id=>blockTokens(target(chunks.get(id)!,e.target_locale as TargetLocale))));
 for(const token of blockAdaptation(e)?.tokens??[])words.add(token);
 const model=blockTokens(e.model);
 return model.length>0&&model.every(t=>words.has(t));
}
// Prerequisites always come from real recorded teaching or recall. The database enforces them again.
export function planBlocks(bank:readonly BlockExercise[],known:readonly string[],open:ReadonlySet<string>,attempts:readonly BlockAttempt[],phase?:string,cap=3):BlockPlan[]{
 const seen=new Set(known),eligible=bank.filter(x=>open.has(x.phase_id)&&(!phase||x.phase_id===phase)&&blockVocabularySafe(x,seen));
 const recent=[...attempts].filter(x=>x.mode==="production"&&x.result!=="ungraded").sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||b.id.localeCompare(a.id));
 function profile(x:BlockExercise){const own=recent.filter(a=>a.exercise_id===x.id);const last=own[0];return {last,weak:last?.result==="incorrect",priority:last?.result==="incorrect"?0:!last?1:2};}
 return eligible.sort((a,b)=>profile(a).priority-profile(b).priority||(Date.parse(profile(a).last?.created_at??"")||0)-(Date.parse(profile(b).last?.created_at??"")||0)||a.id.localeCompare(b.id)).slice(0,Math.max(1,Math.min(5,cap))).map(exercise=>({exercise,scaffold:profile(exercise).weak}));
}
// Recognition uses exact lexical rearrangement, not another plausible equivalent sentence.
export function blockOptions(model:string):string[]{if(/[.!?][\s]+\p{L}|[.!?][\s]+[¡¿]/u.test(model))return [model];const tokens=model.split(" ");if(tokens.length<3)return [model];const bad=[...tokens];[bad[0],bad[1]]=[bad[1],bad[0]];const second=[...tokens];[second[1],second[2]]=[second[2],second[1]];return [...new Set([model,bad.join(" "),second.join(" ")])];}
