import {RuneIcon} from "./RuneIcon";
// Permission is already verified for the current authenticated LearnerApp session.
// This display-only entry never requests privileges or authorises server operations.
export function StudioEntry({onOpen,allowed=false,menu=false}:{onOpen:()=>void;allowed?:boolean;menu?:boolean}){
 return allowed?<button type="button" role={menu?"menuitem":undefined} className="secondary settings-item" onClick={onOpen}><RuneIcon name="shield"/>Lexorune Studio</button>:null;
}
