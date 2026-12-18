// Waveform data shared by the pronunciation block. Peaks come from decoded audio or
// real microphone frames; nothing here simulates a capture or scores pronunciation.
export const WAVE_BARS=40;
type OfflineCtor=new (channels:number,length:number,sampleRate:number)=>OfflineAudioContext;
export function channelWaveform(channel:Float32Array,count=WAVE_BARS){
 if(!channel.length||count<1)return [];
 const step=Math.max(1,Math.floor(channel.length/count)),peaks:number[]=[];
 for(let i=0;i<count;i++){let max=0;const start=i*step,end=Math.min(channel.length,start+step);for(let j=start;j<end;j++){const v=Math.abs(channel[j]);if(v>max)max=v;}peaks.push(max);}
 const top=Math.max(...peaks,1e-4);
 return peaks.map(p=>Math.max(.08,Math.min(1,p/top)));
}
export async function waveformFromBlob(blob:Blob,count=WAVE_BARS){
 try{
  const scope=globalThis as unknown as {OfflineAudioContext?:OfflineCtor;webkitOfflineAudioContext?:OfflineCtor};
  const Ctor=scope.OfflineAudioContext??scope.webkitOfflineAudioContext;
  if(!Ctor)return [];
  const buffer=await new Ctor(1,1,44100).decodeAudioData(await blob.arrayBuffer());
  return channelWaveform(buffer.getChannelData(0),count);
 }catch{return [];}
}
// Stable phrase signature shown until the approved clip's decoded peaks arrive. It is
// derived from the phrase text only and is never presented as a measured capture.
export function phraseWaveform(phrase:string,count=WAVE_BARS){
 const levels:number[]=[];let h=2166136261;
 for(let i=0;i<phrase.length;i++){h^=phrase.charCodeAt(i);h=Math.imul(h,16777619);}
 for(let i=0;i<count;i++){
  h^=h<<13;h^=h>>>17;h^=h<<5;
  const v=((h>>>0)%1000)/1000,envelope=.4+.6*Math.sin(Math.PI*(i+.5)/count);
  levels.push(Math.max(.12,Math.min(1,(.35+.65*v)*envelope)));
 }
 return levels;
}
// Real microphone RMS for the live recording line; the capture keeps its own frames.
export function liveWaveLevel(rms:number){return Math.min(1,Math.max(0,Number.isFinite(rms)?rms*7:0));}
// Playback position for an audio line. MediaRecorder clips (WebM/MP4) usually report
// `duration: Infinity` until they are played to the end, so the measured capture length
// keeps the learner line moving; a real finite duration always wins. Null when unknown.
export function playbackFraction(currentTime:number,duration:number,fallbackSeconds=0){
 const total=Number.isFinite(duration)&&duration>0?duration:Number.isFinite(fallbackSeconds)&&fallbackSeconds>0?fallbackSeconds:0;
 if(!total||!Number.isFinite(currentTime)||currentTime<0)return null;
 return Math.min(1,Math.max(0,currentTime/total));
}
