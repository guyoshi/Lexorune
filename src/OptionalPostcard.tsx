import {Component,lazy,Suspense,useState} from "react";
import type {ReactNode} from "react";
import {PostalFallback} from "./PostalFallback";
import {BackIcon} from "./BackIcon";
import {useUi} from "./lib/i18n";
import {useBackLayer} from "./lib/use-back-history";
const PostcardScreen=lazy(()=>import("./PostcardScreen").then(m=>({default:m.PostcardScreen})));
class PostcardBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}
// The back control is outside the lazy player, so loading or rendering errors never trap the learner.
export function OptionalPostcard({slot,variant,onClose,onContinue}:{slot:string;variant:string;onClose:()=>void;onContinue:()=>void}){
 const [attempt,setAttempt]=useState(0);
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 useBackLayer(1,()=>{onClose();return true;},90);
 const fallback=<PostalFallback slot={slot} variant={variant} onContinue={onContinue} onRetry={()=>setAttempt(x=>x+1)}/>;
 return <section className="optional-postcard"><header className="optional-discovery-heading"><button type="button" className="back-chevron" aria-label={l("Voltar à descoberta","Back to discovery")} onClick={onClose}><BackIcon/></button><h2>{l("Postal cultural","Cultural postcard")}</h2></header><PostcardBoundary key={attempt} fallback={fallback}><Suspense fallback={<div role="status">{l("Abrindo postal…","Opening postcard…")}</div>}><PostcardScreen slot={slot} variant={variant} onClose={onClose} onContinue={onContinue}/></Suspense></PostcardBoundary></section>;
}
