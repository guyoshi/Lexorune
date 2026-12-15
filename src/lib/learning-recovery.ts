import {mistakeEpisodes,lessonKey} from "./review.ts";
import type {LessonEvent,LegacySeed,LessonModality} from "./review.ts";
export type Recovery={id:string;itemId:string;modality:LessonModality;errors:number;lastErrorAt:number;recoveredAt:number};
// Existing episode rules require two clean delayed retests. Restrict messages to
// repeated real mistakes, and to retests in the recorded review history itself.
export function recoveredDifficulties(events:readonly LessonEvent[],reviewAttempts:readonly LessonEvent[],known:readonly string[],now:Date,seeds:readonly LegacySeed[]=[]):Recovery[]{
 const episodes=mistakeEpisodes(events,now,seeds),allowed=new Set(known),out:Recovery[]=[];
 for(const [key,e] of episodes){if(e.active||e.occurrences<2||e.successfulRetests<2||now.getTime()-e.lastRetestAt>7*86400000)continue;
  const matching=events.find(x=>lessonKey(x)===key);if(!matching||!allowed.has(matching.item_id))continue;
  const clean=[...new Map(reviewAttempts.filter(r=>lessonKey(r)===key&&r.result==="correct"&&!r.error_kind&&!r.grammar_error&&Date.parse(r.created_at)>e.lastErrorAt&&Date.parse(r.created_at)<=e.lastRetestAt).map(r=>[r.id,r])).values()].map(r=>Date.parse(r.created_at)).sort((a,b)=>a-b);
  if(clean.length<2||clean[clean.length-1]-clean[0]<86400000)continue;
  out.push({id:key+":"+e.lastErrorAt,itemId:matching.item_id,modality:matching.modality,errors:e.occurrences,lastErrorAt:e.lastErrorAt,recoveredAt:e.lastRetestAt});
 }
 return out.sort((a,b)=>b.recoveredAt-a.recoveredAt||a.id.localeCompare(b.id));
}
export function recoveryMessage(r:Recovery,phrase:string,en:boolean){const modes={writing:["na escrita","in writing"],recognition:["no reconhecimento","in recognition"],listening:["na escuta","in listening"],speaking:["na recuperação oral","in spoken recall"]};return en?`Remember “${phrase}”? You had trouble ${modes[r.modality][1]}, but you've now answered correctly in reviews at least a day apart. Look at that progress!`:`Lembra de “${phrase}”? Você teve dificuldade ${modes[r.modality][0]}, mas já acertou em revisões separadas por pelo menos um dia. Olha só seu progresso!`;}
export const recoverySeenKey=(id:string,locale:string)=>"lexorune:recovery:v1:"+id+":"+locale;
export function claimRecovery(key:string,rows:readonly Recovery[],now:Date):Recovery|null{
 try{const prior=JSON.parse(localStorage.getItem(key)??"null") as {last:number;ids:string[]}|null;if(prior&&now.getTime()-prior.last<7*86400000)return null;
 const ids=Array.isArray(prior?.ids)?prior.ids:[],r=rows.find(x=>!ids.includes(x.id));if(!r)return null;
 localStorage.setItem(key,JSON.stringify({last:now.getTime(),ids:[...ids,r.id].slice(-200)}));return r;
 }catch{return null;}
}
