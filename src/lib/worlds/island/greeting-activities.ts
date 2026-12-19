// Cumprimentos official activity bank (Fase 6 Etapa B, 19/12/2026): shortened
// practice bank plus contextual multimodal challenge/retention (listening,
// speaking, reading, writing; ES gets an extra task so both senses of
// "buenas noches" are assessed). The persisted revision id is historical and
// kept so existing runs/receipts resolve unchanged. Situational cues are
// authored data in reference-situational-cues.ts.
import type {TargetLocale,StudyMode,EarlyActivity,SupportLocale} from "../../study/core.ts";
import {greetingBankActivities,greetingPracticePrompt} from "./greet-next.ts";
import {productionCue} from "../../learning-cues.ts";
import {lessonSituationalCue} from "./reference-situational-cues.ts";
export const contextualGreetingRevision="greet-reference-preview-3";
export function contextualGreetingActivities(locale:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const old=greetingBankActivities(locale,mode,contextualGreetingRevision),rev=(a:EarlyActivity)=>a;
 if(mode==="practice")return old;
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
 if(mode==="practice"&&a.kind==="discover")return greetingPracticePrompt(locale,mode,a,ui);
 const cue=lessonSituationalCue("island.greet",a.chunk.id,locale,mode,a.kind,a.id.endsWith(".extra"))!;
 const en=ui==="en-GB";
 const text=cue.action==="wish"?(en?"Wish them a good day.":"Deseje um bom dia."):cue.action==="leave"?(cue.hour?(en?"Say goodbye for the time of day.":"Despeça-se pelo horário."):(en?"Say a general goodbye.":"Despedida geral.")):cue.hour?(en?"Greet for the time of day.":"Cumprimente pelo horário."):(en?"Give a general greeting.":"Cumprimento geral.");
 return a.kind==="recall"?productionCue(a.chunk,locale,ui,text):text;
}
