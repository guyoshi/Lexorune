import {useEffect,useState} from "react";
import {supabase} from "./supabase";
import {parseRoute} from "./locale-route";
import type {RoutePhase} from "./locale-route";
import type {DueApproval} from "./study-session";
import type {Adventure} from "./onboarding";
import {loadLessonHistory} from "./lesson-history";
import {lessonKey,planLessonReview} from "./review";
import {oralAvailable} from "./oral-review";
import {sameLocalDay} from "./daily-journey";
export type JourneyOverview={route:RoutePhase[];approvals:DueApproval[];dueCount:number;knownCount:number;lastActivity:number|null};
export function useJourneyOverview(adventure:Adventure){const [data,setData]=useState<JourneyOverview|null>(null),[failed,setFailed]=useState(false);const [retry,setRetry]=useState(0);
 useEffect(()=>{let alive=true;setData(null);setFailed(false);const c=supabase;if(!c){setFailed(true);return;}void(async()=>{try{const [r,a,h]=await Promise.all([c.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}),c.from("locale_phase_approvals").select("phase_id,transfer_at,retained_at").eq("adventure_id",adventure.id).eq("target_locale",adventure.target_locale).eq("route_version","0.1.0"),loadLessonHistory(adventure)]);if(r.error||a.error)throw Error();const now=new Date(),excluded=new Set(h.reviewAttempts.filter(e=>sameLocalDay(e.created_at,now)).map(lessonKey));const due=planLessonReview(h.known,h.events,now,adventure.daily_minutes,h.seeds,oralAvailable(),undefined,{dueOnly:true,exclude:excluded});if(alive)setData({route:parseRoute(r.data),approvals:a.data as DueApproval[],dueCount:due.length,knownCount:h.known.length,lastActivity:h.lastActivity});}catch{if(alive)setFailed(true);}})();return()=>{alive=false;};},[adventure.id,adventure.target_locale,adventure.daily_minutes,retry]);return {data,failed,retry:()=>setRetry(x=>x+1)};}
export function dueRetention(approvals:readonly DueApproval[],now=Date.now()){return new Set(approvals.filter(a=>!a.retained_at&&Number.isFinite(Date.parse(a.transfer_at))&&now-Date.parse(a.transfer_at)>=86400000).map(a=>a.phase_id));}
