// Studio-only reference v3. Same vocabulary and practice bank; contextual transfer across modalities.
import type {TargetLocale,StudyMode,EarlyActivity,SupportLocale} from "../../study/core.ts";
import {compactGreetingActivities,compactGreetingPrompt,compactGreetingPreviewRevision} from "./greet-next.ts";
import {productionCue} from "../../learning-cues.ts";
export const contextualGreetingRevision="greet-reference-preview-3";
export type ContextCue={scene:string;hour?:string;action:"arrive"|"leave"|"meet"|"wish"|"night";night?:boolean};
export function greetingContext(id:string,locale:TargetLocale,mode:StudyMode,kind:EarlyActivity["kind"],extra=false):ContextCue{
 const es=locale.startsWith("es"),m=mode==="practice"?0:mode==="transfer"?1:2;
 const scenes:Record<string,string[]>={hello:["meetup","street","information"],morning:["bakery","information","cafe"],"greet-afternoon":["street","information","station"],"greet-evening":["meetup","cafe","station"],"greet-night":["cafe","meetup","information"],bye:["station","meetup","street"],"greet-day":["cafe","bakery","information"]};
 const scene=scenes[id]?.[m]??"meetup";
 if(id==="morning")return {scene,hour:["08:00","09:00","07:00"][m],action:"arrive"};
 if(id==="greet-afternoon")return {scene,hour:["14:00","15:00","16:00"][m],action:"arrive"};
 if(id==="greet-evening")return {scene,hour:["20:00","21:00","20:30"][m],action:"arrive",night:true};
 if(id==="greet-night")return {scene,hour:["22:00","21:00","23:00"][m],action:es?(extra?(mode==="transfer"?"leave":"arrive"):kind==="recall"||mode==="retention"?"leave":"arrive"):"leave",night:true};
 if(id==="bye")return {scene,action:"leave"};
 if(id==="greet-day")return {scene,hour:["10:00","11:00","09:00"][m],action:"wish"};
 return {scene,action:"meet"};
}
export function greetingMeaningCue(id:string,locale:TargetLocale):ContextCue{
 const cue=greetingContext(id,locale,"practice","choose");
 return id==="greet-night"&&locale.startsWith("es")?{...cue,action:"night"}:cue;
}
export function greetingCueLabel(c:ContextCue,ui:SupportLocale){
 const en=ui==="en-GB",labels={arrive:en?"Arriving":"Chegada",leave:en?"Leaving":"Saída",meet:en?"Meeting":"Encontro",wish:en?"Wish a good day":"Desejar bom dia",night:en?"Night: arrival or departure":"Noite: chegada ou saída"};
 return (c.hour?c.hour+" · ":"")+labels[c.action];
}
export function contextualGreetingActivities(locale:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const old=compactGreetingActivities(locale,mode),rev=(a:EarlyActivity)=>({...a,id:a.id.replace(compactGreetingPreviewRevision,contextualGreetingRevision)});
 if(mode==="practice")return old.map(rev);
 const all=old.map(a=>a.chunk),es=locale.startsWith("es");
 const transfer:Record<string,EarlyActivity["kind"]>={hello:"choose",morning:"listen","greet-afternoon":"recall",bye:"repeat","greet-evening":"listen","greet-night":es?"listen":"recall","greet-day":"repeat"};
 const retention:Record<string,EarlyActivity["kind"]>={hello:"repeat",morning:"recall","greet-afternoon":"listen",bye:"choose","greet-evening":"recall","greet-night":"repeat","greet-day":"listen"};
 const kinds=mode==="transfer"?transfer:retention;
 const make=(a:EarlyActivity,kind:EarlyActivity["kind"],extra=false):EarlyActivity=>{
  const others=all.filter(c=>c.id!==a.chunk.id);
  const shift=Math.max(0,all.findIndex(c=>c.id===a.chunk.id))%others.length,options=[...others.slice(shift),...others.slice(0,shift)].slice(0,2);
  options.splice((shift+(mode==="retention"?1:0))%3,0,a.chunk);
  const skill=kind==="repeat"?"speaking":kind==="listen"?"listening":kind==="choose"?"reading":"writing";
  return {...rev(a),id:"island.greet."+contextualGreetingRevision+"."+mode+"."+skill+"."+a.chunk.id+(extra?".extra":""),kind,skill,options:kind==="listen"||kind==="choose"?options:[]};
 };
 const order=mode==="transfer"?["morning","hello","greet-afternoon","bye","greet-evening","greet-night","greet-day"]:["greet-afternoon","bye","morning","hello","greet-evening","greet-day","greet-night"];
 const bank=order.flatMap(id=>{const a=old.find(x=>x.chunk.id===id);return a?[make(a,kinds[id])]:[];});
 if(es){const night=old.find(x=>x.chunk.id==="greet-night")!;bank.push(make(night,mode==="transfer"?"repeat":"recall",true));}
 return bank;
}
export function contextualGreetingPrompt(locale:TargetLocale,mode:StudyMode,a:EarlyActivity,ui:SupportLocale){
 if(mode==="practice"&&a.kind==="discover")return compactGreetingPrompt(locale,mode,a,ui);
 const cue=greetingContext(a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra"));
 const en=ui==="en-GB";
 const text=cue.action==="wish"?(en?"Wish them a good day.":"Deseje um bom dia."):cue.action==="leave"?(cue.hour?(en?"Say goodbye for the time of day.":"Despeça-se pelo horário."):(en?"Say a general goodbye.":"Despedida geral.")):cue.hour?(en?"Greet for the time of day.":"Cumprimente pelo horário."):(en?"Give a general greeting.":"Cumprimento geral.");
 return a.kind==="recall"?productionCue(a.chunk,locale,ui,text):text;
}
