import type {TargetLocale,Bilingual,EarlyActivity} from "./study/core.ts";
import {contextualTaskData} from "./worlds/island/contextual-listening.ts";
import {dialogueChunk} from "./worlds/island/reference-dialogues.ts";
import {target} from "./early-island.ts";
export type MicroTaskId="contextual-listen-identify"|"listen-identify"|"functional-contrast"|"chunk-transformation"|"read-act"|"listen-act"|"cumulative-recall";
export type Direction="straight"|"left"|"right";
export type MicroTask={kind:"listen"|"choose"|"recall"|"route";prompt:Bilingual;activity?:EarlyActivity;model?:string;audio?:readonly string[];route?:readonly Direction[];readRoute?:boolean;contextual?:boolean;help:Bilingual};
const b=(pt:string,en:string):Bilingual=>({pt,en});
export function microTask(id:MicroTaskId,variant:TargetLocale,lessonId="island.location.1"):MicroTask{
 const chunk=(id:string)=>dialogueChunk(id,variant),phrase=(id:string)=>target(chunk(id),variant);
 const activity=(kind:EarlyActivity["kind"],correct:string,options:string[]=[]):EarlyActivity=>({id:"exercise."+id,kind,chunk:chunk(correct),options:options.map(chunk)});
 switch(id){
 case "contextual-listen-identify":{const d=contextualTaskData(lessonId,variant);if(!d)throw Error("contextual listening requires taught material");return {kind:"listen",contextual:true,prompt:b("Qual destas expressões você ouviu?","Which of these phrases did you hear?"),activity:{id:"exercise."+id+"."+lessonId,kind:"listen",chunk:d.correct,options:d.options},audio:[d.sentence],help:b("Ouça a frase inteira e identifique a expressão. Você pode repetir.","Listen to the whole sentence and identify the phrase. You can replay it.")};}
 case "listen-identify":return {kind:"listen",prompt:b("Ouça e escolha o significado.","Listen and choose the meaning."),activity:activity("listen","morning",["bye","morning","hello"]),audio:[phrase("morning")],help:b("Você pode ouvir novamente.","You can listen again.")};
 case "functional-contrast":return {kind:"choose",prompt:b("São 9h. Você chega à recepção. O que diz?","It's 9 am. You arrive at reception. What do you say?"),activity:activity("choose","morning",["greet-day","bye","morning"]),help:b("Pense se está chegando ou saindo.","Think about whether you are arriving or leaving.")};
 case "chunk-transformation":return {kind:"recall",prompt:b("Agora você precisa de um mapa, não de água. Transforme a expressão.","Now you need a map, not water. Transform the phrase."),model:phrase("need-water"),activity:{...activity("recall","need-water"),chunk:{...chunk("need-water"),id:"exercise.need-map",en:"I need a map.",es:"Necesito un mapa.",aliasesEn:["I need a map"],aliasesEs:["Necesito un mapa","Yo necesito un mapa"],meaning:b("Preciso de um mapa","I need a map")}},help:b("Mantenha a ideia de precisar; mude aquilo de que precisa.","Keep the idea of needing; change what you need.")};
 case "cumulative-recall":return {kind:"recall",prompt:b("Você entra na padaria e chama a atenção da atendente antes de pedir algo.","You enter a bakery and get the assistant's attention before ordering."),activity:activity("recall","excuse"),help:b("Recupere a expressão de cortesia que já aprendeu.","Recall the polite phrase you learnt earlier.")};
 case "read-act":return {kind:"route",prompt:b("Siga as instruções escritas.","Follow the written instructions."),route:["straight","right"],audio:[phrase("straight"),phrase("right")],readRoute:true,help:b("As setas representam as direções. Faça uma ação por vez.","The arrows represent directions. Take one action at a time.")};
 case "listen-act":return {kind:"route",prompt:b("Ouça as instruções e siga o caminho.","Listen to the instructions and follow the route."),route:["straight","left"],audio:[phrase("straight"),phrase("left")],help:b("Você pode ouvir novamente antes de continuar.","You can listen again before continuing.")};
 }
}
