import {ApplicationScene} from "./ApplicationScene";
import {RuneIcon} from "./RuneIcon";
import {useUi} from "./lib/i18n";
import {situationalCueLabel} from "./lib/situational-context";
import type {SituationalCue} from "./lib/situational-context";
export function SituationalCueChip({cue}:{cue:SituationalCue}){
 const {locale}=useUi();
 return <span className="situational-cue"><span className="situational-cue-icons" aria-hidden="true">{cue.hour&&<RuneIcon name={cue.night?"moon":"sun"}/>}<RuneIcon name={cue.action==="meet"?"user":cue.action==="wish"?"heart":cue.action==="night"?"repeat":cue.action==="leave"?"exit":"back"}/></span>{cue.hour&&<RuneIcon name="clock"/>}<span>{situationalCueLabel(cue,locale)}</span></span>;
}
export function SituationalContextCue({cue}:{cue:SituationalCue}){
 return <div className="situational-context"><ApplicationScene id={cue.scene}/><SituationalCueChip cue={cue}/></div>;
}
