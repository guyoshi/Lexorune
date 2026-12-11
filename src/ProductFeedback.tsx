import {useEffect,useState} from "react";
import {useUi} from "./lib/i18n";
import {useFeedbackAvailable} from "./lib/feedback";
import {FeedbackSheet,LessonRating} from "./FeedbackSheet";
/** Settings link: opens the shared feedback sheet. */
export function ProductFeedback({phase,variant,lesson=false}:{phase?:string;variant?:string;lesson?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [available,setAvailable]=useState(false),[open,setOpen]=useState(false);
 useEffect(()=>useFeedbackAvailable(setAvailable),[]);
 if(!available)return null;
 return <div className="product-feedback" data-no-page-swipe>{lesson&&<LessonRating phase={phase} variant={variant}/>}{!lesson&&<button type="button" className="product-feedback-link" onClick={()=>setOpen(true)}>{l("Enviar feedback","Send feedback")}</button>}{open&&<FeedbackSheet context={phase?"lesson":"settings"} phase={phase} variant={variant} onClose={()=>setOpen(false)}/>}</div>;
}
