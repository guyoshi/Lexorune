import {useEffect,useMemo,useState} from "react";
import {eligibleCollection} from "./lib/collections/model";
import type {RoomKind} from "./lib/collections/model";
import {collectionCatalogue} from "./lib/collections/catalogue";
import {registeredGameEngines} from "./lib/collections/game-engines";
import {newsKey,newsKinds,newsText,parseNewsSnapshot} from "./lib/unlock-news";
import type {NewsKind} from "./lib/unlock-news";
import {useUi} from "./lib/i18n";
const rooms:readonly RoomKind[]=["library","cinema","games"];
// Brief top notice when something new opens (book, film, game level, stage). Auto-hides; never blocks input.
export function UnlockNews({adventureId,variant,phases,ready}:{adventureId:string;variant:string;phases:readonly {id:string;state:string}[];ready:boolean}){
 const {locale}=useUi(),[queue,setQueue]=useState<NewsKind[]>([]);
 const approved=useMemo(()=>phases.filter(p=>p.state==="approved").map(p=>p.id),[phases]);
 const ids=useMemo(()=>[...phases.filter(p=>p.state==="available"||p.state==="approved").map(p=>"phase:"+p.id),...rooms.flatMap(k=>eligibleCollection(collectionCatalogue,k,variant,approved,registeredGameEngines).map(i=>k+":"+i.id))],[phases,approved,variant]);
 const sig=ids.join("|");
 useEffect(()=>{
  if(!ready||!ids.length)return;
  const key=newsKey(adventureId,variant);let previous:string[]|null=null;
  try{previous=parseNewsSnapshot(JSON.parse(localStorage.getItem(key)??"null"));}catch{previous=null;}
  const kinds=newsKinds(previous,ids);
  try{localStorage.setItem(key,JSON.stringify(ids));}catch{/* optional */}
  if(kinds.length)setQueue(q=>[...q,...kinds.filter(k=>!q.includes(k))]);
 },[sig,ready,adventureId,variant]);
 const head=queue[0];
 useEffect(()=>{if(!head)return;const t=setTimeout(()=>setQueue(q=>q.slice(1)),3200);return()=>clearTimeout(t);},[head]);
 if(!head)return null;
 const [pt,en]=newsText[head];
 return <div className="unlock-news" role="status" aria-live="polite"><i aria-hidden="true">✦</i><span>{locale==="en-GB"?en:pt}</span></div>;
}
