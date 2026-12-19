import {supabase} from "./supabase";
export const feedbackCategories=["suggestion","bug","exercise","grading","praise","other"] as const;
export type FeedbackCategory=typeof feedbackCategories[number];
// Nomes de ícone da biblioteca (face-1..face-5), nunca emoji de UI.
export const feedbackFaces=["face-1","face-2","face-3","face-4","face-5"] as const;
let availability:Promise<boolean>|null=null;
/** One availability check per page load; the buttons stay hidden until the server confirms the pilot is on. */
export function feedbackAvailable():Promise<boolean>{
 if(!supabase)return Promise.resolve(false);
 availability??=Promise.resolve(supabase.rpc("lexorune_feedback_available")).then(r=>!r.error&&r.data===true).catch(()=>false);
 return availability;
}
export type FeedbackInput={id:string;category:FeedbackCategory;message:string;rating?:number|null;phase?:string|null;variant?:string|null;context?:string|null};
export async function sendFeedback(i:FeedbackInput):Promise<boolean>{
 if(!supabase)return false;
 const r=await supabase.rpc("lexorune_send_feedback",{p_id:i.id,p_category:i.category,p_message:i.message.trim(),p_phase:i.phase??null,p_variant:i.variant??null,p_context:i.context??null,p_rating:i.rating??null});
 return !r.error&&r.data===true;
}
export function useFeedbackAvailable(setter:(v:boolean)=>void){let alive=true;void feedbackAvailable().then(v=>{if(alive)setter(v);});return()=>{alive=false;};}

import type {ContentReport} from "./content-report";
export async function sendContentReport(id:string,data:ContentReport,message:string):Promise<boolean>{if(!supabase)return false;const r=await supabase.rpc("lexorune_send_content_report",{p_id:id,p_data:data,p_message:message.trim()});return !r.error&&r.data===true;}
