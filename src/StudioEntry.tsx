import {useEffect,useState} from "react";
import {supabase} from "./lib/supabase";
import {checkStudioAccess} from "./lib/studio-access";
import {RuneIcon} from "./RuneIcon";
export function StudioEntry({onOpen,menu=false}:{onOpen:()=>void;menu?:boolean}){
 const [allowed,setAllowed]=useState(false);
 useEffect(()=>{let alive=true;if(supabase)void checkStudioAccess().then(r=>{if(alive&&r==="allowed")setAllowed(true);}).catch(()=>{});return()=>{alive=false;};},[]);
 return allowed?<button type="button" role={menu?"menuitem":undefined} className="secondary settings-item" onClick={onOpen}><RuneIcon name="shield"/>Lexorune Studio</button>:null;
}
