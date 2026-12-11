// Final reading and independent Guardian preview: never writes account evidence.
import type {EarlyActivity,CoreChunk,TargetLocale,Bilingual} from "../../study/core.ts";
import {referencePhaseChunks} from "./reference-lessons.ts";
import {earlyPhases} from "./content.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type CheckTask={id:string;phase:string;modality:"reading"|"listening"|"speaking"|"writing";chunk:CoreChunk;prompt:Bilingual;passage?:{en:string;es:string};question?:{en:string;es:string};options?:readonly CoreChunk[];scene:string};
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
 return [
 task("greet",f?"greet-afternoon":"morning","speaking",f?"São 15h. Cumprimente o atendente.":"São 9h. Cumprimente o atendente.",f?"It is 3 pm. Greet the assistant.":"It is 9 am. Greet the assistant.","information"),
 task("courtesy",f?"island-ref-welcome":"thanks","listening","Ouça a expressão e escolha o significado.","Listen and choose the meaning.","street"),
 task("name",f?"island-ref-where-from":"your-name","speaking",f?"Pergunte de onde veio a viajante.":"Pergunte o nome do viajante.",f?"Ask where the traveller is from.":"Ask the traveller's name.","meetup"),
 task("repair",f?"meaning":"repeat","speaking",f?"Uma palavra é desconhecida. Pergunte o significado.":"Você perdeu a informação. Peça repetição.",f?"Ask what an unfamiliar word means.":"You missed the information. Ask for repetition.","station"),
 task("state",f?"island-ref-hungry":"island-ref-thirsty","listening","Ouça como a pessoa se sente.","Listen to how the person feels.","walk"),
 task("identify",f?"island-ref-key":"ticket","listening","Identifique o objeto mencionado.","Identify the object mentioned.","map"),
 task("have",f?"island-ref-no-ticket":"have-map","writing",f?"Explique que não tem passagem.":"Explique que tem um mapa.",f?"Explain that you have no ticket.":"Explain that you have a map.","station"),
 task("need",f?"island-ref-card":"island-ref-price","speaking",f?"Pergunte se pode pagar com cartão.":"Pergunte quanto custa.",f?"Ask whether you can pay by card.":"Ask how much it costs.","cafe"),
 task("location",f?"island-ref-left":"island-ref-right","listening","Ouça a direção e escolha o significado.","Listen to the direction and choose the meaning.","map"),
 task("help",f?"island-ref-doctor":"lost","speaking",f?"Diga que precisa de um médico.":"Você não sabe onde está. Diga que está perdido.",f?"Say you need a doctor.":"You do not know where you are. Say you are lost.","help"),
 ...readingReference(f+1,locale).map(x=>({...x,id:"guardian."+x.id}))
 ];
}
export type {CheckTask};
