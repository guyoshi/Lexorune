import {useEffect,useState} from "react";
import type {ReactNode} from "react";
import {earlyPhases} from "./lib/early-island";
import {phasePlaces,worldNumber} from "./lib/phase-scenes";
import {useUi} from "./lib/i18n";
import {phaseMinutes} from "./lib/phase-time";
const key=(id:string)=>"lexorune:scene:"+id;
export function sceneName(phaseId:string,en:boolean){const p=phasePlaces[phaseId];if(p)return p[en?1:0];const ph=earlyPhases.find(x=>x.id===phaseId);return ph?(en?ph.title.en:ph.title.pt):"";}
export function sceneSeen(id:string){try{return localStorage.getItem(key(id))==="1";}catch{return true;}}
export function SceneIntro({phaseId,onDone}:{phaseId:string;onDone:()=>void}){
 const {locale}=useUi();const en=locale==="en-GB";
  const [leaving,setLeaving]=useState(false);
 useEffect(()=>{try{localStorage.setItem(key(phaseId),"1");}catch{/* ignore */}
  const reduce=typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  const a=setTimeout(()=>setLeaving(true),reduce?400:1300);const b=setTimeout(onDone,reduce?600:1600);
  return()=>{clearTimeout(a);clearTimeout(b);};},[phaseId,onDone]);
 const skip=()=>{setLeaving(true);setTimeout(onDone,150);};
 return <div className={"scene-intro"+(leaving?" leaving":"")} onClick={skip} role="presentation">
  <small>{en?"World":"Mundo"} {worldNumber(phaseId)}</small>
  <h2>{sceneName(phaseId,en)}</h2>
  <span>{en?"about":"cerca de"} {phaseMinutes(phaseId)} min</span>
 </div>;
}
export function SceneStage({phaseId,children}:{phaseId:string;children:ReactNode}){
 const {locale}=useUi();const en=locale==="en-GB";
 const [intro,setIntro]=useState(()=>!sceneSeen(phaseId));
 return <>{intro&&<SceneIntro key={phaseId} phaseId={phaseId} onDone={()=>setIntro(false)}/>}<div className={"scene-title"+(intro?" scene-wait-title":"")} aria-hidden="true"><small>{en?"World":"Mundo"} {worldNumber(phaseId)}</small><strong>{sceneName(phaseId,en)}</strong></div><div className="desktop-only scene-lexo" aria-hidden="true"><img src="/mascot/lexo.webp" alt="" draggable={false} decoding="async"/></div><div className={"phase-scene-card"+(intro?" scene-wait":"")}>{children}</div></>;
}
