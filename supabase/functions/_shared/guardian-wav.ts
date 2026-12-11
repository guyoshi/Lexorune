// Strict canonical mono PCM16 WAV. Bounds actual duration before any provider call.
export function guardianWavDuration(bytes:Uint8Array):number|null{
 if(bytes.byteLength<44||bytes.byteLength>480044)return null;
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const tag=(i:number,s:string)=>[...s].every((c,j)=>bytes[i+j]===c.charCodeAt(0));
 if(!tag(0,"RIFF")||!tag(8,"WAVE")||!tag(12,"fmt ")||!tag(36,"data")||v.getUint32(4,true)!==bytes.length-8||v.getUint32(16,true)!==16||v.getUint16(20,true)!==1||v.getUint16(22,true)!==1||v.getUint32(24,true)!==16000||v.getUint32(28,true)!==32000||v.getUint16(32,true)!==2||v.getUint16(34,true)!==16||v.getUint32(40,true)!==bytes.length-44||(bytes.length-44)%2)return null;
 const ms=Math.ceil((bytes.length-44)/32);return ms>=350&&ms<=15000?ms:null;
}
export function encodeGuardianWav(samples:Float32Array):Uint8Array{
 if(samples.length<5600||samples.length>240000)throw Error("duration");
 const a=new Uint8Array(44+samples.length*2),v=new DataView(a.buffer);
 const tag=(i:number,s:string)=>{for(let j=0;j<s.length;j++)a[i+j]=s.charCodeAt(j);};
 tag(0,"RIFF");v.setUint32(4,a.length-8,true);tag(8,"WAVE");tag(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,"data");v.setUint32(40,a.length-44,true);
 for(let i=0;i<samples.length;i++){const x=Math.max(-1,Math.min(1,Number.isFinite(samples[i])?samples[i]:0));v.setInt16(44+i*2,Math.round(x*(x<0?32768:32767)),true);}return a;
}
