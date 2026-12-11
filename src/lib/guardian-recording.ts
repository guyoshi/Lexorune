import {encodeGuardianWav} from "../../supabase/functions/_shared/guardian-wav";
export async function toGuardianWav(blob:Blob):Promise<Blob>{
 const ctx=new AudioContext();
 try{const source=await ctx.decodeAudioData(await blob.arrayBuffer());if(!Number.isFinite(source.duration)||source.duration<.35||source.duration>15)throw Error("duration");
 const offline=new OfflineAudioContext(1,Math.ceil(source.duration*16000),16000),node=offline.createBufferSource();node.buffer=source;node.connect(offline.destination);node.start();const rendered=await offline.startRendering();const data=encodeGuardianWav(rendered.getChannelData(0));return new Blob([data.buffer as ArrayBuffer],{type:"audio/wav"});
 }finally{await ctx.close().catch(()=>{});}
}
