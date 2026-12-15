import {useUi} from "./lib/i18n";
import {mediaSpeedLevel,nextMediaSpeed} from "./lib/media-speed";
import type {MediaSpeed} from "./lib/media-speed";
import {RuneIcon} from "./RuneIcon";
import "./media-speed.css";
export function MediaSpeedControl({rate,onChange,disabled=false}:{rate:MediaSpeed;onChange:(rate:MediaSpeed)=>void;disabled?:boolean}){
 const {locale}=useUi(),en=locale==="en-GB",level=mediaSpeedLevel(rate),next=nextMediaSpeed(rate);
 const describe=(r:MediaSpeed)=>r===1?(en?"Normal":"Normal"):r===.85?(en?"Medium":"Média"):(en?"Slow":"Lenta");
 const value=(r:MediaSpeed)=>(en?String(r):String(r).replace(".",","))+"×";
 const label=(en?"Playback speed: ":"Velocidade de reprodução: ")+describe(rate)+" ("+value(rate)+"). "+(en?"Next: ":"Próximo toque: ")+describe(next);
 return <button type="button" className="media-speed-control" data-speed-level={level} aria-label={label} title={label} disabled={disabled} onClick={()=>onChange(next)}><RuneIcon name={"speed-"+level}/><span className="media-speed-value" aria-hidden="true">{value(rate)}</span></button>;
}
