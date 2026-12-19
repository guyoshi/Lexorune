import {RuneIcon} from "./RuneIcon";
import type {ReactNode} from "react";
import {RuneCompanion} from "./RuneCompanion";
import "./lesson-guidance.css";
// The bubble is in normal flow; success fades without moving nearby controls.
export function LexoAudioFeedback({kind,children,temporary=false}:{kind:"correct"|"incorrect"|"note"|"unassessed";children:ReactNode;temporary?:boolean}){
 return <div className="lexo-audio-feedback" data-result={kind} data-temporary={temporary} role="status" aria-atomic="true"><RuneCompanion showName={false} face={kind==="correct"?"excited":"thinking"} mood={kind==="correct"?"encourage":"guide"}>{kind==="correct"&&<span className="lexo-feedback-mark" aria-hidden="true"><RuneIcon name="check"/></span>}{children}</RuneCompanion></div>;
}
