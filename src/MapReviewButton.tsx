import {RoundAction} from "./RoundAction";
import {useUi} from "./lib/i18n";
export function MapReviewButton({review,dueCount,knownCount=0,onReview}:{review:"pending"|"done"|"skipped";dueCount:number|null;knownCount?:number;onReview:(extra?:boolean)=>void}){
 const {locale}=useUi(),en=locale==="en-GB",pending=dueCount!==null&&dueCount>0,disabled=dueCount===null||!pending&&knownCount===0;
 const label=pending?(en?"Review now":"Revisar agora"):en?"Daily review":"Revisão diária";
 return <div className="map-review-overlay" data-pending={pending||undefined} data-no-page-swipe>
 <RoundAction icon="reviewagain" label={label} badge={pending?dueCount:undefined} hideCaption disabled={disabled} onClick={()=>onReview(review!=="pending"||!pending)}/>
 </div>;
}
