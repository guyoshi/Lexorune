import {recoveredDifficulties} from "./learning-recovery.ts";
import type {Recovery} from "./learning-recovery.ts";
import {deferredPriority,isSilent,silentEvent} from "./silent-mode.ts";
import {lexoRecognitionIds} from "./lexo-immersion";
import {buildJourneyContext} from "./journey-context";
import type {JourneyContext} from "./journey-context";
import {useEffect,useState} from "react";
import {supabase} from "./supabase";
import {parseRoute} from "./locale-route";
import type {RoutePhase} from "./locale-route";
import type {DueApproval} from "./study-session";
import type {Adventure} from "./onboarding";
import {loadLessonHistory,reviewCatalogueFor} from "./lesson-history";
import {lessonKey,planLessonReview} from "./review";
import {oralAvailable} from "./oral-review";
import {dailyRetentionKeys} from "./daily-retention";
import {sameLocalDay,dailyLessonCounts} from "./daily-journey";
import {guidedCompletionAt} from "./phase-steps";
import {earlyPhases,target} from "./early-island";
import type {TargetLocale} from "./early-island";
import type {PractisedPhrase} from "./lexo-lines";
export type JourneyOverview={route:RoutePhase[];approvals:DueApproval[];dueCount:number;knownCount:number;lastActivity:number|null;practised:PractisedPhrase[];immersionIds?:string[];completed:number;lastLessonAt?:string|null;lessonsToday?:number;extraCompleted?:string[];extraStudied?:string[];context:JourneyContext;recoveries?:Array<Recovery&{phrase:string}>};
export function useJourneyOverview(adventure:Adventure){const [data,setData]=useState<JourneyOverview|null>(null),[failed,setFailed]=useState(false);const [retry,setRetry]=useState(0),[silent,setSilent]=useState(()=>isSilent(adventure));
 useEffect(()=>{const refresh=()=>setSilent(isSilent(adventure));refresh();window.addEventListener(silentEvent,refresh);window.addEventListener("storage",refresh);return()=>{window.removeEventListener(silentEvent,refresh);window.removeEventListener("storage",refresh);};},[adventure.id,adventure.target_locale]);
 useEffect(()=>{let alive=true;setData(null);setFailed(false);const c=supabase;if(!c){setFailed(true);return;}void(async()=>{try{const [r,a,h,lastLesson]=await Promise.all([c.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}),c.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0"),loadLessonHistory(adventure),c.from("island_study_runs").select("phase_id,completed_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0").eq("mode","practice").not("completed_at","is",null).order("completed_at",{ascending:false})]);if(r.error||a.error)throw Error();const now=new Date(),counts=dailyLessonCounts(lastLesson.data??[],(h.practiceCompletions??[]).map(p=>({lessonId:p.lessonId,completedAt:guidedCompletionAt(adventure.id,adventure.target_locale,p.lessonId,p,+now)})),now),excluded=new Set(h.reviewAttempts.filter(e=>sameLocalDay(e.created_at,now)).map(lessonKey));const due=!counts.hasEarlierLesson?[]:planLessonReview(h.known,h.events,now,adventure.daily_minutes,h.seeds,oralAvailable()&&!silent,undefined,{dueOnly:true,exclude:excluded,priorityKeys:new Set([...dailyRetentionKeys((a.data??[]) as DueApproval[],h.known,h.reviewAttempts,now.getTime()),...deferredPriority(adventure,h.known)])});const catalogue=reviewCatalogueFor(adventure.target_locale as TargetLocale),seen=new Set<string>(),practised:PractisedPhrase[]=[];for(const e of [...h.events].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))){if(seen.has(e.item_id))continue;seen.add(e.item_id);const chunk=catalogue.get(e.item_id);if(chunk&&e.result==="correct"&&!e.error_kind)practised.push({id:e.item_id,phrase:target(chunk,adventure.target_locale as TargetLocale),practisedAt:e.created_at});}if(alive)setData({route:parseRoute(r.data),approvals:a.data as DueApproval[],dueCount:due.length,knownCount:h.known.length,lastActivity:h.lastActivity,practised:practised.slice(0,20),immersionIds:lexoRecognitionIds(h.events,now),completed:counts.completed,lastLessonAt:lastLesson.error?undefined:counts.lastLessonAt,lessonsToday:lastLesson.error?undefined:counts.lessonsToday,extraCompleted:h.extraCompleted,extraStudied:h.extraStudied,recoveries:h.revisedHistoryUnavailable?[]:recoveredDifficulties(h.events,h.reviewAttempts,h.known,now,h.seeds).flatMap(r=>{const chunk=catalogue.get(r.itemId);return chunk?[{...r,phrase:target(chunk,adventure.target_locale as TargetLocale)}]:[];}),context:buildJourneyContext(adventure.target_locale as TargetLocale,parseRoute(r.data),a.data as DueApproval[],h.known,h.events,due.length)});}catch{if(alive)setFailed(true);}})();return()=>{alive=false;};},[adventure.id,adventure.target_locale,adventure.daily_minutes,retry,silent]);return {data,failed,retry:()=>setRetry(x=>x+1)};}
export function dueRetention(approvals:readonly DueApproval[],now=Date.now()){return new Set(approvals.filter(a=>!a.retained_at&&Number.isFinite(Date.parse(a.transfer_at))&&now-Date.parse(a.transfer_at)>=86400000).map(a=>a.phase_id));}
