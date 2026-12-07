import {RuneIcon} from "./RuneIcon";
// Round icon button with a short caption underneath, used for map and bag actions. Optional count badge.
export function RoundAction({icon,label,onClick,tone="primary",badge}:{icon:string;label:string;onClick:()=>void;tone?:"primary"|"secondary";badge?:number}){
 return <div className="round-action"><button type="button" className={"round-button "+tone} aria-label={badge===undefined?label:label+" · "+badge} onClick={onClick}><RuneIcon name={icon}/>{badge!==undefined&&<span className="round-badge" aria-hidden="true">{badge}</span>}</button><span className="round-caption" aria-hidden="true">{label}</span></div>;
}
