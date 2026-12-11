import {playSfx} from "./sfx";
// Soft "talking" blips used whenever Lexo's written speech appears letter by letter. Optional in Settings.
const key="lexorune:speech-blip:v1";let preference=true;try{preference=localStorage.getItem(key)!=="0";}catch{}
export function speechBlipEnabled(){return preference;}
export function setSpeechBlipEnabled(v:boolean){preference=v;try{localStorage.setItem(key,v?"1":"0");}catch{}return v;}
export const speechBlips=["lxSpeechLow","lxSpeechMid","lxSpeechHigh"] as const;
/** One blip every few letters; `step` rotates the pitch. Silent when the learner turned it off. */
export function speechBlip(step:number,seed=0){if(!preference)return;playSfx(speechBlips[(seed+(step%2))%3]);}
