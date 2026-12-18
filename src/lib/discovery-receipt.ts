import {supabase} from "./supabase";
export async function saveDiscoveryRecognition(adventureId:string,variant:string,itemId:string,uuidVersion:4|8=4){
 if(!supabase)throw Error("offline");
 const bytes=new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode("lexorune:extra:first:"+adventureId+":"+itemId)));
 bytes[6]=(bytes[6]&15)|(uuidVersion<<4);bytes[8]=(bytes[8]&63)|128;
 const hex=[...bytes.slice(0,16)].map(b=>b.toString(16).padStart(2,"0")).join("");
 const id=hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
 const payload={id,adventure_id:adventureId,target_locale:variant,route_version:"0.1.0",item_id:itemId,modality:"recognition",result:"correct"};
 let receipt=await supabase.from("lesson_review_attempts").insert(payload).select("id,item_id,result").single();
 if(receipt.error)receipt=await supabase.from("lesson_review_attempts").select("id,item_id,result").eq("id",id).single();
 if(receipt.error||receipt.data?.id!==id||receipt.data.item_id!==itemId||receipt.data.result!=="correct")throw Error("receipt");
}
