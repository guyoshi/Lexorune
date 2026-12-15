import {createCourseAudioPlayer} from "./lib/course-audio";
import {marketCue} from "./lib/collections/game-audio";
import {perfLite} from "./lib/performance";
import {useUi} from "./lib/i18n";
import {useEffect,useRef} from "react";
import type {GameEngineProps} from "./lib/collections/game-engines";
import {gameMix,prepareGameSounds,sfxEnabled} from "./lib/sfx";
export default function MercadoEncantado({item,active,onStart,onEnd,onResults,onFinish,onAbort,onExit}:GameEngineProps){
 const {locale}=useUi();
 const player=useRef<ReturnType<typeof createCourseAudioPlayer>|null>(null);
 const frame=useRef<HTMLIFrameElement>(null),callbacks=useRef({active,onStart,onEnd,onResults,onFinish,onAbort,onExit});callbacks.current={active,onStart,onEnd,onResults,onFinish,onAbort,onExit};
 useEffect(()=>{prepareGameSounds();const receive=(event:MessageEvent)=>{if(event.source!==frame.current?.contentWindow||!["null",window.location.origin].includes(event.origin)||event.data?.type!=="lexorune-market-v1")return;const c=callbacks.current;if(!c.active)return;switch(event.data.event){case "speak":{const cue=marketCue(event.data.need,event.data.portrait,item.locale,item.id.includes("-phase2-")?2:1);if(cue){player.current??=createCourseAudioPlayer();player.current.play(cue.text,item.locale,()=>{},1,cue.voiceRole);}break;}case "stopSpeech":player.current?.stop();break;case "abort":player.current?.stop();c.onAbort?.();break;case "start":c.onStart();break;case "end":player.current?.stop();c.onEnd();break;case "results":player.current?.stop();c.onResults();c.onFinish();break;case "exit":player.current?.stop();c.onExit?.();break;}};window.addEventListener("message",receive);return()=>{window.removeEventListener("message",receive);player.current?.stop();};},[item.id,item.locale]);
 useEffect(()=>{if(!active)player.current?.stop();},[active]);
 if(!active)return null;
 return <iframe ref={frame} className="market-game-frame" title={item.title} sandbox="allow-scripts" allow="autoplay" src={"/collections/games/mercado-encantado/index.html?target="+item.locale+"&fx="+(sfxEnabled()?gameMix().effectsVolume:0)+"&music="+(gameMix().musicEnabled?"1":"0")+(perfLite()?"&lite=1":"")+(item.id.includes("-phase2-")?"&phase=2":"")+(locale==="en-GB"?"&ui=en":"")}/>;
}
