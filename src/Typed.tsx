import {useEffect,useRef,useState} from "react";
import {reducedMotion} from "./lib/performance";
import {speechBlip} from "./lib/speech-blip";
// Fala do Lexo "escrita" letra a letra. Com `seenKey`, só escreve na primeira vez (por aparelho); sem ele, sempre escreve.
// Toque em qualquer lugar completa o texto. Movimento reduzido e leitores de tela recebem o texto inteiro.
const reduced=()=>typeof window!=="undefined"&&reducedMotion();
const storeKey=(k:string)=>"lexorune:said:"+k;
const seen=(k?:string)=>{if(!k)return false;try{return localStorage.getItem(storeKey(k))==="1";}catch{return false;}};
const mark=(k:string)=>{try{localStorage.setItem(storeKey(k),"1");}catch{/* sem armazenamento */}};
export function Typed({text,speed=35,seenKey,onDone}:{text:string;speed?:number;seenKey?:string;onDone?:()=>void}){
 const [instant]=useState(()=>reduced()||seen(seenKey)),[n,setN]=useState(instant?text.length:0),done=useRef(false),typing=n<text.length;
 useEffect(()=>{if(typing){const id=setTimeout(()=>{if((n+1)%4===0&&text[n]!==" ")speechBlip((n+1)/4);setN(x=>x+1);},speed);return()=>clearTimeout(id);}
  if(!done.current){done.current=true;if(seenKey)mark(seenKey);onDone?.();}},[n,typing,speed]);
 useEffect(()=>{if(!typing)return;const finish=()=>setN(text.length);window.addEventListener("pointerdown",finish,{once:true});return()=>window.removeEventListener("pointerdown",finish);},[typing,text]);
 return <><span className="tw-sr">{text}</span><span aria-hidden="true">{text.slice(0,n)}<span className="tw-rest">{text.slice(n)}</span></span></>;
}
