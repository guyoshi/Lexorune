// PCM WAV, mono 16 kHz. Duration comes from decoded samples, not WebM metadata.
export const chatSampleRate=16000;
export function encodeChatWav(samples:Float32Array):Uint8Array<ArrayBuffer>{
 const out=new Uint8Array(44+samples.length*2),v=new DataView(out.buffer);
 const ascii=(offset:number,s:string)=>{for(let i=0;i<s.length;i++)out[offset+i]=s.charCodeAt(i);};
 ascii(0,"RIFF");v.setUint32(4,out.length-8,true);ascii(8,"WAVE");ascii(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,chatSampleRate,true);v.setUint32(28,chatSampleRate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);ascii(36,"data");v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,Number.isFinite(samples[i])?samples[i]:0));v.setInt16(44+2*i,Math.round(x<0?x*32768:x*32767),true);}
 return out;
}
export async function normaliseChatAudio(blob:Blob,elapsedMs:number,cap:number){
 if(blob.size<64||blob.size>1000000||elapsedMs<250)throw Error("invalid_audio");
 const ctx=new AudioContext({sampleRate:chatSampleRate});
 try{
  const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
  const rate=decoded.sampleRate;
  // Reject unexpectedly truncated recordings and cap any padding at the actual hold time.
  const length=Math.min(Math.floor(decoded.length*chatSampleRate/rate),Math.ceil(Math.min(cap,elapsedMs/1000+.25)*chatSampleRate));
  if(length<chatSampleRate*.15)throw Error("invalid_audio");
  const samples=new Float32Array(length),channels=Array.from({length:decoded.numberOfChannels},(_,i)=>decoded.getChannelData(i));
  for(let i=0;i<length;i++){const at=i*rate/chatSampleRate,a=Math.floor(at),b=Math.min(decoded.length-1,a+1),f=at-a;let sum=0;for(const c of channels)sum+=c[a]*(1-f)+c[b]*f;samples[i]=sum/channels.length;}
  return {blob:new Blob([encodeChatWav(samples)],{type:"audio/wav"}),seconds:Math.max(1,Math.round(length/chatSampleRate))};
 }finally{await ctx.close().catch(()=>{});}
}
