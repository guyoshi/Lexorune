import type {LocalFeedback} from "./audio-feedback";
// Local assessment compares to a supplied reference; it does not transcribe.
// Never submit poor recordings automatically. Cloud is for open speech,
// an inconclusive/failed local check, or the learner's explicit transcript request.
export function localFirstSpeechRoute({localAvailable,localKind,quality,requested}:{localAvailable:boolean;localKind:LocalFeedback;quality:string;requested:boolean}):"local"|"wait"|"remote"{
 if(requested)return "remote";
 if(quality==="quiet"||quality==="clipped"||localKind==="quiet"||localKind==="recording")return "local";
 if(!localAvailable)return "remote";
 if(localKind==="pending")return "wait";
 if(["unavailable","reference","uncertain","coverage"].includes(localKind))return "remote";
 return "local";
}
