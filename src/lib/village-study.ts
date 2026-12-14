// World 2 authored core. All examples and assessment cues are original.
// Each row has an independent PT/EN support prompt, plus separate transfer and retention settings.
import type {CoreChunk,EarlyPhase,EarlyActivity,TargetLocale,SupportLocale,StudyMode} from "./study/core.ts";
import {villageCoreExpressions} from "./natural-expressions.ts";
import {banks,overrides,alternatives,extraAlphabet} from "./worlds/village/content.ts";
const b=(pt:string,en:string)=>({pt,en});
export function villageStudyPhases(variant:TargetLocale,edition:"current"|"staged-0.1.0"="current"):EarlyPhase[]{
 const es=variant.startsWith("es");
 return banks.filter(p=>es?p.id!=="village.questions":!["village.agreement","village.presentforms"].includes(p.id)).map(p=>{
 const rows=p.id==="village.alphabet"?[...extraAlphabet(variant),...p.rows]:p.rows;
 const chunks=rows.map(r=>{
 const [id,en,sp,pt,meaningEn,taskPt,taskEn]=r,model=overrides[variant]?.[id]??(es?sp:en);
 const aliases=[model,...(alternatives[id]?.[es?"es":"en"]??[])];
 return {id,en:es?en:model,es:es?model:sp,note:meaningEn,meaning:b(pt,meaningEn),context:b(taskPt,taskEn),aliasesEn:es?[en]:aliases,aliasesEs:es?aliases:[sp]} satisfies CoreChunk;
 });
 for(const x of edition==="current"?villageCoreExpressions(p.id,variant):[])chunks.push({id:x.id,en:es?"":x.phrase,es:es?x.phrase:"",note:x.meaning[1],meaning:b(...x.meaning),context:b(...x.context),aliasesEn:es?[]:[x.phrase,...x.aliases],aliasesEs:es?[x.phrase,...x.aliases]:[]} satisfies CoreChunk);
 return {id:p.id,title:b(...p.title),objective:b(...p.objective),chunks};
 });
}
export function villageAssessmentPrompt(phaseId:string,chunkId:string,variant:TargetLocale,mode:StudyMode,ui:SupportLocale){
 const expression=villageCoreExpressions(phaseId,variant).find(x=>x.id===chunkId);if(expression)return expression[mode==="practice"?"context":mode==="transfer"?"transfer":"review"][ui==="en-GB"?1:0];
 const bank=banks.find(p=>p.id===phaseId),r=(phaseId==="village.alphabet"?[...extraAlphabet(variant),...(bank?.rows??[])]:bank?.rows)?.find(x=>x[0]===chunkId);
 if(!r)throw Error("missing village assessment cue");
 return r[(mode==="practice"?5:mode==="transfer"?7:9)+(ui==="en-GB"?1:0)];
}
export function villageActivities(phase:EarlyPhase,mode:StudyMode):EarlyActivity[]{
 const make=(kind:EarlyActivity["kind"],chunk:CoreChunk,i:number):EarlyActivity=>{
 const begin=Math.floor(i/4)*4,batch=phase.chunks.slice(Math.max(0,begin-(phase.chunks.length-begin===1?1:0)),begin+4);const choices=kind==="listen"||kind==="choose"?[chunk,...batch.filter(c=>c.id!==chunk.id)]:[];
 const unique=[...new Map(choices.map(c=>[c.id,c])).values()];const pivot=unique.length?i%unique.length:0;
 return {id:phase.id+"."+(mode==="practice"?kind:mode)+"."+chunk.id,kind,chunk,options:[...unique.slice(pivot),...unique.slice(0,pivot)]};
 };
 if(mode==="practice"){const out:EarlyActivity[]=[];for(let start=0;start<phase.chunks.length;start+=4){const batch=phase.chunks.slice(start,start+4);for(const [i,c] of batch.entries())out.push(make("discover",c,start+i),make("repeat",c,start+i));for(const [i,c] of batch.entries())out.push(make("listen",c,start+i));for(const [i,c] of batch.entries())if(!c.id.startsWith("v-letter-"))out.push(make("choose",c,start+i),make("recall",c,start+i));}return out;}
 // Assess the taught functions without showing the model. Alphabet/number sets retain a
 // representative selection in the checkpoint; all items remain in practice and review.
 const list=phase.id==="village.alphabet"?phase.chunks.filter(c=>!c.id.startsWith("v-letter-")&&!c.id.startsWith("v-number-")||["v-number-0","v-number-5","v-number-12","v-number-20"].includes(c.id)):phase.chunks;
 const ordered=mode==="transfer"?[...list].reverse():[...list.slice(1),list[0]];
 return ordered.map((c,i)=>make("recall",c,i));
}
