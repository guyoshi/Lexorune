// One natural utterance uses an earlier expression with a current target; alternatives are already taught.
import type {TargetLocale} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
export type ContextualSpec=readonly [prefix:string,answer:string,other1:string,other2:string];
export const contextualListening:Readonly<Record<string,ContextualSpec>>={
 "island.courtesy.1":["hello","water-please","thanks","sorry"],
 "island.courtesy.2":["excuse","moment","pass","favour"],
 "island.name.1":["hello","your-name","my-name","meet"],
 "island.name.2":["morning","where-from","who-name","are-ana"],
 "island.repair.1":["excuse","repeat","understand","slowly"],
 "island.repair.3":["excuse","speak-up","slow-down","listen"],
 "island.state.1":["hello","how","fine","tired"],
 "island.state.2":["sorry","thirsty","hungry","cold"],
 "island.identify.1":["hello","what-this","your-name","how"],
 "island.identify.2":["excuse","whose","what-this","this-mine"],
 "island.have.1":["hello","have-map","have-water","no-ticket"],
 "island.need.1":["excuse","like-water","need-water","want-map"],
 "island.need.2":["morning","two-coffees","more-water","only-water"],
 "island.need.4":["morning","egg-please","milk-please","fry"],
 "island.need.3":["excuse","price","card","bill"],
 "island.location.1":["hello","where-station","hotel","toilet"],
 "island.location.2":["okay","straight","left","right"],
 "island.location.3":["excuse","look-for","where-station","where-water"],
 "island.help.1":["excuse","lost","need-help","can-help"],
 "island.help.2":["excuse","doctor","ambulance","emergency"],
 "island.help.3":["hello","come-in","sit-down","stand-up"]
};
export function contextualTaskData(lessonId:string,variant:TargetLocale,known?:ReadonlySet<string>){
 const spec=contextualListening[lessonId];if(!spec)return;
 const ids=spec.map(k=>dialogueChunk(k,variant).id),taught=taughtDialogueIds(lessonId,variant);
 if(ids.some(id=>!taught.has(id)||known&&!known.has(id)))return;
 const [first,correct,...distractors]=spec.map(k=>dialogueChunk(k,variant)),phrase=target(correct,variant);
 const forms=[correct,...distractors].map(c=>normaliseStudyAnswer(target(c,variant)));
 if(new Set(forms).size!==3||forms.includes(normaliseStudyAnswer(target(first,variant))))return;
 // Keep the original punctuation and regional wording. Two connected clauses/utterances, one audio take.
 const lead=target(first,variant).trim(),sentence=lead+(/[.!?]$/u.test(lead)?" ":". ")+phrase;
 const options=[...distractors];options.splice(lessonId.length%3,0,correct);
 return {sentence,correct,options,required:ids};
}
