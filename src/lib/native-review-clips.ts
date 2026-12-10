import {transcriptContainsExpression} from "./native-examples.ts";
import type {NativeExampleKey} from "./native-examples.ts";
// Explicit Studio-only review candidates. Not part of approvedNativeClips.
// These bounds are taken from the published original-language timed text, not an AV review.
const spanish={id:"review-wikitongues-azariah-hola",lang:"es",region:"Honduras",regionPt:"Honduras",source:"https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Azariah_speaking_Spanish.webm",timedText:"https://commons.wikimedia.org/wiki/TimedText:WIKITONGUES-_Azariah_speaking_Spanish.webm.es.srt",src:"https://upload.wikimedia.org/wikipedia/commons/transcoded/0/0a/WIKITONGUES-_Azariah_speaking_Spanish.webm/WIKITONGUES-_Azariah_speaking_Spanish.webm.360p.vp9.webm",start:1.164,end:4.809,transcript:"Hola, mucho gusto, yo me llamo Azariah Amador.",credit:"Wikitongues",licence:"CC BY 3.0",licenceUrl:"https://creativecommons.org/licenses/by/3.0/"};
export const referenceReviewClips=Object.freeze([spanish]);
export function referenceReviewClip(key:NativeExampleKey){
 if(key.phase!=="island.greet"||key.chunk!=="hello")return undefined;
 return key.variant.startsWith("es")&&key.phrase==="¡Hola!"&&transcriptContainsExpression(key.phrase,spanish.transcript)?spanish:undefined;
}
