export type VoiceChoice={voice:SpeechSynthesisVoice;exact:boolean};
export function findVoice(voices:SpeechSynthesisVoice[],locale:string):VoiceChoice|undefined{
 const target=locale.toLowerCase(),base=target.split("-")[0];
 const exact=voices.find(v=>v.lang.toLowerCase().replace(/_/g,"-")===target);
 if(exact)return {voice:exact,exact:true};
 const same=voices.find(v=>v.lang.toLowerCase().replace(/_/g,"-").split("-")[0]===base);
 return same?{voice:same,exact:false}:undefined;
}
export function stopSpeech(){if(typeof window!=="undefined"&&"speechSynthesis" in window)window.speechSynthesis.cancel();}
