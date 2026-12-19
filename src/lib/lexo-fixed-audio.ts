// Authored Lexo lines only. Assets are immutable; no automatic Fish calls from learners.
import {sha256,canonicalAudioText} from "./audio-key.ts";
import {lexoFishVoice,lexoVoiceIds} from "../../supabase/functions/native-ai-pilot/lexo-voice-cast.ts";
import type {LexoVoiceLocale} from "../../supabase/functions/native-ai-pilot/lexo-voice-cast.ts";
import {lexoEditorialCatalogue} from "./lexo-lines.ts";
import {authoredLessonGuides} from "./worlds/island/reference-feedback.ts";
export const lexoVoiceSamples:Record<LexoVoiceLocale,string>={
 "pt-BR":"Ei, viajante! Eu sou Lexo. Preparado para uma aventura?",
 "en-GB":"Hello, traveller! I'm Lexo. Ready for an adventure?",
 "en-US":"Hey, traveler! I'm Lexo. Ready for an adventure?",
 "es-ES":"¡Hola, viajero! Soy Lexo. ¿Preparado para una aventura?"
};
const allowed=new Set(["humour","encouragement","rest"]);
const authored=lexoEditorialCatalogue().filter(x=>allowed.has(x.category)&&!/[{}]/.test(x.pt+x.en));
const greetingFixed=Object.values(authoredLessonGuides).flatMap(g=>g.fixedLinePrefix?Object.entries(g.lines).filter(([id])=>["intro","apply","practiceDone","verified"].includes(id)).map(([id,line])=>({id:g.fixedLinePrefix+":"+id,pt:line!.pt,en:line!.en})):[]);
export function authoredLexoLine(id:string,text:string,locale:string){
 if(locale!=="pt-BR"&&locale!=="en-GB")return false;
 return [...authored,...greetingFixed].some(x=>x.id===id&&(locale==="pt-BR"?x.pt:x.en)===text);
}
export function lexoFixedLines(){
 const rows:{id:string;locale:LexoVoiceLocale;text:string}[]=[];
 for(const locale of Object.keys(lexoVoiceIds) as LexoVoiceLocale[])rows.push({id:"voice-sample",locale,text:lexoVoiceSamples[locale]});
 for(const x of [...authored,...greetingFixed]){rows.push({id:x.id,locale:"pt-BR",text:x.pt},{id:x.id,locale:"en-GB",text:x.en});}
 return rows;
}
export async function lexoFixedAsset(locale:string,text:string){
 if(!lexoFishVoice(locale))throw Error("voice pending");
 const value=canonicalAudioText(text);if(!value||new TextEncoder().encode(value).length>500)throw Error("invalid line");
 // Logical character + exact locale + exact text. Keep existing assets when model changes.
 return "/audio/lexo/v1/"+locale+"/"+await sha256(JSON.stringify(["lexo",locale,value]))+".mp3";
}

export {lexoVoiceIds,lexoVoicePage} from "../../supabase/functions/native-ai-pilot/lexo-voice-cast.ts";
