import type {ReactNode,SyntheticEvent} from "react";
import {Typed} from "./Typed";
// Lexo, mascote oficial (raposa de olhos azul e verde), é a voz de ensino estável. Arte: public/mascot.
// A cabeça fica ao lado do balão, com a ponta orientada para ela. `face` escolhe a expressão (public/mascot/lexo-head-<face>.webp, 192 px, gerada de assets/mascot/lexo/portrait-<face>.png);
// sem `face`, o humor define: guide→happy, encourage→excited, correct→thinking. Sem o arquivo, usa a cabeça padrão.
const fallback="/mascot/lexo-head-128.webp";
function onFace(e:SyntheticEvent<HTMLImageElement>){const img=e.currentTarget;if(img.dataset.fb)return;img.dataset.fb="1";img.removeAttribute("srcset");img.src=fallback;}
// `say` é a fala principal; com `type` ela é escrita letra a letra ({key: só na primeira vez; speed: ms por letra; onDone}).
export function RuneCompanion({children,say,type,mood="guide",face,side="left",action,onPortraitClick,speaker,showName=true}:{showName?:boolean;children?:ReactNode;action?:ReactNode;onPortraitClick?:()=>void;say?:string;type?:{key?:string;speed?:number;onDone?:()=>void};mood?:"guide"|"encourage"|"correct";face?:string;side?:"left"|"right";speaker?:{name:string;portrait:string}}){
 if(speaker)return <div className={"rune-dialogue rune-"+mood} data-speaker="guardian" data-side={side}><div className={"rune-portrait rune-portrait-"+side}><img className="lexo-head guardian-head" src={speaker.portrait} width="48" height="48" alt="" aria-hidden="true" decoding="async" draggable={false}/></div><div className={"rune-bubble rune-side-"+side}><div className="rune-text"><strong className="rune-name">{speaker.name}</strong><div>{say!==undefined&&<p>{type?<Typed text={say} speed={type.speed} seenKey={type.key} onDone={type.onDone}/>:say}</p>}{children}</div></div></div></div>;
 const shown=face??({guide:"happy",encourage:"excited",correct:"thinking"} as const)[mood];
 const src=`/mascot/lexo-head-${shown}.webp`;
 return <div className={"rune-dialogue rune-"+mood} data-speaker="lexo" data-side={side}>
 <div className={"rune-portrait rune-portrait-"+side}>
 {onPortraitClick?<button type="button" className="lexo-portrait-button" aria-label="WhatsLexo" onClick={()=>{if(typeof navigator.vibrate==="function")navigator.vibrate(12);onPortraitClick();}}><img className="lexo-head" src={src} width="48" height="48" alt="" aria-hidden="true" decoding="async" draggable={false} onError={onFace}/></button>:<img className="lexo-head" src={src} width="48" height="48" alt={showName?"":"Lexo"} aria-hidden={showName?true:undefined} decoding="async" draggable={false} onError={onFace}/>}</div>
 <div className={"rune-bubble rune-side-"+side}><div className="rune-text">{action?<div className="rune-heading">{showName&&<strong className="rune-name">Lexo</strong>}{action}</div>:showName&&<strong className="rune-name">Lexo</strong>}<div>{say!==undefined&&<p>{type?<Typed text={say} speed={type.speed} seenKey={type.key} onDone={type.onDone}/>:say}</p>}{children}</div></div>
 </div>
 </div>;
}
