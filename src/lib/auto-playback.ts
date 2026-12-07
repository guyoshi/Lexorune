// Autoplay is an optional presentation aid, not evidence of mastery.
export const AUTO_PLAY_DELAY_MS=400;
export function automaticAudioKind(kind:string|undefined){return kind==="discover"||kind==="repeat"||kind==="listen";}
export function createAutoPlaybackGate(){
 let attempted:string|null=null;
 return {
  available:(key:string)=>attempted!==key,
  suppress:(key:string)=>{attempted=key;},
  claim:(key:string)=>{if(attempted===key)return false;attempted=key;return true;}
 };
}
