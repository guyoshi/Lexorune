import {perfLite} from "./lib/performance";
import {useUi} from "./lib/i18n";
import {useEffect,useRef} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {gameMix,prepareGameSounds,sfxEnabled} from "./lib/sfx";
export default function MercadoEncantado({item,active,onStart,onEnd,onResults,onFinish,onAbort,onExit}:GameEngineProps){
 const {locale}=useUi();
 const frame=useRef<HTMLIFrameElement>(null),callbacks=useRef({active,onStart,onEnd,onResults,onFinish,onAbort,onExit});callbacks.current={active,onStart,onEnd,onResults,onFinish,onAbort,onExit};
 useEffect(()=>{prepareGameSounds();const receive=(event:MessageEvent)=>{if(event.source!==frame.current?.contentWindow||!["null",window.location.origin].includes(event.origin)||event.data?.type!=="lexorune-market-v1")return;const c=callbacks.current;if(!c.active)return;switch(event.data.event){case "abort":c.onAbort?.();break;case "start":c.onStart();break;case "end":c.onEnd();break;case "results":c.onResults();c.onFinish();break;case "exit":c.onExit?.();break;}};window.addEventListener("message",receive);return()=>window.removeEventListener("message",receive);},[]);
 if(!active)return null;
 return <iframe ref={frame} className="market-game-frame" title={locale==="en-GB"?"Enchanted Market":"Mercado Encantado"} sandbox="allow-scripts" allow="autoplay" src={"/collections/games/mercado-encantado/index.html?target="+item.locale+"&fx="+(sfxEnabled()?gameMix().effectsVolume:0)+"&music="+(gameMix().musicEnabled?"1":"0")+(perfLite()?"&lite=1":"")+(locale==="en-GB"?"&ui=en":"")}/>;
}
