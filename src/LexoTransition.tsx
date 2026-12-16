import {createContext,useCallback,useContext,useLayoutEffect,useState} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
import {reducedMotion} from "./lib/performance";
type Register=()=>()=>void;
const LoadingContext=createContext<Register|null>(null);
type Phase="loading"|"fading"|"ready";
function Splash({phase="loading",intro=true}:{phase?:Phase;intro?:boolean}){
 const {locale}=useUi();
 return <div className="lexo-transition-overlay" data-phase={phase} role="status" aria-live="polite">
 <div className="lexo-transition-character"><img src="/mascot/lexo-head-happy.webp" alt="" width="128" height="128" draggable={false}/>{intro&&<p>{locale==="en-GB"?"I'm getting everything ready…":"Estou preparando tudo…"}</p>}<span className="lexo-dots" aria-hidden="true"><i/><i/><i/></span></div>
 </div>;
}
// One persistent overlay for authentication, profile, lazy screen and server readiness.
// The short handoff window prevents flashing between consecutive loading states.
export function LexoTransitionProvider({children}:{children:ReactNode}){
 const [pending,setPending]=useState(0),[phase,setPhase]=useState<Phase>("loading"),[booted,setBooted]=useState(false);
 useLayoutEffect(()=>{if(phase==="ready")setBooted(true);},[phase]);
 const register=useCallback<Register>(()=>{let registered=true;setPending(n=>n+1);return()=>{if(registered){registered=false;setPending(n=>Math.max(0,n-1));}};},[]);
 useLayoutEffect(()=>{document.getElementById("lexo-boot")?.remove();},[]);
 useLayoutEffect(()=>{
  if(pending>0){setPhase("loading");return;}
  let finish:ReturnType<typeof setTimeout>|undefined;
  const handoff=setTimeout(()=>{
   if(reducedMotion()){setPhase("ready");return;}
   setPhase("fading");finish=setTimeout(()=>setPhase("ready"),320);
  },80);
  return()=>{clearTimeout(handoff);if(finish!==undefined)clearTimeout(finish);};
 },[pending]);
 return <LoadingContext.Provider value={register}><div className="lexo-transition-content" inert={phase!=="ready"}>{children}</div>{phase!=="ready"&&<Splash phase={phase} intro={!booted}/>}</LoadingContext.Provider>;
}
// Outside the production provider (isolated test harnesses), use the same visual.
export function LexoLoading(){
 const register=useContext(LoadingContext);
 useLayoutEffect(()=>register?.(),[register]);
 return register?null:<Splash/>;
}
