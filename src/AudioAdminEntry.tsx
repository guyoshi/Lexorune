import {useEffect,useState} from "react";
import {supabase} from "./lib/supabase";
import {useUi} from "./lib/i18n";
export function AudioAdminEntry({onOpen}:{onOpen:()=>void}){
 const [admin,setAdmin]=useState(false);const {locale}=useUi();
 useEffect(()=>{let alive=true;if(supabase)void supabase.functions.invoke("course-audio",{body:{action:"plan"}}).then(r=>{if(alive&&!r.error&&r.data?.admin===true)setAdmin(true);}).catch(()=>{});return()=>{alive=false;};},[]);
 return admin?<button className="secondary" onClick={onOpen}>{locale==="en-GB"?"Audio administration":"Administração de áudio"}</button>:null;
}
