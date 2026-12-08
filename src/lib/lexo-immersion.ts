// Authored first-world micro-dialogue. Display only; never a grade or gate.
import type {LessonEvent} from "./review";
import type {LexoLine} from "./lexo-lines";
type Pair=readonly [string,string];
type Entry={id:string;en:string;es:string;meaning:Pair;support:Pair};
export const immersionEntries:readonly Entry[]=[
 {id:"hello",en:"Hello!",es:"¡Hola!",meaning:["Olá!","Hello!"],support:["O mapa está esperando por nós.","The map is waiting for us."]},
 {id:"thanks",en:"Thank you.",es:"Gracias.",meaning:["Obrigado!","Thank you."],support:["Por voltar para mais uma aventura.","For coming back for another adventure."]},
 {id:"help-thanks",en:"Thank you very much.",es:"Muchas gracias.",meaning:["Muito obrigado!","Thank you very much."],support:["Explorar fica mais divertido com companhia.","Exploring is more fun with company."]},
 {id:"fine",en:"I'm fine.",es:"Estoy bien.",meaning:["Estou bem.","I'm fine."],support:["Minha cauda só ficou presa na mochila de novo!","My tail just got caught in the bag again!"]},
 {id:"please",en:"Please.",es:"Por favor.",meaning:["Por favor.","Please."],support:["Não me deixe guardar biscoitos junto do mapa.","Don't let me keep biscuits next to the map."]}
];
// Exact chunks; not inferred from a completed phase, XP, exposure or other modalities.
export function lexoRecognitionIds(events:readonly LessonEvent[],now:Date):string[]{
 const latest=new Map<string,LessonEvent>(),at=now.getTime();
 for(const e of events){const t=Date.parse(e.created_at);if(e.modality!=="recognition"||!Number.isFinite(t)||t>at)continue;const prev=latest.get(e.item_id);if(!prev||t>Date.parse(prev.created_at)||t===Date.parse(prev.created_at)&&(e.result!=="correct"||!!e.error_kind))latest.set(e.item_id,e);}
 return immersionEntries.filter(x=>{const e=latest.get(x.id);return !!e&&e.result==="correct"&&!e.error_kind&&at-Date.parse(e.created_at)<=30*86400000;}).map(x=>x.id);
}
export function islandImmersionLines(target:string|undefined,locale:string,eligible:readonly string[]):LexoLine[]{
 if(!target||!["en-GB","en-US","es-ES","es-MX"].includes(target)||target.startsWith("en-")&&locale==="en-GB")return [];
 const i=locale==="en-GB"?1:0;
 return immersionEntries.filter(x=>eligible.includes(x.id)).map(x=>{const phrase=target.startsWith("es-")?x.es:x.en,support=x.support[i],translation=x.meaning[i];return {id:"practice:"+x.id+":immersion-v1",category:"practice",binding:x.id,text:phrase+" "+support,phrase,immersion:{support,translation}};});
}
