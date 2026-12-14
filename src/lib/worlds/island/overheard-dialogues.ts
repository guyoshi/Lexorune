import type {TargetLocale,Bilingual} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
type Dialogue={id:string;lesson:string;title:Bilingual;turns:readonly string[];question:Bilingual;choices:readonly Bilingual[];correct:number};
const b=(pt:string,en:string)=>({pt,en});
const scenes:readonly Dialogue[]=[
 {id:"greetings",lesson:"island.greet",title:b("Encontro breve","Brief encounter"),turns:["morning","hello","greet-day","bye"],question:b("Em que período do dia essas pessoas se encontraram?","What time of day did these people meet?"),choices:[b("À noite","In the evening"),b("De manhã","In the morning"),b("À tarde","In the afternoon")],correct:1},
 {id:"cafe",lesson:"island.need.3",title:b("Pedido no café","Ordering at a café"),turns:["two-coffees","two-euros","card","okay"],question:b("O que a pessoa pediu e quanto custou?","What did the customer order and how much did it cost?"),choices:[b("Um café, dois euros","One coffee, two euros"),b("Dois cafés, cinco euros","Two coffees, five euros"),b("Dois cafés, dois euros","Two coffees, two euros")],correct:2}
];
export function overheardDialogues(variant:TargetLocale,known:ReadonlySet<string>){
 return scenes.flatMap(s=>{const chunks=s.turns.map(id=>dialogueChunk(id,variant)),authored=taughtDialogueIds(s.lesson,variant);
 if(chunks.some(c=>!known.has(c.id)||!authored.has(c.id)))return [];
 return [{...s,lines:chunks.map((c,i)=>({speaker:i%2 as 0|1,text:target(c,variant),id:c.id}))}];});
}
// Text support is mixed reception; never count it as independent listening.
export function overheardEvidence(played:boolean,supported:boolean){return !played?"unassessed":supported?"mixed":"listening";}

// Fixed lesson placement; no unrelated conversation merely because words are known.
export function overheardForLesson(lesson:string,variant:TargetLocale,known?:ReadonlySet<string>){
 return overheardDialogues(variant,known??taughtDialogueIds(lesson,variant)).filter(d=>d.lesson===lesson);
}
export function overheardWithText(lesson:string){return lesson==="island.greet";}
