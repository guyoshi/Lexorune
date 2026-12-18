import {useEffect,useMemo,useRef,useState} from "react";
import {useBackLayer} from "./lib/use-back-history";
import {useUi} from "./lib/i18n";
import {shopInviteAnnouncement,shopInviteNoticeKey,parseShopNoticeSnapshot,newShopOwners} from "./lib/sanctuary/shop-unlock";
import type {ShopId} from "./lib/sanctuary/shop-unlock";
import {sanctuaryName} from "./lib/sanctuary/access";
// Same visual family as ReleaseNotice (AnnouncementCard): dialog.release-dialog > .release-card, back layer aware.
// Fires once per newly eligible invitation; never forces navigation (button is offered, closing keeps the learner where they are).
export function ShopUnlockNotice({adventureId,locale,unlocked,ready,onGoSanctuary,preview=false}:{adventureId:string;locale:string;unlocked:readonly ShopId[];ready:boolean;onGoSanctuary?:()=>void;preview?:boolean}){
 const {locale:ui}=useUi(),copy=ui==="en-GB"?{title:shopInviteAnnouncement.en,body:shopInviteAnnouncement.enBody,button:shopInviteAnnouncement.button.en}:{title:shopInviteAnnouncement.pt,body:shopInviteAnnouncement.ptBody,button:shopInviteAnnouncement.button.pt};
 const [queue,setQueue]=useState<ShopId[]>([]),[open,setOpen]=useState(false),dialog=useRef<HTMLDialogElement>(null);
 const sig=useMemo(()=>unlocked.join("|"),[unlocked]),key=shopInviteNoticeKey(adventureId,locale);
 useEffect(()=>{
  if(preview||!ready)return;
  let previous:string[]|null=null;
  try{previous=parseShopNoticeSnapshot(JSON.parse(localStorage.getItem(key)??"null"));}catch{previous=null;}
  const fresh=newShopOwners(previous,unlocked);
  try{localStorage.setItem(key,JSON.stringify(unlocked));}catch{/* optional */}
  if(fresh.length)setQueue(q=>[...q,...fresh.filter(x=>!q.includes(x))]);
 },[sig,ready,preview,key]);
 const head=queue[0];
 useEffect(()=>{if(!head)return;setOpen(true);setQueue(q=>q.slice(1));},[head]);
 useEffect(()=>{if(open&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[open]);
 function dismiss(){dialog.current?.close();setOpen(false);}
 useBackLayer(open?1:0,()=>{dismiss();return true;},100);
 function go(){dismiss();onGoSanctuary?.();}
 if(preview)return <div className="release-card" aria-label={copy.title}><span className="eyebrow">Lexorune</span><h2>{copy.title}</h2><p>{copy.body}</p><span className="hint">{copy.button}</span></div>;
 return open?<dialog ref={dialog} className="release-dialog" aria-labelledby="shop-unlock-heading" onCancel={e=>{e.preventDefault();dismiss();}}><div className="release-card"><span className="eyebrow">Lexorune</span><h2 id="shop-unlock-heading">{copy.title}</h2><p>{copy.body}</p><div className="audio-row">{onGoSanctuary&&<button type="button" onClick={go}>{copy.button}</button>}<button type="button" className="secondary" onClick={dismiss}>{ui==="en-GB"?"Not now":"Agora não"}</button></div></div></dialog>:null;
}
