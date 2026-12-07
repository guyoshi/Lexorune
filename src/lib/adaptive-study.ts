// Server supplies the plan. Client never chooses which required activity to skip.
export function orderedActivities<T>(bank:readonly T[],order:readonly number[]|null,total:number):T[]{
 if(order===null){if(bank.length!==total)throw Error("fixed plan mismatch");return [...bank];}
 if(!Array.isArray(order)||order.length!==total||order.some(i=>!Number.isInteger(i)||i<0||i>=bank.length))throw Error("invalid activity plan");
 return order.map(i=>bank[i]);
}
export function stableChoices<T extends {id:string}>(options:readonly T[],seed:string):T[]{
 const hash=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
 return [...options].sort((a,b)=>hash(seed+":"+a.id)-hash(seed+":"+b.id)||a.id.localeCompare(b.id));
}
import type {GrammarError} from "./review";
export type FeedbackReceipt={step_id:string;result:"correct"|"incorrect"|"ungraded";feedback_note:"spelling"|null;corrected_form:string|null;grammar_error?:GrammarError|null};
export function feedbackState(r:FeedbackReceipt):"correct"|"note"|"incorrect"|"ungraded"{return r.result==="correct"&&r.feedback_note==="spelling"?"note":r.result;}
