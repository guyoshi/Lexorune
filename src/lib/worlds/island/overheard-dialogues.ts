import type {TargetLocale,Bilingual} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
type Dialogue={id:string;lesson:string;title:Bilingual;turns:readonly string[];question:Bilingual;choices:readonly Bilingual[];correct:number};
const b=(pt:string,en:string)=>({pt,en});
const scenes:readonly Dialogue[]=[
 {id:"greetings",lesson:"island.greet",title:b("Encontro breve","Brief encounter"),turns:["morning","hello","greet-day","bye"],question:b("Em que período do dia essas pessoas se encontraram?","What time of day did these people meet?"),choices:[b("À noite","In the evening"),b("De manhã","In the morning"),b("À tarde","In the afternoon")],correct:1},
 {id:"courtesy",lesson:"island.courtesy.1",title:b("Agradecimento","Giving thanks"),turns:["thanks","welcome"],question:b("Como a segunda pessoa reagiu?","How did the second person respond?"),choices:[b("Respondeu ao agradecimento","Acknowledged the thanks"),b("Pediu desculpas","Apologised"),b("Pediu ajuda","Asked for help")],correct:0},
 {id:"origins",lesson:"island.name.2",title:b("De onde você é?","Where are you from?"),turns:["where-from","from"],question:b("De onde vem a pessoa?","Where is the person from?"),choices:[b("Portugal","Portugal"),b("Brasil","Brazil"),b("Espanha","Spain")],correct:1},
 {id:"feelings",lesson:"island.state.1",title:b("Como você está?","How are you?"),turns:["how","tired","sorry","thanks"],question:b("Como a pessoa está se sentindo?","How is the person feeling?"),choices:[b("Feliz","Happy"),b("Com sede","Thirsty"),b("Cansada","Tired")],correct:2},
 {id:"cafe",lesson:"island.need.3",title:b("Pedido no café","Ordering at a café"),turns:["price","two-euros","card","okay"],question:b("Quanto custa?","How much does it cost?"),choices:[b("Um euro","One euro"),b("Cinco euros","Five euros"),b("Dois euros","Two euros")],correct:2},
 {id:"directions",lesson:"island.location.3",title:b("O caminho","The way"),turns:["where-station","straight","thanks","welcome"],question:b("Qual direção foi indicada?","Which direction was given?"),choices:[b("À esquerda","Left"),b("Em frente","Straight ahead"),b("À direita","Right")],correct:1}
];
const mexicanScenes=scenes.filter(s=>s.id==="greetings"||s.id==="cafe").map(s=>s.id==="cafe"?{...s,turns:["two-coffees","two-euros","card","okay"],question:b("O que a pessoa pediu?","What did the person order?"),choices:[b("Um café","One coffee"),b("Água","Water"),b("Dois cafés","Two coffees")],correct:2}:s);
export function overheardDialogues(variant:TargetLocale,known:ReadonlySet<string>){
 return (variant==="es-MX"?mexicanScenes:scenes).flatMap(s=>{const chunks=s.turns.map(id=>dialogueChunk(id,variant)),authored=taughtDialogueIds(s.lesson,variant);
 if(chunks.some(c=>!known.has(c.id)||!authored.has(c.id)))return [];
 return [{...s,lines:chunks.map((c,i)=>({speaker:i%2 as 0|1,text:target(c,variant),id:c.id}))}];});
}
// Text support is mixed reception; never count it as independent listening.
export function overheardEvidence(played:boolean,supported:boolean){return !played?"unassessed":supported?"mixed":"listening";}

// Fixed lesson placement; no unrelated conversation merely because words are known.
export function overheardForLesson(lesson:string,variant:TargetLocale,known?:ReadonlySet<string>){
 return overheardDialogues(variant,known??taughtDialogueIds(lesson,variant)).filter(d=>d.lesson===lesson);
}
export function requiresOverheard(lesson:string,variant?:TargetLocale){return variant!=="es-MX"&&scenes.some(s=>s.lesson===lesson);}
export function overheardWithText(lesson:string,variant?:TargetLocale){return lesson==="island.greet"||variant!=="es-MX"&&lesson==="island.courtesy.1";}
