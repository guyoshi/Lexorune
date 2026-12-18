import {Component,lazy,Suspense} from "react";
import type {ReactNode} from "react";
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
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 useBackLayer(1,()=>{onClose();return true;},90);
 const fallback=<div className="notice" role="alert">{l("Não conseguimos abrir o postal. Você pode continuar a descoberta.","We couldn't open the postcard. You can continue the discovery.")}<button type="button" onClick={onContinue}>{l("Continuar a prática","Continue practising")}</button></div>;
 return <section className="optional-postcard"><header className="optional-discovery-heading"><button type="button" className="back-chevron" aria-label={l("Voltar à descoberta","Back to discovery")} onClick={onClose}><BackIcon/></button><h2>{l("Postal cultural","Cultural postcard")}</h2></header><PostcardBoundary fallback={fallback}><Suspense fallback={<div role="status">{l("Abrindo postal…","Opening postcard…")}</div>}><PostcardScreen slot={slot} variant={variant} onClose={onClose} onContinue={onContinue}/></Suspense></PostcardBoundary></section>;
}
