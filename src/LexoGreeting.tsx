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
import {RuneCompanion} from "./RuneCompanion";
import {synchroniseGreeting} from "./lib/lexo-sync";
export function LexoGreeting({profile,adventure,data,worldId,owner=false,action,onChat}:{onChat?:()=>void;action?:ReactNode;profile:Profile;adventure:Adventure;data:JourneyOverview|null;worldId?:string;owner?:boolean}){
 const {locale}=useUi(),{prefs,ready,error}=useExchangePreferences(adventure),[line,setLine]=useState<LexoLine|null>(null),[date,setDate]=useState(()=>new Date());
 const scope=adventure.id+":"+adventure.target_locale,day=date.toDateString(),interest=ready&&prefs.personalisation_consent?prefs.interest:null,interestDetail=ready&&prefs.personalisation_consent?prefs.interest_detail:null;
 const ctx:LexoContext={worldId,dueCount:data?.dueCount??0,locale,country:countryCode(profile.residence_country||profile.origin_country),birthDate:profile.birth_date,interest,interestDetail,practised:data?.practised??[],completed:data?.completed??0,target:adventure.target_locale,immersionIds:data?.immersionIds??[]};
 useEffect(()=>{const refresh=()=>setDate(new Date());const t=setInterval(refresh,60000);window.addEventListener("focus",refresh);document.addEventListener("visibilitychange",refresh);return()=>{clearInterval(t);window.removeEventListener("focus",refresh);document.removeEventListener("visibilitychange",refresh);};},[]);
 useEffect(()=>{if(!data||!ready&&!error){const fallbackScope=scope+":fallback";const picked=selectLine(ctx,date,scope,readLineState(fallbackScope,locale));saveLineState(fallbackScope,locale,picked.state);setLine(picked.line);return;}
  let alive=true;const local=()=>{const imports=readImportedLines(scope,locale).filter(x=>x.category!=="interest"||!!prefs.personalisation_consent);const picked=selectLine(ctx,date,scope,readLineState(scope,locale),imports);saveLineState(scope,locale,picked.state);if(alive)setLine(picked.line);};
  const sync=()=>{void synchroniseGreeting(adventure,ctx,new Date(),!!prefs.personalisation_consent,owner&&ready&&!error).then(line=>{if(alive)setLine(line);}).catch(()=>{if(alive)local();});};sync();window.addEventListener("focus",sync);return()=>{alive=false;window.removeEventListener("focus",sync);};
 },[scope,worldId,locale,day,owner,profile.birth_date,profile.residence_country,profile.origin_country,interest,interestDetail,!!prefs.personalisation_consent,ready,error,data?.completed,data?.dueCount,data?.practised.map(x=>x.id+":"+x.practisedAt).join(","),data?.immersionIds?.join(",")]);
 // Keep language discoveries, immersion, important occasions and owner controls intact.
 // Only compact long ordinary greetings on small screens; the original remains one tap away.
 if(line&&!line.phrase&&!line.immersion&&!["birthday","holiday","discovery"].includes(line.category)&&line.text.length>100){
  const message=addressLearner(line.text,profile.display_name,date.getDate()%3===0);
  return <RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} face="happy"><p className="home-lexo-full-message">{message}</p><p className="home-lexo-short-message"><span>{addressLearner(locale==="en-GB"?"Ready to explore?":"Vamos explorar?",profile.display_name)}</span><Tip label={locale==="en-GB"?"Lexo's full message":"Mensagem completa do Lexo"}>{message}</Tip></p></RuneCompanion>;
 }
 return line?<RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} say={line.category==="discovery"||line.immersion?undefined:addressLearner(line.text,profile.display_name,(line.category==="birthday"||line.category==="holiday"||date.getDate()%3===0)&&!line.phrase)} face={line.category==="birthday"||line.category==="holiday"||line.category==="discovery"?"excited":"happy"}>{line.immersion&&<p><span lang={adventure.target_locale}>{line.phrase}</span>{" "}{line.immersion.support}{" "}<Tip key={line.id} label={locale==="en-GB"?"Translation":"Tradução"}>{line.immersion.translation}</Tip></p>}{line.category==="discovery"&&line.phrase&&<><small className="discovery-caption">{locale==="en-GB"?"A little language discovery":"Uma pequena descoberta"}{line.region===adventure.target_locale?" · "+(line.region==="en-GB"?"UK":line.region==="en-US"?"US":line.region==="es-ES"?"España":"México"):""}</small><strong className="discovery-phrase" lang={adventure.target_locale}>{line.phrase}</strong><p>{line.text}</p></>}</RuneCompanion>:<RuneCompanion onPortraitClick={owner?onChat:undefined} action={action} say={addressLearner(locale==="en-GB"?"Ready to explore?":"Vamos explorar?",profile.display_name)}/>;
}
