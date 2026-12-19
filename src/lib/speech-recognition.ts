import {supabase} from "./supabase";
import {toGuardianWav} from "./guardian-recording";
import {howToSeenAccount} from "./collections/game-howto-account";
import type {LessonOralBetaTask} from "./lesson-oral-beta";
import {guardianIntentRevision} from "../../supabase/functions/_shared/guardian-intent";
export type SpeechRecognitionResult={quality:"usable"|"uncertain"|"unavailable";text:string|null;reason?:string;verdict?:"correct"|"incorrect"|"uncertain"};
// The shared learner adapter never uploads without account consent and never treats
// a missing/uncertain transcript as an incorrect answer.
export async function recogniseRecordedSpeech(recording:Blob,variant:string,requestId=crypto.randomUUID(),task?:LessonOralBetaTask,active=()=>true):Promise<SpeechRecognitionResult>{
 const unavailable=(reason?:string,text:string|null=null):SpeechRecognitionResult=>({quality:"unavailable",text,reason});
 try{
  if(!supabase||!await howToSeenAccount("oral-consent")||!active())return unavailable("consent_required");
  const audio=await toGuardianWav(recording);if(!active())return unavailable();
  const body=new FormData();body.set("action",task?"guardian-transcribe":"speech-recognise");body.set("confirm","true");body.set("requestId",requestId);body.set("guardianLocale",variant);body.set("audio",audio,"answer.wav");
  if(task){body.set("guardianForm",String(task.form));body.set("guardianOrdinal",String(task.ordinal));}
  const r=await supabase.functions.invoke("guardian-audio-beta",{body});if(!active())return unavailable();
  if(r.error){let reason:string|undefined,text:string|null=null;try{const e=await r.error.context?.json();if(typeof e?.error==="string")reason=e.error;if(typeof e?.transcript==="string")text=e.transcript;}catch{}return unavailable(reason,text);}
  const d=r.data,text=typeof d?.transcript==="string"?d.transcript:null;
  if(d?.official!==false)return unavailable();
  if(task){if(d.rubric!==guardianIntentRevision||!["correct","incorrect","uncertain"].includes(d.result))return unavailable();return {quality:d.result==="uncertain"?"uncertain":"usable",text,reason:d.reason,verdict:d.result};}
  if(!["usable","uncertain","unavailable"].includes(d.quality))return unavailable();
  return {quality:d.quality,text,reason:d.reason};
 }catch{return unavailable();}
}
