import type {ReactNode,CSSProperties} from "react";
import {BackIcon} from "./BackIcon";
import {RuneIcon} from "./RuneIcon";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
import {playSfxOnce} from "./lib/sfx";
import {useEffect,useRef} from "react";
import "./optional-discovery.css";

export type DiscoveryScene={light:string;dark?:string};
export function OptionalDiscoveryFrame({title,kind="expression",scene,media,index,total,prompt,done=false,onExit,children}:{title:string;kind?:"expression"|"postcard"|"sound";scene?:DiscoveryScene;media?:ReactNode;index?:number;total?:number;prompt?:string;done?:boolean;onExit:()=>void;children?:ReactNode}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const style=scene?{"--extra-light":`url(${scene.light})`,"--extra-dark":`url(${scene.dark??scene.light})`} as CSSProperties:undefined;
 return <section className="expression-discovery practice optional-discovery-frame" style={style}>
  <header className="optional-discovery-heading"><button type="button" className="back-chevron" aria-label={l("Voltar ao mapa","Back to map")} onClick={onExit}><BackIcon/></button><div><span className="eyebrow">{kind==="postcard"?l("Postal cultural","Cultural postcard"):kind==="sound"?l("Descoberta de sons","Sound discovery"):l("Descoberta opcional","Optional discovery")}</span><h2>{title}</h2></div></header>
  {media??(scene?<div className="optional-scene" aria-hidden="true"/>:null)}
  {total!==undefined&&total>0&&<div className="progress-label"><span>{done?total:Math.min((index??0)+1,total)}/{total}</span><progress max={total} value={done?total:index??0} aria-label={l("Progresso","Progress")}/></div>}
  {done&&<div className="discovery-celebration" role="img" aria-label={l("Descoberta concluída","Discovery completed")}><span className="discovery-celebration-check"><RuneIcon name="check"/></span><span className="discovery-confetti" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i}/>)}</span></div>}
  {prompt&&<RuneCompanion face={done?"excited":undefined} say={prompt}/>}
  {children}
 </section>;
}
export function DiscoveryFinish({id,scopeKey,onFinish,children,buttonLabel}:{id:string;scopeKey:string;onFinish:()=>void;children?:ReactNode;buttonLabel?:string}){
 const {locale}=useUi(),key=useRef(scopeKey+":"+id+":"+crypto.randomUUID());
 useEffect(()=>{playSfxOnce("complete",key.current);},[]);
 return <>{children}<button type="button" onClick={onFinish}>{buttonLabel??(locale==="en-GB"?"Back to map":"Voltar ao mapa")}</button></>;
}
