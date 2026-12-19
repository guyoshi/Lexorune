// One provider transport for learner practice, review, official assessments and chat.
// Authentication, consent, quota reservation and evidence remain the caller's authority.
import {guideTargetSpeech} from "./guardian-beta-hybrid.ts";
export const speechRecognitionModel="whisper-large-v3-turbo";
export const speechRecognitionRetryModel="whisper-large-v3";
export async function recogniseSpeech({audio,filename="recording.wav",locale,key,model=speechRecognitionModel,automatic=false,timeoutMs=25000}:{audio:Blob;filename?:string;locale:string;key:string;model?:string;automatic?:boolean;timeoutMs?:number},transport:typeof fetch=fetch){
 const upload=new FormData();
 upload.set("file",audio,filename);
 upload.set("model",model);
 upload.set("response_format","verbose_json");
 upload.set("temperature","0");
 if(!automatic)guideTargetSpeech(upload,locale);
 return transport("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upload,signal:AbortSignal.timeout(timeoutMs)});
}
