// Authored first-world micro-dialogue. Display only; never a grade or gate.
import {islandReferenceLessons} from "./worlds/island/reference-lessons.ts";
import {regionalUnit} from "./worlds/island/reference-units.ts";
import type {TargetLocale} from "./study/core.ts";
import {villageStudyPhases} from "./village-study.ts";
import {forestStudyPhases} from "./forest-study.ts";
import type {LessonEvent} from "./review";
import type {LexoLine} from "./lexo-lines";
type Pair=readonly [string,string];
type Entry={id:string;en:string;es:string;meaning:Pair;support:Pair;phase?:string;englishOnly?:boolean;world?:"village"|"forest"};
// A phase package is authored with exact knowledge IDs; these are contextual practice lines, not time-dependent greetings.
export const greetingImmersionEntries:readonly Entry[]=[
 {id:"hello",phase:"island.greet",en:"Hello!",es:"¡Hola!",meaning:["Olá!","Hello!"],support:["O mapa está esperando por nós.","The map is waiting for us."]},
 {id:"morning",phase:"island.greet",en:"Good morning!",es:"¡Buenos días!",meaning:["Bom dia!","Good morning!"],support:["Ensaio de uma chegada pela manhã.","A morning arrival rehearsal."]},
 {id:"greet-afternoon",phase:"island.greet",en:"Good afternoon!",es:"¡Buenas tardes!",meaning:["Boa tarde!","Good afternoon!"],support:["Imagine que chegamos às 15h.","Imagine arriving at 3 pm."]},
 {id:"greet-evening",phase:"island.greet",englishOnly:true,en:"Good evening!",es:"¡Buenas noches!",meaning:["Boa noite (chegada)!","Evening greeting!"],support:["Chegamos depois de anoitecer.","We have arrived after dark."]},
 {id:"greet-night",phase:"island.greet",en:"Good night!",es:"¡Buenas noches!",meaning:["Boa noite!","Good night!"],support:["Imagine que é hora de dormir.","Imagine it is bedtime."]},
 {id:"bye",phase:"island.greet",en:"Goodbye!",es:"¡Adiós!",meaning:["Tchau!","Goodbye!"],support:["Só um ensaio. A aventura continua!","Just a rehearsal. The adventure continues!"]},
 {id:"greet-day",phase:"island.greet",en:"Have a good day!",es:"¡Que tengas un buen día!",meaning:["Tenha um bom dia!","Have a good day!"],support:["Treino de despedida durante o dia.","A daytime farewell rehearsal."]}
];
const baseImmersionEntries:readonly Entry[]=[
 ...greetingImmersionEntries,
 {id:"thanks",en:"Thank you.",es:"Gracias.",meaning:["Obrigado!","Thank you."],support:["Por voltar para mais uma aventura.","For coming back for another adventure."]},
 {id:"help-thanks",en:"Thank you very much.",es:"Muchas gracias.",meaning:["Muito obrigado!","Thank you very much."],support:["Explorar fica mais divertido com companhia.","Exploring is more fun with company."]},
 {id:"fine",en:"I'm fine.",es:"Estoy bien.",meaning:["Estou bem.","I'm fine."],support:["Minha cauda só ficou presa na mochila de novo!","My tail just got caught in the bag again!"]},
 {id:"please",en:"Please.",es:"Por favor.",meaning:["Por favor.","Please."],support:["Não me deixe guardar biscoitos junto do mapa.","Don't let me keep biscuits next to the map."]}
];
// Only previously recognised expressions are eligible; no new unlocks.
const referenceEntries=new Map(islandReferenceLessons.flatMap(lesson=>lesson.units.map(unit=>[unit.chunk.id,{lesson,unit}] as const)));
const islandEntries:readonly Entry[]=[...baseImmersionEntries,...[...referenceEntries.values()].filter(({unit})=>!baseImmersionEntries.some(e=>e.id===unit.chunk.id)).map(({lesson,unit}):Entry=>({id:unit.chunk.id,phase:lesson.phase,en:unit.chunk.en,es:unit.chunk.es,meaning:[unit.chunk.meaning.pt,unit.chunk.meaning.en],support:[unit.chunk.context.pt,unit.chunk.context.en]}))];
// Mundos 2 e 3: uma fala por chunk ensinado (contexto do próprio chunk), mostrada só com evidência exata de reconhecimento.
// Texto da variante vem do banco de estudo do mundo (en-US, es-ES etc.); es-MX da Floresta segue congelado (I-084).
const worldStudy:Record<"village"|"forest",(t:TargetLocale)=>ReturnType<typeof villageStudyPhases>>={village:t=>villageStudyPhases(t),forest:t=>forestStudyPhases(t)};
const worldEntries:Entry[]=(["village","forest"] as const).flatMap(world=>worldStudy[world]("en-GB").flatMap(p=>p.chunks.map((c):Entry=>({id:c.id,phase:p.id,world,en:c.en,es:c.es,meaning:[c.meaning.pt,c.meaning.en],support:[c.context.pt,c.context.en]}))));
const baseIds=new Set(islandEntries.map(x=>x.id));
export const immersionEntries:readonly Entry[]=[...islandEntries,...worldEntries.filter(e=>!baseIds.has(e.id))];
function worldPhrase(x:Entry,target:TargetLocale){
 if(!x.world)return null;
 try{const c=worldStudy[x.world](target).flatMap(p=>p.chunks).find(c=>c.id===x.id);return c?(target.startsWith("es-")?c.es:c.en):null;}catch{return null;}
}
// Exact chunks; not inferred from a completed phase, XP, exposure or other modalities.
export function lexoRecognitionIds(events:readonly LessonEvent[],now:Date):string[]{
 const latest=new Map<string,LessonEvent>(),at=now.getTime();
 for(const e of events){const t=Date.parse(e.created_at);if(e.modality!=="recognition"||!Number.isFinite(t)||t>at)continue;const prev=latest.get(e.item_id);if(!prev||t>Date.parse(prev.created_at)||t===Date.parse(prev.created_at)&&(e.result!=="correct"||!!e.error_kind))latest.set(e.item_id,e);}
 return immersionEntries.filter(x=>{const e=latest.get(x.id);return !!e&&e.result==="correct"&&!e.error_kind&&at-Date.parse(e.created_at)<=30*86400000;}).map(x=>x.id);
}
export function islandImmersionLines(target:string|undefined,locale:string,eligible:readonly string[]):LexoLine[]{
 if(!target||!["en-GB","en-US","es-ES","es-MX"].includes(target)||target.startsWith("en-")&&locale==="en-GB")return [];
 const i=locale==="en-GB"?1:0;
 return immersionEntries.filter(x=>eligible.includes(x.id)&&(!x.englishOnly||target.startsWith("en-"))).map(x=>{const ref=referenceEntries.get(x.id),regional=ref?regionalUnit(ref.unit,target as TargetLocale):null;const phrase=worldPhrase(x,target as TargetLocale)??(target.startsWith("es-")?regional?.es??x.es:regional?.en??x.en),support=x.support[i],translation=x.meaning[i];return {id:"practice:"+x.id+":immersion-v1",category:"practice",binding:x.id,text:phrase+" "+support,phrase,immersion:{support,translation}};});
}
