import {useEffect,useRef,useState} from "react";
import {lexolandSize,worldLandmarks} from "./lib/lexoland-map";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import {WorldArrival,atlasName} from "./WorldArrival";
import type {TargetLocale} from "./lib/early-island";
const key=(u:string)=>"lexorune:intro:"+u;
export const introSeen=(u:string)=>{try{return localStorage.getItem(key(u))==="1";}catch{return false;}};
export const markIntroSeen=(u:string)=>{try{localStorage.setItem(key(u),"1");}catch{}};
const {width:W,height:H}=lexolandSize;
export function Intro({onDone,onBeforeArrival,scope="studio-preview",variant="en-GB"}:{onDone:()=>void;onBeforeArrival?:(seconds:number)=>void;scope?:string;variant?:TargetLocale}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,reduced=useState(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)[0];
 const [part,setPart]=useState<"atlas"|"fade"|"island">(reduced?"island":"atlas"),stage=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const transition=useRef(onBeforeArrival);transition.current=onBeforeArrival;
 const [{start,pan,end}]=useState(()=>{const vw=window.innerWidth,vh=window.innerHeight,s=Math.max(vw/W,vh/H)*1.12,z=s*1.6,p=worldLandmarks.island;
 const position=(scale:number)=>`translate(${Math.min(0,Math.max(vw-W*scale,vw*.45-p.x*scale))}px,${Math.min(0,Math.max(vh-H*scale,vh*.42-p.y*scale))}px) scale(${scale})`;
 return {start:`translate(${vw-W*s}px,${(vh-H*s)/2}px) scale(${s})`,pan:position(s),end:position(z)};});
 useEffect(()=>{if(part!=="atlas")return;const a=stage.current?.animate([{transform:start,offset:0},{transform:pan,offset:.77},{transform:end,offset:1}],{duration:6500,easing:"ease-in-out",fill:"forwards"});if(!a){transition.current?.(0);setPart("island");return;}a.onfinish=()=>{transition.current?.(.45);setPart("fade");timer.current=setTimeout(()=>setPart("island"),450);};return()=>a.cancel();},[part]);
 useEffect(()=>{if(reduced)transition.current?.(0);},[reduced]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 if(part==="island")return <WorldArrival world="island" variant={variant} scope={scope} preview={scope==="studio-preview"} onDone={onDone}/>;
 return <div className="intro" role="dialog" aria-modal="true" aria-label={l("Abertura","Opening")}><div className="intro-stage" ref={stage} style={{width:W,height:H,transform:part==="fade"?end:start}}><img src="/lexoland-map.webp" width={W} height={H} alt="" draggable={false}/></div><h1 className="atlas-intro-title">{atlasName(locale)}</h1><div className="intro-fade" aria-hidden="true"/><button type="button" className="intro-skip" aria-label={l("Pular abertura","Skip opening")} onClick={()=>{if(timer.current)clearTimeout(timer.current);transition.current?.(0);setPart("island");}}><RuneIcon name="exit"/></button>{part==="fade"&&<div className="arrival-white-out" aria-hidden="true"/>}</div>;
}
