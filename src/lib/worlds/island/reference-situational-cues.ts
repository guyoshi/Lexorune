// Authored situational cues per reference lesson, in the common format from
// situational-context.ts. Any lesson may declare scene/hour/action cues for
// its chunks here; lessons without an entry show their scene only. Only
// Cumprimentos declares cues so far — its hour/action data is preserved
// exactly as authored; do not invent cues for other lessons without
// authored basis.
import {situationalCue,situationalMeaningCue} from "../../situational-context.ts";
import type {LessonSituationalCues,SituationalCue} from "../../situational-context.ts";
import type {TargetLocale,StudyMode,EarlyActivity} from "../../study/core.ts";
export const authoredSituationalCues:Record<string,LessonSituationalCues>={
 "island.greet":{
  hello:{scenes:["meetup","street","information"],action:"meet"},
  morning:{scenes:["bakery","information","cafe"],hours:["08:00","09:00","07:00"],action:"arrive"},
  "greet-afternoon":{scenes:["street","information","station"],hours:["14:00","15:00","16:00"],action:"arrive"},
  "greet-evening":{scenes:["meetup","cafe","station"],hours:["20:00","21:00","20:30"],night:true,action:"arrive"},
  // Spanish buenas noches covers arrival and departure; the authored rules
  // keep the extra oral task and recall/retention as departures.
  "greet-night":{scenes:["cafe","meetup","information"],hours:["22:00","21:00","23:00"],night:true,
   action:[
    {locale:"es",extra:true,mode:"transfer",action:"leave"},
    {locale:"es",extra:true,action:"arrive"},
    {locale:"es",kind:"recall",action:"leave"},
    {locale:"es",mode:"retention",action:"leave"},
    {locale:"es",action:"arrive"},
    {action:"leave"}
   ],
   meaningAction:[{locale:"es",action:"night"},{action:"leave"}]},
  bye:{scenes:["station","meetup","street"],action:"leave"},
  "greet-day":{scenes:["cafe","bakery","information"],hours:["10:00","11:00","09:00"],action:"wish"}
 }
};
export function lessonSituationalCue(lessonId:string,chunkId:string,locale:TargetLocale,mode:StudyMode,kind:EarlyActivity["kind"],extra=false):SituationalCue|undefined{
 const cues=Object.hasOwn(authoredSituationalCues,lessonId)?authoredSituationalCues[lessonId]:undefined;
 return cues?situationalCue(cues,chunkId,locale,mode,kind,extra):undefined;
}
export function lessonSituationalMeaningCue(lessonId:string,chunkId:string,locale:TargetLocale):SituationalCue|undefined{
 const cues=Object.hasOwn(authoredSituationalCues,lessonId)?authoredSituationalCues[lessonId]:undefined;
 return cues?situationalMeaningCue(cues,chunkId,locale):undefined;
}
