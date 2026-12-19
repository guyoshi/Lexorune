// Generic situational context cue: scene + optional hour + communicative
// action, declared as authored data by any reference lesson. A lesson that
// declares no cues simply shows its scene; declaring cues never changes
// activity policy, assessment or receipts — the cue only situates the task.
import type {TargetLocale,StudyMode,EarlyActivity,SupportLocale} from "./study/core.ts";
export type SituationalCueAction="arrive"|"leave"|"meet"|"wish"|"night";
export type SituationalCue={scene:string;hour?:string;action:SituationalCueAction;night?:boolean};
// First matching rule wins; end the list with an unconditional rule as the
// default. Rules may key on target-language family, study mode, activity
// kind and the extra-activity flag.
export type SituationalCueActionRule={action:SituationalCueAction;locale?:"es"|"en";mode?:StudyMode;kind?:EarlyActivity["kind"];extra?:boolean};
export type SituationalCueActionSpec=SituationalCueAction|readonly SituationalCueActionRule[];
export type SituationalCueSpec={
 // Scene (and hour, when the situation is time-bound) per study mode:
 // [practice, transfer, retention].
 scenes:readonly [string,string,string];
 hours?:readonly [string,string,string];
 night?:boolean;
 action:SituationalCueActionSpec;
 // Action shown when the cue labels a meaning choice instead of situating a
 // production task; defaults to the resolved action.
 meaningAction?:SituationalCueActionSpec;
};
// Authored cues for one lesson, keyed by chunk id.
export type LessonSituationalCues=Record<string,SituationalCueSpec>;
function resolveAction(spec:SituationalCueActionSpec,locale:TargetLocale,mode:StudyMode,kind:EarlyActivity["kind"],extra:boolean):SituationalCueAction|undefined{
 if(typeof spec==="string")return spec;
 const family=locale.startsWith("es")?"es":"en";
 return spec.find(rule=>(rule.locale===undefined||rule.locale===family)&&(rule.mode===undefined||rule.mode===mode)&&(rule.kind===undefined||rule.kind===kind)&&(rule.extra===undefined||rule.extra===extra))?.action;
}
export function situationalCue(cues:LessonSituationalCues,chunkId:string,locale:TargetLocale,mode:StudyMode,kind:EarlyActivity["kind"],extra=false):SituationalCue|undefined{
 const spec=Object.hasOwn(cues,chunkId)?cues[chunkId]:undefined;if(!spec)return undefined;
 const action=resolveAction(spec.action,locale,mode,kind,extra);if(!action)return undefined;
 const m=mode==="practice"?0:mode==="transfer"?1:2;
 // Keep the historical key order (scene, hour, action, night) in payloads.
 return {scene:spec.scenes[m],...(spec.hours?{hour:spec.hours[m]}:{}),action,...(spec.night?{night:true}:{})};
}
export function situationalMeaningCue(cues:LessonSituationalCues,chunkId:string,locale:TargetLocale):SituationalCue|undefined{
 const cue=situationalCue(cues,chunkId,locale,"practice","choose");if(!cue)return undefined;
 const spec=cues[chunkId];
 if(!spec.meaningAction)return cue;
 const action=resolveAction(spec.meaningAction,locale,"practice","choose",false);
 return action?{...cue,action}:cue;
}
export function situationalCueLabel(c:SituationalCue,ui:SupportLocale){
 const en=ui==="en-GB",labels={arrive:en?"Arriving":"Chegada",leave:en?"Leaving":"Saída",meet:en?"Meeting":"Encontro",wish:en?"Wish a good day":"Desejar bom dia",night:en?"Night: arrival or departure":"Noite: chegada ou saída"};
 return (c.hour?c.hour+" · ":"")+labels[c.action];
}
