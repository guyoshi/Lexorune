import {defaultPreferences} from "./ai-exchange";
import type {Preferences} from "./ai-exchange";
import {cleanPersonalMemory} from "./personal-memory";
import {supabase} from "./supabase";
export type AccountMemory=Pick<Preferences,"interest"|"interest_detail"|"memory_questions_enabled"|"interest_question_state"|"interest_prompt_run_id"|"personal_memory"|"personalisation_consent"|"specific_question_asked">&{revision:number};
export function accountMemoryPatch(p:Preferences){
 if(!p.personalisation_consent)return {personalisation_consent:false,memory_questions_enabled:false,interest:null,interest_detail:null,personal_memory:{},specific_question_asked:false,interest_question_state:"unasked",interest_prompt_run_id:null};
 return {personalisation_consent:true,memory_questions_enabled:p.memory_questions_enabled,interest:p.interest,interest_detail:p.interest_detail,personal_memory:cleanPersonalMemory(p.personal_memory),specific_question_asked:!!p.specific_question_asked,interest_question_state:p.interest_question_state,interest_prompt_run_id:p.interest_prompt_run_id};
}
export function mergeAccountMemory(transport:Pick<Preferences,"transport"|"github_repository">,memory:AccountMemory|null):Preferences{
 return {...defaultPreferences,...transport,...(memory?.personalisation_consent?{interest:memory.interest,interest_detail:memory.interest_detail,memory_questions_enabled:memory.memory_questions_enabled,interest_question_state:memory.interest_question_state,interest_prompt_run_id:memory.interest_prompt_run_id,personal_memory:cleanPersonalMemory(memory.personal_memory),personalisation_consent:true,specific_question_asked:memory.specific_question_asked}:{}),share_interest:false};
}
export async function readAccountMemory(userId:string){
 if(!supabase)throw Error("memory unavailable");
 const r=await supabase.from("learner_personal_memory").select("revision,interest,interest_detail,memory_questions_enabled,interest_question_state,interest_prompt_run_id,personal_memory,personalisation_consent,specific_question_asked").eq("user_id",userId).maybeSingle();
 if(r.error)throw r.error;
 return r.data as unknown as AccountMemory|null;
}
export async function saveAccountMemory(userId:string,p:Preferences,revision:number|null){
 if(!supabase)throw Error("memory unavailable");
 const patch=accountMemoryPatch(p);
 const query=revision===null?supabase.from("learner_personal_memory").insert({user_id:userId,...patch}):supabase.from("learner_personal_memory").update(patch).eq("user_id",userId).eq("revision",revision);
 const r=await query.select("revision").single();
 if(r.error)throw r.error;
 return Number(r.data.revision);
}
