// Decorative waveform used by the shared pronunciation block. Heights are real samples
// (decoded clip, decoded recording or live microphone RMS); `progress` follows playback.
export function AudioWaveform({levels,progress=null,active=false,className=""}:{levels:readonly number[];progress?:number|null;active?:boolean;className?:string}){
 const reached=progress===null?0:Math.round(Math.max(0,Math.min(1,progress))*levels.length);
 return <span className={"audio-wave"+(active?" audio-wave-active":"")+(className?" "+className:"")} aria-hidden="true">
  {levels.map((level,i)=><i key={i} data-played={progress!==null&&i<reached?"true":"false"} style={{height:Math.round(Math.max(0,Math.min(1,level))*100)+"%"}}/>)}
 </span>;
}
