import {Icon} from "./Icon";
/** Standard back chevron used by every screen (same shape as the Lexoville back button). */
export function BackIcon({size=28}:{size?:number}){return <span className="back-icon" aria-hidden="true"><Icon name="chevronback" size={size} strokeWidth={3.2}/></span>;}
