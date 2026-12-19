import {ReviewSeal} from "./MapNodeIcon";
import {useUi} from "./lib/i18n";
export function MapReviewButton({review,dueCount,knownCount=0,onReview}:{review:"pending"|"done"|"skipped";dueCount:number|null;knownCount?:number;onReview:(extra?:boolean)=>void}){
 const {locale}=useUi(),en=locale==="en-GB",pending=dueCount!==null&&dueCount>0,disabled=dueCount===null||!pending&&knownCount===0;
 const label=pending?(en?"Review now":"Revisar agora"):en?"Daily review":"Revisão diária";
 return <div className="map-review-overlay" data-pending={pending||undefined} data-no-page-swipe>
 <div className="round-action"><button type="button" className="round-button primary" aria-label={pending?label+" · "+dueCount:label} disabled={disabled} title={label} onClick={()=>onReview(review!=="pending"||!pending)}><ReviewSeal size={34}/>{pending&&<span className="round-badge" aria-hidden="true">{dueCount}</span>}</button></div>
 </div>;
}
