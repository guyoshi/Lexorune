// I-099: reusable editorial candidates. Content and UI are separate from receipts.
// No generated answer, remote grading, personal data or automatic template approval.
import {normaliseStudyAnswer} from "./study/core.ts";
import type {Bilingual,CoreChunk,TargetLocale} from "./study/core.ts";
import {target} from "./early-island.ts";
import {greetingSegments} from "./worlds/island/greet-next.ts";
import {islandReferenceLessons,referenceChunks,referenceScene} from "./worlds/island/reference-lessons.ts";
import {villageStudyPhases} from "./village-study.ts";

const b=(pt:string,en:string):Bilingual=>({pt,en});
export const expandedModels=[
 {id:"smart-dictation",title:b("Ditado inteligente","Smart dictation")},
 {id:"global-comprehension",title:b("Compreensão global","Overall comprehension")},
 {id:"extract-information",title:b("Extrair informações","Extract information")},
 {id:"scene-description",title:b("Descrever uma cena","Describe a scene")},
 {id:"functional-writing",title:b("Escrita funcional","Functional writing")},
 {id:"phonetic-contrast",title:b("Discriminação fonética","Sound discrimination")},
 {id:"shadowing",title:b("Shadowing","Shadowing")},
 {id:"oral-transformation",title:b("Transformação oral","Oral transformation")},
 {id:"error-repair",title:b("Corrigir erros","Repair errors")},
 {id:"natural-combination",title:b("Combinações naturais","Natural combinations")},
 {id:"oral-retelling",title:b("Reconto oral","Oral retelling")}
] as const;
export const expandedModelRevision=2;
export type ExpandedModelId=typeof expandedModels[number]["id"];
export type ExpandedTask={
 id:string;model:ExpandedModelId;prompt:Bilingual;required:readonly string[];
 mode:"text"|"choice"|"oral"|"blocked";
 stimulus?:string;
 expected:readonly string[];examples:readonly string[];
 open?:boolean;audio?:readonly string[];passage?:string;cue?:string;scene?:string;
 options?:readonly string[];steps?:readonly ExpandedTask[];
};
export type ExpandedLesson={id:string;title:Bilingual;world:1|2;chunks:readonly CoreChunk[]};
export function expandedLessons(variant:TargetLocale):ExpandedLesson[]{
 if(variant==="es-MX")return [];
 return [
 {id:"island.greet",title:b("Cumprimentos","Greetings"),world:1,chunks:greetingSegments(variant).flat().map(x=>x.chunk)},
 ...islandReferenceLessons.map(l=>({id:l.id,title:l.title,world:1 as const,chunks:referenceChunks(l.id,variant)})),
 ...villageStudyPhases(variant).map(l=>({id:l.id,title:l.title,world:2 as const,chunks:l.chunks}))
 ];
}
export type ExpandedVerdict="correct"|"incorrect"|"compare"|"unassessed";
export function compareExpandedAnswer(task:Pick<ExpandedTask,"mode"|"expected"|"open">,answer:string):ExpandedVerdict{
 const n=normaliseStudyAnswer(answer);
 if(!n||task.mode==="blocked")return "unassessed";
 if(task.expected.some(x=>normaliseStudyAnswer(x)===n))return "correct";
 // A finite answer list is not a semantic oracle.
 return task.open?"compare":"incorrect";
}
export const activeExpandedLocales=["en-GB","en-US","es-ES"] as const;
type Recipe={model:ExpandedModelId;keys:string[]};
const recipe=(model:ExpandedModelId,...keys:string[]):Recipe=>({model,keys});
// IDs are the existing taught chunks, not new vocabulary or new server steps.
// Choose a useful interaction per lesson, not every model in every lesson.
const islandRecipes:Record<string,Recipe[]> = {
 "island.greet":[recipe("smart-dictation","morning")],
 "island.courtesy.1":[recipe("functional-writing","thanks","welcome")],
 "island.courtesy.2":[recipe("natural-combination","favour")],
 "island.name.1":[recipe("oral-transformation","my-name","your-name","and-you")],
 "island.name.2":[recipe("global-comprehension","from","yes-ana")],
 "island.repair.1":[recipe("functional-writing","repeat","slowly")],
 "island.repair.2":[recipe("smart-dictation","question")],
 "island.repair.3":[recipe("oral-transformation","speak","speak-question","slow-down")],
 "island.state.1":[recipe("oral-transformation","fine","tired","happy")],
 "island.state.2":[recipe("oral-transformation","hungry","thirsty","are-tired")],
 "island.identify.1":[recipe("scene-description","map")],
 "island.identify.2":[recipe("functional-writing","this-mine","whose")],
 "island.have.1":[recipe("global-comprehension","have-map","no-ticket")],
 "island.have.2":[recipe("smart-dictation","three")],
 "island.have.3":[recipe("smart-dictation","eight")],
 "island.need.1":[recipe("oral-transformation","need-water","like-water","want-map"),recipe("error-repair","want-map")],
 "island.need.2":[recipe("natural-combination","two-coffees")],
 "island.need.4":[recipe("oral-transformation","apple-please","carrot-please","egg-please")],
 "island.need.3":[recipe("extract-information","two-euros")],
 "island.location.1":[recipe("smart-dictation","where-station")],
 "island.location.2":[recipe("global-comprehension","left","straight")],
 "island.location.3":[recipe("oral-transformation","look-for","where-station","here")],
 "island.help.1":[recipe("oral-retelling","lost","need-help")],
 "island.help.2":[recipe("functional-writing","doctor","call-now")],
 "island.help.3":[recipe("smart-dictation","sit-down")]
};
const villageRecipes:Record<string,Recipe[]> = {
 "village.identity":[recipe("oral-transformation","v-origin","v-origin-q","v-age"),recipe("extract-information","v-origin","v-age")],
 "village.alphabet":[recipe("extract-information","v-code"),recipe("phonetic-contrast","v-letter-1"),recipe("smart-dictation","v-name-letters")],
 "village.people":[recipe("scene-description","v-dog"),recipe("functional-writing","v-friends")],
 "village.description":[recipe("oral-transformation","v-tall","v-short","v-young")],
 "village.objects":[recipe("scene-description","v-blue-pen"),recipe("oral-transformation","v-your-bag","v-my-books","v-yours")],
 "village.home":[recipe("scene-description","v-on"),recipe("global-comprehension","v-table","v-on")],
 "village.ability":[recipe("oral-transformation","v-read","v-cook","v-drive")],
 "village.questions":[recipe("oral-transformation","v-where-live","v-what-do","v-do-speak")],
 "village.agreement":[recipe("oral-transformation","v-ser-origin","v-estar-place","v-formal")],
 "village.presentforms":[recipe("oral-transformation","v-i-work","v-you-work","v-they-work"),recipe("error-repair","v-she-lives")],
 "village.profile":[recipe("global-comprehension","v-profile-language"),recipe("functional-writing","v-profile-home"),recipe("oral-retelling","v-profile-home","v-profile-help")]
};
function findChunk(chunks:readonly CoreChunk[],key:string){
 return chunks.find(c=>c.id===key||c.id==="island-ref-"+key);
}
function aliases(c:CoreChunk,v:TargetLocale){return [...new Set([target(c,v),...(v.startsWith("es")?c.aliasesEs:c.aliasesEn)])];}
function makeTask(lesson:ExpandedLesson,r:Recipe,v:TargetLocale,index:number):ExpandedTask|null{
 const chunks=r.keys.map(k=>findChunk(lesson.chunks,k));
 if(chunks.some(c=>!c))return null;
 const cs=chunks as CoreChunk[],c=cs[0],forms=cs.map(x=>target(x,v)),es=v.startsWith("es"),id=lesson.id+".i099."+index+"."+r.model;
 const base={id,model:r.model,required:cs.map(x=>x.id),expected:aliases(c,v),examples:[forms[0]],prompt:c.context};
 const scene=lesson.world===1?referenceScene(lesson.id,"transfer"):undefined;
 switch(r.model){
 case "smart-dictation":{
  const model=forms[0];
  if(lesson.id==="island.help.3"){
   const blank=es?"Siéntese":"Sit down";
   // Use an authored prefix/suffix rather than an arbitrary last-word gap.
   if(model.startsWith(blank))return {...base,mode:"text",prompt:b("Ouça e complete.","Listen and complete."),audio:[model],cue:"____"+model.slice(blank.length),expected:[blank],examples:[model]};
  }
  return {...base,mode:"text",prompt:b("Ouça e escreva.","Listen and write."),audio:[model],expected:[model]};
 }
 case "functional-writing":{
  const messages:Record<string,Bilingual>={
   "island.courtesy.1":b("Envie uma mensagem agradecendo pela ajuda.","Send a message thanking someone for their help."),
   "island.repair.1":b("Não entendeu a mensagem. Peça que repitam.","You did not understand the message. Ask them to repeat."),
   "island.identify.2":b("Alguém pergunta de quem é o objeto. Responda à mensagem: é seu.","Someone asks who owns the object. Reply: it is yours."),
   "island.help.2":b("Na recepção, escreva uma mensagem pedindo um médico.","At reception, write a message asking for a doctor."),
   "village.people":b("Envie uma mensagem dizendo que eles são amigos de vocês.","Send a message saying they are your group’s friends."),
   "village.profile":b("Escreva uma breve mensagem: você mora e trabalha aqui.","Write a short message: you live and work here.")
  };
  return {...base,mode:"text",open:true,scene:"note",prompt:messages[lesson.id]??c.context};
 }
 case "scene-description":{
  const scenes:Record<string,string>={"map":"map","island-ref-map":"map","v-dog":"dog","v-blue-pen":"blue-pen","v-on":"book-on-table"};
  const illustration=scenes[c.id];if(!illustration)return null;
  // Do not infer ownership of a dog from its appearance: the scenario supplies it.
  const prompt=c.id==="v-dog"?b("O cachorro pertence à Ana. Descreva-o.","The dog belongs to Ana. Describe it."):b("Descreva a imagem.","Describe the picture.");
  return {...base,mode:"text",open:true,scene:illustration,prompt};
 }
 case "oral-transformation":return {...base,mode:"oral",open:true,steps:cs.map((x,i)=>({id:id+"."+i,model:r.model,mode:"oral",open:true,required:[x.id],prompt:x.context,expected:aliases(x,v),examples:[forms[i]],scene}))};
 case "oral-retelling":{
  const combinations=cs.length===2?aliases(cs[0],v).flatMap(a=>aliases(cs[1],v).map(b=>a+" "+b)):[...aliases(c,v)];
  return {...base,mode:"oral",open:true,scene,prompt:b("Conte a situação em duas falas.","Retell the situation in two utterances."),stimulus:forms.join(" "),expected:combinations,examples:[forms.join(" ")]};
 }
 case "phonetic-contrast":{
  // B/P is a contrast in the names of the taught letters (bee/pee; be/pe).
  // Spanish includes Ñ, so P has a different index in its alphabet.
  const options=["B","P"],spoken="P.";
  const letters=lesson.chunks.filter(x=>x.id.startsWith("v-letter-"));
  const ids=options.map(x=>letters.find(c=>target(c,v).replace(/[.]/g,"")===x)?.id);
  if(ids.some(x=>!x))return null;
  return {...base,required:ids as string[],mode:"choice",prompt:b("Qual letra você ouviu?","Which letter did you hear?"),audio:[spoken],expected:["P"],examples:["P"],options};
 }
 case "extract-information":{
  const values:Record<string,string>={"island.need.3":"2","village.identity":"20","village.alphabet":"259"};
  const answer=values[lesson.id];if(!answer)return null;
  const prompt=lesson.id==="island.need.3"?b("Qual é o preço em euros?","What is the price in euros?"):lesson.id==="village.identity"?b("Qual é a idade?","How old is the speaker?"):b("Qual é o número?","What is the number?");
  return {...base,mode:"text",prompt,audio:forms,expected:lesson.id==="village.alphabet"?[answer,"2 5 9"]:lesson.id==="island.need.3"?[answer,"2 €","€2"]: [answer],examples:[answer]};
 }
 case "global-comprehension":{
  const choices:Record<string,{prompt:Bilingual;options:string[];expected:string}> = {
   "island.name.2":{prompt:b("A pessoa confirma que é Ana?","Does the person confirm they are Ana?"),options:es?["No","Sí"]:["No","Yes"],expected:es?"Sí":"Yes"},
   "island.have.1":{prompt:b("O que está faltando?","What is missing?"),options:es?["Mapa","Billete"]:["Map","Ticket"],expected:es?"Billete":"Ticket"},
   "island.location.2":{prompt:b("Qual é a última direção?","What is the final direction?"),options:[forms[0],forms[1]],expected:forms[1]},
   "village.home":{prompt:b("Onde está o livro?","Where is the book?"),options:es?["Sobre la mesa","Debajo de la silla"]:["On the table","Under the chair"],expected:es?"Sobre la mesa":"On the table"},
   "village.profile":{prompt:b("Que idioma a pessoa fala?","Which language does the person speak?"),options:es?["Español","Inglés"]:["Spanish","English"],expected:es?"Inglés":"English"}
  };
  const q=choices[lesson.id];if(!q)return null;
  return {...base,required:lesson.id==="village.home"?[...base.required,"v-under"]:base.required,mode:"choice",prompt:q.prompt,audio:forms,options:q.options,expected:[q.expected],examples:[q.expected]};
 }
 case "natural-combination":{
  const model=forms[0];
  // Deliberately target a lexical combination rather than the last word.
  const part=lesson.id==="island.courtesy.2"?(es?"hacer":v==="en-US"?"do":"do"):(es?"cafés":"coffees");
  if(!model.includes(part))return null;
  return {...base,mode:"text",prompt:lesson.id==="island.courtesy.2"?b("Complete o pedido de favor.","Complete the request for a favour."):b("Complete o pedido.","Complete the order."),cue:model.replace(part,"____"),expected:[part],examples:[model]};
 }
 case "error-repair":{
  const model=forms[0];
  const cue=lesson.id==="island.need.1"?(es?"Yo quieres un mapa.":"I wants a map."):(es?"Ella viven en Madrid.":"She live in Madrid.");
  return {...base,mode:"text",prompt:b("Corrija a frase.","Correct the sentence."),cue,expected:aliases(c,v),examples:[model]};
 }
 case "shadowing":return {...base,mode:"blocked",prompt:b("Shadowing: validação de áudio pendente.","Shadowing: audio validation pending.")};
 }
}
export function expandedTasks(lessonId:string,variant:TargetLocale,known?:ReadonlySet<string>):ExpandedTask[]{
 const lesson=expandedLessons(variant).find(l=>l.id===lessonId);if(!lesson)return [];
 const recipes=(lesson.world===1?islandRecipes:villageRecipes)[lessonId]??[];
 return recipes.map((r,i)=>makeTask(lesson,r,variant,i)).filter((t):t is ExpandedTask=>!!t&&(!known||t.required.every(id=>known.has(id))));
}
// Isolated Studio candidates. Repertoire is explicitly simulated. No receipt is created.
export function expandedDemo(model:ExpandedModelId,variant:TargetLocale):ExpandedTask|null{
 if(variant==="es-MX")return null;
 if(model==="shadowing")return {id:"studio.shadowing",model,mode:"blocked",prompt:b("Shadowing","Shadowing"),required:[],expected:[],examples:[]};
 if(model==="phonetic-contrast"){
  const es=variant.startsWith("es"),options=es?["pero","perro"]:["ship","sheep"];
  return {id:"studio.phonetic-contrast",model,mode:"choice",prompt:b("Qual palavra você ouviu?","Which word did you hear?"),required:[],audio:[options[1]],options,expected:[options[1]],examples:[options[1]],cue:es?"pero / perro":"ship / sheep"};
 }
 for(const lesson of expandedLessons(variant)){const task=expandedTasks(lesson.id,variant).find(t=>t.model===model);if(task)return task;}
 // English does not have the Spanish presentforms phase.
 if(model==="error-repair"){
  const es=variant.startsWith("es"),form=es?"Soy de Brasil.":"I'm from Brazil.";
  return {id:"studio.error-repair",model,mode:"text",prompt:b("Corrija a frase.","Correct the sentence."),required:[],cue:es?"Yo eres de Brasil.":"I is from Brazil.",expected:es?[form,"Yo soy de Brasil."]:[form,"I am from Brazil."],examples:[form]};
 }
 return null;
}

 // An authored model may be tried by the creator in a real lesson; public reuse
 // requires an explicitly reviewed version in the release list. Nothing here
 // authorises assessment, mastery, unlocking a world or shadowing.
 export const releasedExpandedModels:readonly string[]=[];
 export function eligibleExpandedTasks(lessonId:string,variant:TargetLocale,known:ReadonlySet<string>,options:{pilot?:boolean;silent?:boolean;released?:readonly string[]}={}){
  const allowed=options.released??releasedExpandedModels;
  return expandedTasks(lessonId,variant,known).filter(t=>t.mode!=="blocked"&&(!options.silent||t.mode!=="oral")&&(options.pilot===true||allowed.includes(t.model+":v"+expandedModelRevision)));
 }
 // Identify actual taught material from a completed, version-matched practice bank.
 // Never assume all items in today's bank were taught in an old saved run.
 export function observedPracticeChunks(activities:readonly {id:string;kind:string;chunk:{id:string}}[],receipts:readonly {step_id:string;result:string}[]){
  const byId=new Map(activities.map(a=>[a.id,a]));
  return new Set(receipts.flatMap(r=>{const a=byId.get(r.step_id);return a&&(a.kind==="discover"||r.result==="correct")?[a.chunk.id]:[];}));
 }
