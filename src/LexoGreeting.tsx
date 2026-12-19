import {goalProgress,claimLivingMessage} from "./lib/living-learning-recommendations";
import {claimRecovery,recoveryMessage,recoverySeenKey} from "./lib/learning-recovery";
import {authoredLexoLine} from "./lib/lexo-fixed-audio";
import {LexoFixedVoice} from "./LexoFixedVoice";
import {personalActivityLines,localActivityFragment} from "./lib/personal-activity";
import type {ActivityFragment} from "./lib/personal-activity";
import {eraLines} from "./lib/lexo-era-references";
import {supabase} from "./lib/supabase";
import {Tip} from "./Tip";
import {addressLearner} from "./lib/learner-voice";
import {useEffect,useState} from "react";
import type {ReactNode} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import type {JourneyOverview} from "./lib/journey-overview";
import {useUi} from "./lib/i18n";
import {countryCode} from "./lib/countries";
import {useExchangePreferences} from "./ExchangePreferences";
import {readLineState,saveLineState,selectLine,readImportedLines} from "./lib/lexo-lines";
import type {LexoLine,LexoContext} from "./lib/lexo-lines";
import {firstDayGoal} from "./lib/daily-journey";
import {goalLexoLine} from "./lib/goal-context";
import {RuneCompanion} from "./RuneCompanion";
import {LexoLoading} from "./LexoTransition";
import {synchroniseGreeting} from "./lib/lexo-sync";
export function LexoGreeting({profile,adventure,data,worldId,owner=false,action,onChat}:{onChat?:()=>void;action?:ReactNode;profile:Profile;adventure:Adventure;data:JourneyOverview|null;worldId?:string;owner?:boolean}){
 const {locale}=useUi(),{prefs,ready,error,memoryError,revision}=useExchangePreferences(adventure),[line,setLine]=useState<LexoLine|null>(null),[date,setDate]=useState(()=>new Date());
 const [goalRecognition,setGoalRecognition]=useState<{scope:string;message:string}|null>(null);
 const [recovery,setRecovery]=useState<{scope:string;message:string}|null>(null);
 const scope=adventure.id+":"+adventure.target_locale,day=date.toDateString(),interest=ready&&prefs.personalisation_consent?prefs.interest:null,interestDetail=ready&&prefs.personalisation_consent?prefs.interest_detail:null;
 const [slotCache,setSlotCache]=useState<{user:string;revision:number;rows:ActivityFragment[]}|null>(null);
 const consent=ready&&!error&&!memoryError&&!!prefs.personalisation_consent;
 const slotsPending=consent&&revision!==null&&!!supabase&&!(slotCache?.user===adventure.user_id&&slotCache.revision===revision);
 useEffect(()=>{let alive=true;if(!consent||revision===null||!supabase)return;const user=adventure.user_id,finish=(rows:ActivityFragment[])=>{if(alive){alive=false;clearTimeout(timer);setSlotCache({user,revision,rows});}};const timer=setTimeout(()=>finish([]),8000);void Promise.resolve(supabase.from("learner_personal_slots").select("fact,locale,fragment,fact_revision").eq("user_id",user).eq("fact_revision",revision)).then(r=>finish(r.error?[]:(r.data??[]) as ActivityFragment[])).catch(()=>finish([]));return()=>{alive=false;clearTimeout(timer);};},[consent,revision,adventure.user_id]);
 const specific=prefs.personal_memory?.interests;
 const activities=personalActivityLines({consent,revision,interests:specific,ui:locale,target:adventure.target_locale,cache:slotCache?.user===adventure.user_id&&slotCache.revision===revision?slotCache.rows:[]});
 const eraInterest=interest??(specific?.split("; ").some(f=>localActivityFragment(f,"pt-BR")==="ouvir música")?"music":specific?.split("; ").some(f=>localActivityFragment(f,"pt-BR")==="estudar")?"study":null);
 const personalLines=[...activities,...eraLines(profile.birth_date,consent,eraInterest,locale,adventure.target_locale,date)];
 const personalKey=JSON.stringify(personalLines.map(x=>[x.id,x.text,x.targetText]));
 const ctx:LexoContext={worldId,dueCount:firstDayGoal(data?.completed,data?.lessonsToday)?0:data?.dueCount??0,locale,country:countryCode(profile.residence_country||profile.origin_country),birthDate:profile.birth_date,interest,interestDetail,practised:data?.practised??[],completed:data?.completed??0,target:adventure.target_locale,immersionIds:data?.immersionIds??[],personalLines};
 useEffect(()=>{const refresh=()=>setDate(new Date());const t=setInterval(refresh,60000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{clearInterval(t);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};},[]);
 // The first visible line is chosen only once its real context is available.
 // A failed request may use a final local line, never a provisional one.
 useEffect(()=>{if((!ready&&!error)||slotsPending)return;
  let alive=true,sequence=0,timer:ReturnType<typeof setTimeout>|undefined;
  const local=(fallback=false)=>{const key=fallback?scope+":fallback":scope;const imports=fallback?[]:readImportedLines(scope,locale).filter(x=>x.category!=="interest"||consent);const picked=selectLine(ctx,date,scope,readLineState(key,locale),imports);saveLineState(key,locale,picked.state);if(alive)setLine(picked.line);};
  if(!data||error){local(true);return;}
  const sync=()=>{const seq=++sequence;if(timer!==undefined)clearTimeout(timer);let settled=false;const finish=(next?:LexoLine)=>{if(!alive||seq!==sequence||settled)return;settled=true;if(timer!==undefined)clearTimeout(timer);if(next)setLine(next);else local();};timer=setTimeout(()=>finish(),8000);void synchroniseGreeting(adventure,ctx,new Date(),consent,owner&&ready&&!error).then(next=>finish(next)).catch(()=>finish());};
  sync();window.addEventListener("focus",sync);return()=>{alive=false;if(timer!==undefined)clearTimeout(timer);window.removeEventListener("focus",sync);};
 },[scope,worldId,locale,day,owner,profile.birth_date,profile.residence_country,profile.origin_country,interest,interestDetail,consent,ready,error,slotsPending,data?.completed,data?.lessonsToday,data?.dueCount,data?.practised.map(x=>x.id+":"+x.practisedAt).join(","),data?.immersionIds?.join(","),personalKey]);
 // Keep language discoveries, immersion, important occasions and owner controls intact.
 // Only compact long ordinary greetings on small screens; the original remains one tap away.
 useEffect(()=>{if(!data?.recoveries?.length||!line||["birthday","holiday","discovery"].includes(line.category))return;const row=claimRecovery(recoverySeenKey(adventure.id,adventure.target_locale),data.recoveries,new Date());if(row){const item=data.recoveries.find(x=>x.id===row.id);if(item)setRecovery({scope:scope+":"+locale+":"+day,message:recoveryMessage(row,item.phrase,locale==="en-GB")});}},[scope,locale,day,line?.category,data?.recoveries?.map(r=>r.id).join(",")]);
 useEffect(()=>{if(!data||!line||line.immersion||line.phrase||["birthday","holiday","discovery"].includes(line.category)||recovery?.scope===scope+":"+locale+":"+day)return;const milestone=goalProgress(adventure.goal,data.route,data.approvals,date);if(milestone&&claimLivingMessage(scope,"goal:"+milestone.id,date))setGoalRecognition({scope:scope+":"+locale+":"+day,message:milestone.message[locale==="en-GB"?1:0]});},[scope,locale,day,adventure.goal,data?.approvals,line?.id,recovery?.scope]);
 if(!line)return <LexoLoading/>;
 const goalLine=data&&data.completed===0?goalLexoLine(adventure.goal,adventure.goal_detail,locale):null;
 if(recovery?.scope===scope+":"+locale+":"+day&&!["birthday","holiday","discovery"].includes(line?.category??""))return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy" say={recovery.message}/>;
 if(goalRecognition?.scope===scope+":"+locale+":"+day&&line&&!line.immersion&&!line.phrase&&!["birthday","holiday","discovery"].includes(line.category))return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy" say={goalRecognition.message}/>;
 if(goalLine&&!line?.immersion&&!line?.phrase&&!["birthday","holiday","discovery"].includes(line?.category??""))return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy" say={addressLearner(goalLine+".",profile.display_name)}/>;
 if(line?.id.startsWith("personal:")&&!personalLines.some(x=>x.id===line.id&&x.text===line.text))return <RuneCompanion action={action} say={addressLearner(locale==="en-GB"?"Ready to explore?":"Vamos explorar?",profile.display_name)}/>;
 if(line?.personalTargetText)return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy"><p>{addressLearner(line.text,profile.display_name,date.getDate()%3===0)} {line.personalTargetText!==line.text&&<Tip label={locale==="en-GB"?"In your target language":"No idioma estudado"}><span lang={adventure.target_locale}>{line.personalTargetText}</span></Tip>}</p></RuneCompanion>;
 if(line&&!line.phrase&&!line.immersion&&!["birthday","holiday","discovery"].includes(line.category)&&line.text.length>100){
  const message=addressLearner(line.text,profile.display_name,date.getDate()%3===0);
  return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy"><p className="home-lexo-full-message">{message}</p><p className="home-lexo-short-message"><span>{addressLearner(locale==="en-GB"?"Ready to explore?":"Vamos explorar?",profile.display_name)}</span><Tip label={locale==="en-GB"?"Lexo's full message":"Mensagem completa do Lexo"}>{message}</Tip></p></RuneCompanion>;
 }
 return line?<RuneCompanion onPortraitClick={owner?onChat:undefined} action={authoredLexoLine(line.id,line.text,locale)&&!line.phrase&&!line.immersion&&!line.personalTargetText?<><LexoFixedVoice compact key={line.id+":"+locale} text={line.text} variant={locale}/>{action}</>:action} say={line.category==="discovery"||line.immersion?undefined:addressLearner(line.text,profile.display_name,(line.category==="birthday"||line.category==="holiday"||date.getDate()%3===0)&&!line.phrase)} face={line.category==="birthday"||line.category==="holiday"||line.category==="discovery"?"excited":"happy"}>{line.immersion&&<p><span lang={adventure.target_locale}>{line.phrase}</span>{" "}{line.immersion.support}{" "}<Tip kind="translate" key={line.id} label={locale==="en-GB"?"Translation":"Tradução"}>{line.immersion.translation}</Tip></p>}{line.category==="discovery"&&line.phrase&&<><small className="discovery-caption">{locale==="en-GB"?"A little language discovery":"Uma pequena descoberta"}{line.region===adventure.target_locale?" · "+(line.region==="en-GB"?"UK":line.region==="en-US"?"US":line.region==="es-ES"?"España":"México"):""}</small><strong className="discovery-phrase" lang={adventure.target_locale}>{line.phrase}</strong><p>{line.text}</p></>}</RuneCompanion>:<RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} say={addressLearner(locale==="en-GB"?"Ready to explore?":"Vamos explorar?",profile.display_name)}/>;
}
