import {useEffect,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import type {JourneyOverview} from "./lib/journey-overview";
import {useUi} from "./lib/i18n";
import {countryCode} from "./lib/countries";
import {useExchangePreferences} from "./ExchangePreferences";
import {readLineState,saveLineState,selectLine,readImportedLines,occasion} from "./lib/lexo-lines";
import type {LexoLine,LexoContext} from "./lib/lexo-lines";
import {RuneCompanion} from "./RuneCompanion";
import {Tip} from "./Tip";
import {synchroniseGreeting} from "./lib/lexo-sync";
export function LexoGreeting({profile,adventure,data}:{profile:Profile;adventure:Adventure;data:JourneyOverview|null}){
 const {locale}=useUi(),{prefs,ready,error}=useExchangePreferences(adventure),[line,setLine]=useState<LexoLine|null>(null),[date,setDate]=useState(()=>new Date());
 const scope=adventure.id+":"+adventure.target_locale,day=date.toDateString(),interest=ready?prefs.interest:null;
 const ctx:LexoContext={locale,country:countryCode(profile.residence_country||profile.origin_country),birthDate:profile.birth_date,interest,practised:data?.practised??[],completed:data?.completed??0,target:adventure.target_locale};
 useEffect(()=>{const t=setInterval(()=>setDate(new Date()),60000);return()=>clearInterval(t);},[]);
 useEffect(()=>{if(!data||!ready&&!error){const picked=selectLine(ctx,date,scope,readLineState(scope,locale));if(occasion(ctx,date))saveLineState(scope,locale,picked.state);setLine(picked.line);return;}
  let alive=true;const local=()=>{const imports=readImportedLines(scope,locale).filter(x=>x.category!=="interest"||prefs.share_interest);const picked=selectLine(ctx,date,scope,readLineState(scope,locale),imports);saveLineState(scope,locale,picked.state);if(alive)setLine(picked.line);};
  const sync=()=>{void synchroniseGreeting(adventure,ctx,new Date(),prefs.share_interest).then(line=>{if(alive)setLine(line);}).catch(()=>{if(alive)local();});};sync();window.addEventListener("focus",sync);return()=>{alive=false;window.removeEventListener("focus",sync);};
 },[scope,locale,day,profile.birth_date,profile.residence_country,profile.origin_country,interest,prefs.share_interest,ready,error,data?.completed,data?.practised.map(x=>x.id).join(",")]);
 const full=line?<RuneCompanion say={line.category==="discovery"?undefined:line.text} face={line.category==="birthday"||line.category==="holiday"||line.category==="discovery"?"excited":"happy"}>{line.category==="discovery"&&line.phrase&&<><small className="discovery-caption">{locale==="en-GB"?"A little language discovery":"Uma pequena descoberta"}{line.region===adventure.target_locale?" · "+(line.region==="en-GB"?"UK":line.region==="en-US"?"US":line.region==="es-ES"?"España":"México"):""}</small><strong className="discovery-phrase" lang={adventure.target_locale}>{line.phrase}</strong><p>{line.text}</p></>}</RuneCompanion>:<RuneCompanion say={locale==="en-GB"?"Ready to explore?":"Vamos explorar?"}/>;
 const special=line?.category==="birthday"||line?.category==="holiday";
 return <><div className="desktop-only home-full-greeting">{full}</div><div className="mobile-only home-short-greeting"><RuneCompanion say={special?line?.text:locale==="en-GB"?"Ready to explore?":"Vamos explorar?"} face={special?"excited":"happy"}/>{line&&!special&&<Tip><span className="home-tip-content">{line.category==="discovery"&&line.phrase&&<strong lang={adventure.target_locale}>{line.phrase}</strong>}<span>{line.text}</span></span></Tip>}</div></>;
}
