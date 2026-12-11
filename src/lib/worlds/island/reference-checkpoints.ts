// Final reading and independent Guardian preview: never writes account evidence.
import type {CoreChunk,TargetLocale,Bilingual} from "../../study/core.ts";
import {referencePhaseChunks} from "./reference-lessons.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type CheckTask={id:string;phase:string;modality:"reading"|"listening"|"speaking"|"writing";chunk:CoreChunk;prompt:Bilingual;passage?:{en:string;es:string};question?:{en:string;es:string};interaction?:{audio:{en:string;es:string};cue:Bilingual};options?:readonly CoreChunk[];scene:string};
const forms=[
 {name:"Lia",en:"Hello. My name is Lia. I have a map. I need water.",es:"Hola. Me llamo Lia. Tengo un mapa. Necesito agua.",item:["a map","un mapa"],need:["water","agua"]},
 {name:"Eva",en:"Good morning! My name is Eva. I have a ticket. I need water.",es:"¡Buenos días! Me llamo Eva. Tengo un billete. Necesito agua.",item:["a ticket","un billete"],need:["water","agua"]},
 {name:"Ana",en:"Good afternoon! My name is Ana. I have water. I need a map.",es:"¡Buenas tardes! Me llamo Ana. Tengo agua. Necesito un mapa.",item:["water","agua"],need:["a map","un mapa"]}
] as const;
const answer=(id:string,en:string,es:string,pt:string,aliasesEn:readonly string[]=[],aliasesEs:readonly string[]=[]):CoreChunk=>({id,en,es,meaning:b(pt,en),context:b(pt,en),aliasesEn:[en,...aliasesEn],aliasesEs:[es,...aliasesEs]});
export function readingReference(form:number,locale:TargetLocale):CheckTask[]{
 const f=forms[form%forms.length],item=locale==="es-MX"&&f.item[1]==="un billete"?"un boleto":f.item[1];
 const text={en:f.en,es:locale==="es-MX"?f.es.replace("un billete","un boleto"):f.es};
 return [
 {id:"read."+form+".name",phase:"island.book",modality:"reading",chunk:answer("read-name",f.name,f.name,f.name),prompt:b("Qual é o nome dela?","What's her name?"),passage:text,question:{en:"What's her name?",es:"¿Cómo se llama ella?"},scene:"note"},
 {id:"read."+form+".have",phase:"island.book",modality:"reading",chunk:answer("read-have",f.item[0],item,"Objeto",[f.item[0].replace(/^a /,"")],[item.replace(/^un /,""),"billete","boleto"].filter(a=>item.includes(a)||item==="un boleto"&&a==="billete")),prompt:b("O que ela tem?","What does she have?"),passage:text,question:{en:"What does she have?",es:"¿Qué tiene ella?"},scene:"note"},
 {id:"read."+form+".need",phase:"island.book",modality:"reading",chunk:answer("read-need",f.need[0],f.need[1],"Necessidade",[f.need[0].replace(/^a /,"")],[f.need[1].replace(/^un /,"")]),prompt:b("Do que ela precisa?","What does she need?"),passage:text,question:{en:"What does she need?",es:"¿Qué necesita ella?"},scene:"note"}
 ];
}
const chosen=(locale:TargetLocale,phase:string,id:string)=>{const c=referencePhaseChunks(phase,locale).find(x=>x.id===id);if(!c)throw Error("missing taught checkpoint unit "+phase+":"+id);return c;};
export function guardianReference(form:number,locale:TargetLocale):CheckTask[]{
 const f=form%2,task=(phase:string,id:string,modality:CheckTask["modality"],pt:string,en:string,scene:string):CheckTask=>{const p="island."+phase,chunk=chosen(locale,p,id);const options=modality==="listening"?referencePhaseChunks(p,locale).filter(c=>c.id!==id&&c.meaning.pt!==chunk.meaning.pt).slice(0,2):undefined;return {id:"guardian."+f+"."+phase,phase:p,chunk,modality,prompt:b(pt,en),scene,options:options?[...options.slice(0,f),chunk,...options.slice(f)]:undefined};};
 const exchange=(phase:string,id:string,promptId:string,promptPhase:string,pt:string,en:string,scene:string,extraEn:readonly string[]=[],extraEs:readonly string[]=[]):CheckTask=>{
  const t=task(phase,id,"speaking",pt,en,scene),q=chosen(locale,"island."+promptPhase,promptId);
  return {...t,chunk:{...t.chunk,aliasesEn:[...t.chunk.aliasesEn,...extraEn],aliasesEs:[...t.chunk.aliasesEs,...extraEs]},interaction:{audio:{en:q.en,es:q.es},cue:b(pt,en)}};
 };
 return [
 exchange("greet",f?"greet-afternoon":"morning","hello","greet",f?"15h · Responda à saudação.":"9h · Responda à saudação.",f?"3 pm · Reply to the greeting.":"9 am · Reply to the greeting.","information",["Hello","Hi"],["Hola"]),
 task("courtesy",f?"island-ref-welcome":"thanks","listening","Ouça a expressão e escolha o significado.","Listen and choose the meaning.","street"),
 exchange("name",f?"island-ref-yes-ana":"my-name",f?"island-ref-are-ana":"your-name","name","Você é Ana.","You are Ana.","meetup"),
 exchange("repair",f?"meaning":"repeat",f?"island-ref-price":"where-station",f?"need":"location",f?"Imagine que não entendeu uma expressão.":"Imagine que não ouviu bem.",f?"Imagine you did not understand a phrase.":"Imagine you did not hear clearly.","station",["I don’t understand","Can you repeat that please","More slowly please"],["No entiendo","Puedes repetirlo por favor","Más despacio por favor"]),
 task("state",f?"island-ref-hungry":"island-ref-thirsty","listening","Ouça como a pessoa se sente.","Listen to how the person feels.","walk"),
 task("identify",f?"island-ref-key":"ticket","listening","Identifique o objeto mencionado.","Identify the object mentioned.","map"),
 task("have",f?"island-ref-no-ticket":"have-map","writing",f?"Explique que não tem passagem.":"Explique que tem um mapa.",f?"Explain that you have no ticket.":"Explain that you have a map.","station"),
 exchange("need",f?"want-map":"like-water","need-help-question","need",f?"Você quer um mapa.":"Você quer água.",f?"You want a map.":"You want water.",f?"map":"cafe",f?["I need a map","A map please"]:["I need water","Water please"],f?["Necesito un mapa","Un mapa por favor"]:["Necesito agua","Agua por favor"]),
 task("location",f?"island-ref-left":"island-ref-right","listening","Ouça a direção e escolha o significado.","Listen to the direction and choose the meaning.","map"),
 exchange("help",f?"island-ref-doctor":"lost","need-help-question","need",f?"Você precisa de um médico.":"Você está perdido.",f?"You need a doctor.":"You are lost.","help"),
 ...readingReference(f+1,locale).map(x=>({...x,id:"guardian."+x.id}))
 ];
}
export type {CheckTask};
