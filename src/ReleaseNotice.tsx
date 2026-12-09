import {useBackLayer} from "./lib/use-back-history";
import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {appVersion} from "./brand";
import catalogue from "./release-announcements.json";
import {announcementForVersion} from "./lib/release-announcements";
import type {Announcement} from "./lib/release-announcements";
const active=announcementForVersion(catalogue.releases,appVersion);
export function AnnouncementCard({notice,onDismiss,preview=false}:{notice:Announcement;onDismiss?:()=>void;preview?:boolean}){
 const {locale}=useUi(),copy=locale==="en-GB"?notice.en:notice.pt;
 return <div className="release-card">{notice.image&&<img src={notice.image} alt="" onError={e=>{e.currentTarget.hidden=true;}}/>}<span className="eyebrow">Lexorune · v{notice.version}</span><h2 id={preview?undefined:"release-heading"}>{copy.title}</h2><p>{copy.body}</p>{copy.highlights.length>0&&<ul>{copy.highlights.map((x,i)=><li key={i}>{x}</li>)}</ul>}{preview?<span className="hint">{copy.button}</span>:<button type="button" onClick={onDismiss}>{copy.button}</button>}</div>;
}
export function ReleaseNotice({userId}:{userId:string}){
 const [open,setOpen]=useState(false),dialog=useRef<HTMLDialogElement>(null);
 const key=active?"lexorune:release-seen:"+userId+":"+active.version:"";
 useEffect(()=>{let alive=true;if(!active||!supabase)return;
  try{if(localStorage.getItem(key)==="1")return;}catch{}
  const client=supabase;void Promise.resolve(client.from("release_notice_seen").select("version").eq("user_id",userId).eq("version",active.version).maybeSingle()).then(r=>{if(alive&&!r.error&&!r.data)setOpen(true);}).catch(()=>{});
  return()=>{alive=false;};
 },[userId,key]);
 useEffect(()=>{if(open&&dialog.current&&!dialog.current.open)dialog.current.showModal();},[open]);
 function dismiss(){if(!active)return;try{localStorage.setItem(key,"1");}catch{}dialog.current?.close();setOpen(false);if(supabase)void Promise.resolve(supabase.from("release_notice_seen").insert({user_id:userId,version:active.version})).then(()=>{}).catch(()=>{});}
 useBackLayer(active&&open?1:0,()=>{dismiss();return true;},100);
 return active&&open?<dialog ref={dialog} className="release-dialog" aria-labelledby="release-heading" onCancel={e=>{e.preventDefault();dismiss();}}><AnnouncementCard notice={active} onDismiss={dismiss}/></dialog>:null;
}
