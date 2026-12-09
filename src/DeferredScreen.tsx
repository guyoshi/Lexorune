import {Component,Suspense} from "react";
import type {ReactNode} from "react";
import {useUi} from "./lib/i18n";
class ScreenBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}
export function DeferredScreen({children}:{children:ReactNode}){
 const {locale}=useUi(),en=locale==="en-GB";
 return <ScreenBoundary fallback={<div className="notice" role="alert"><p>{en?"Could not open this screen. Check your connection or reload the page.":"Não foi possível abrir esta tela. Verifique a conexão ou recarregue a página."}</p><button className="secondary" type="button" onClick={()=>window.location.reload()}>{en?"Reload page":"Recarregar página"}</button></div>}><Suspense fallback={<p className="notice" role="status">{en?"Opening…":"Abrindo…"}</p>}>{children}</Suspense></ScreenBoundary>;
}
