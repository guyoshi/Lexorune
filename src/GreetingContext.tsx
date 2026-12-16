import {ApplicationScene} from "./ApplicationScene";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import {greetingCueLabel} from "./lib/worlds/island/greeting-context";
import type {ContextCue} from "./lib/worlds/island/greeting-context";
export function GreetingCue({cue}:{cue:ContextCue}){
 const {locale}=useUi();
 return <span className="greeting-cue"><span className="greeting-cue-icons" aria-hidden="true">{cue.hour&&<RuneIcon name={cue.night?"moon":"sun"}/>}<RuneIcon name={cue.action==="meet"?"user":cue.action==="wish"?"heart":cue.action==="night"?"repeat":cue.action==="leave"?"exit":"back"}/></span>{cue.hour&&<RuneIcon name="clock"/>}<span>{greetingCueLabel(cue,locale)}</span></span>;
}
export function GreetingContext({cue}:{cue:ContextCue}){
 return <div className="greeting-context"><ApplicationScene id={cue.scene}/><GreetingCue cue={cue}/></div>;
}
