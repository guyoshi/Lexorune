// Efeitos sonoros sintetizados com Web Audio: sem arquivos, sem custo, sem dependências.
// Ligados à preferência "Sons e efeitos" (profile.sound_enabled). Sons curtos, suaves e sem punição.
export type SfxName="tap"|"select"|"nav"|"correct"|"note"|"incorrect"|"complete";
export type Tone={f:number;t:number;d:number;g?:number;type?:"sine"|"triangle"};
export const SFX:Record<SfxName,readonly Tone[]>={
 tap:[{f:520,t:0,d:.05,g:.45}],
 nav:[{f:440,t:0,d:.04,g:.35}],
 select:[{f:660,t:0,d:.06,g:.6},{f:880,t:.05,d:.09,g:.6}],
 correct:[{f:523.25,t:0,d:.11},{f:659.25,t:.09,d:.11},{f:783.99,t:.18,d:.24}],
 note:[{f:587.33,t:0,d:.12,g:.8},{f:698.46,t:.1,d:.22,g:.8}],
 incorrect:[{f:330,t:0,d:.14,g:.7,type:"sine"},{f:261.63,t:.12,d:.28,g:.7,type:"sine"}],
 complete:[{f:523.25,t:0,d:.14},{f:659.25,t:.12,d:.14},{f:783.99,t:.24,d:.14},{f:1046.5,t:.36,d:.2},{f:783.99,t:.56,d:.5,g:.5},{f:1046.5,t:.56,d:.5,g:.5},{f:1318.5,t:.56,d:.5,g:.4}]
};
export function sfxDuration(name:SfxName){return Math.max(...SFX[name].map(x=>x.t+x.d));}
const LEVEL=.16,MIN_GAP_MS=120;
let enabled=true,ctx:AudioContext|null=null;
const last:Partial<Record<SfxName,number>>={};
export function setSfxEnabled(value:boolean){enabled=value;}
export function sfxEnabled(){return enabled;}
function context(){
 if(typeof window==="undefined")return null;
 if(!ctx){const AC=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AC)return null;try{ctx=new AC();}catch{return null;}}
 if(ctx.state==="suspended")void ctx.resume().catch(()=>{});
 return ctx;
}
export function playSfx(name:SfxName){
 if(!enabled)return false;
 const now=Date.now();if(now-(last[name]??0)<MIN_GAP_MS)return false;
 const c=context();if(!c)return false;
 last[name]=now;
 const start=c.currentTime+.01;
 for(const tone of SFX[name]){
  const osc=c.createOscillator(),gain=c.createGain(),t0=start+tone.t,peak=LEVEL*(tone.g??1);
  osc.type=tone.type??"triangle";osc.frequency.setValueAtTime(tone.f,t0);
  gain.gain.setValueAtTime(.0001,t0);gain.gain.linearRampToValueAtTime(peak,t0+.008);gain.gain.exponentialRampToValueAtTime(.0001,t0+tone.d);
  osc.connect(gain).connect(c.destination);osc.start(t0);osc.stop(t0+tone.d+.02);
 }
 return true;
}
function feedbackSound(el:Element):SfxName|null{
 if(el.matches(".adaptive-feedback.correct"))return "correct";
 if(el.matches(".adaptive-feedback.note"))return "note";
 if(el.matches(".adaptive-feedback.incorrect"))return "incorrect";
 if(el.matches(".rune-dialogue.rune-encourage")&&el.closest("[role=status]"))return "correct";
 if(el.matches(".rune-dialogue.rune-correct")&&el.closest("[role=status]"))return "incorrect";
 if(el.matches(".completion-art"))return "complete";
 return null;
}
const SELECTORS=".adaptive-feedback,.rune-dialogue,.completion-art";
export function installSfx(){
 if(typeof document==="undefined")return()=>{};
 const onClick=(event:Event)=>{
  const target=event.target instanceof Element?event.target.closest("button"):null;
  if(!target||target.disabled){return;}
  context();
  if(target.closest(".rune-nav"))playSfx("nav");
  else if(target.classList.contains("choice"))playSfx("select");
  else playSfx("tap");
 };
 const observer=new MutationObserver(records=>{
  for(const record of records)for(const node of Array.from(record.addedNodes)){
   if(!(node instanceof Element))continue;
   const found=[node,...Array.from(node.querySelectorAll(SELECTORS))];
   for(const el of found){const name=feedbackSound(el);if(name){playSfx(name);return;}}
  }
 });
 document.addEventListener("click",onClick,true);
 observer.observe(document.body,{childList:true,subtree:true});
 return()=>{document.removeEventListener("click",onClick,true);observer.disconnect();};
}
