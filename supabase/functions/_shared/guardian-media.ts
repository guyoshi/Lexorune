import {audioLocales,courseAudioKey,canonicalAudioText} from "../../../src/lib/audio-key.ts";
import {audioPhrases} from "./guardian-official.ts";
export function guardianMediaPhrases(locale:typeof audioLocales[number]){
 const phrases=new Set<string>();
 for(let f=0;f<4;f++)for(let o=0;o<13;o++)for(const p of audioPhrases(f,o,locale))phrases.add(canonicalAudioText(p));
 const narrative=locale.startsWith("es")?["Custodio este lugar. Tengo a alguien prisionero.","¡No!","¡Gracias! Un amigo sigue en otro mundo. ¡Me vuelvo a Lexovilla!"]:["I guard this place. I have a prisoner.","No!","Thank you! A friend is still in another world. I'm going back to Lexoville!"];
 return {assessment:[...phrases].sort(),narrative:narrative.map(canonicalAudioText)};
}
export async function guardianMediaCatalogue(){return (await Promise.all(audioLocales.map(async locale=>{
 const p=guardianMediaPhrases(locale),assessment=new Set(p.assessment);
 return Promise.all([...new Set([...p.assessment,...p.narrative])].sort().map(async text=>({locale,text,key:await courseAudioKey(locale,text),bytes:new TextEncoder().encode(text).length,assessment:assessment.has(text)})));
 }))).flat();}
