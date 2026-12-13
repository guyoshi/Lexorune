import {useUi} from "./lib/i18n";
import {mediaSpeeds,mediaSpeed} from "./lib/media-speed";
import type {MediaSpeed} from "./lib/media-speed";
import "./media-speed.css";
export function MediaSpeedControl({rate,onChange,disabled=false}:{rate:MediaSpeed;onChange:(rate:MediaSpeed)=>void;disabled?:boolean}){
 const {locale}=useUi(),label=locale==="en-GB"?"Playback speed":"Velocidade de reprodução";
 return <select className="media-speed-control" aria-label={label} title={label} value={rate} disabled={disabled} onChange={e=>onChange(mediaSpeed(Number(e.target.value)))}>{mediaSpeeds.map(n=><option key={n} value={n}>{n===1?"1×":(locale==="en-GB"?String(n):String(n).replace(".",","))+"×"}</option>)}</select>;
}
