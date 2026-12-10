import type {NativeExampleKey} from "./native-examples.ts";
// Explicit Studio-only review candidates. Not part of approvedNativeClips.
// These bounds are taken from the published original-language timed text, not an AV review.
const english={id:"review-wikitongues-john-hi",lang:"en",region:"United States",regionPt:"Estados Unidos",source:"https://commons.wikimedia.org/wiki/File:WIKITONGUES-_John_speaking_English,_Spanish,_and_Greek.webm",timedText:"https://commons.wikimedia.org/wiki/TimedText:WIKITONGUES-_John_speaking_English,_Spanish,_and_Greek.webm.en.srt",src:"https://upload.wikimedia.org/wikipedia/commons/transcoded/4/45/WIKITONGUES-_John_speaking_English%2C_Spanish%2C_and_Greek.webm/WIKITONGUES-_John_speaking_English%2C_Spanish%2C_and_Greek.webm.360p.vp9.webm",start:.86,end:4.84,transcript:"Hi, my name is John and I want to share this video",credit:"Wikitongues / John Kazaklis",licence:"CC BY-SA 4.0",licenceUrl:"https://creativecommons.org/licenses/by-sa/4.0/"};
const spanish={id:"review-wikitongues-azariah-hola",lang:"es",region:"Honduras",regionPt:"Honduras",source:"https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Azariah_speaking_Spanish.webm",timedText:"https://commons.wikimedia.org/wiki/TimedText:WIKITONGUES-_Azariah_speaking_Spanish.webm.es.srt",src:"https://upload.wikimedia.org/wikipedia/commons/transcoded/0/0a/WIKITONGUES-_Azariah_speaking_Spanish.webm/WIKITONGUES-_Azariah_speaking_Spanish.webm.360p.vp9.webm",start:1.164,end:4.809,transcript:"Hola, mucho gusto, yo me llamo Azariah Amador.",credit:"Wikitongues",licence:"CC BY 3.0",licenceUrl:"https://creativecommons.org/licenses/by/3.0/"};
export const referenceReviewClips=Object.freeze([english,spanish]);
export function referenceReviewClip(key:NativeExampleKey){
 if(key.phase!=="island.greet"||key.chunk!=="hello")return undefined;
 return key.variant.startsWith("es")&&key.phrase==="¡Hola!"?spanish:key.variant.startsWith("en")&&key.phrase==="Hello!"?english:undefined;
}
