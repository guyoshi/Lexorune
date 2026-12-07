import {useEffect,useState} from "react";
import type {Adventure,Profile} from "./lib/onboarding";
import type {JourneyOverview} from "./lib/journey-overview";
import {useUi} from "./lib/i18n";
import {countryCode} from "./lib/countries";
import {useExchangePreferences} from "./ExchangePreferences";
import {readLineState,saveLineState,selectLine,readImportedLines,occasion} from "./lib/lexo-lines";
import type {LexoLine,LexoContext} from "./lib/lexo-lines";
import {RuneCompanion} from "./RuneCompanion";
export function LexoGreeting({profile,adventure,data}:{profile:Profile;adventure:Adventure;data:JourneyOverview|null}){
 const {locale}=useUi(),{prefs,ready,error}=useExchangePreferences(adventure),[line,setLine]=useState<LexoLine|null>(null),[date,setDate]=useState(()=>new Date());
 const scope=adventure.id+":"+adventure.target_locale,day=date.toDateString(),interest=ready?prefs.interest:null;
 const ctx:LexoContext={locale,country:countryCode(profile.residence_country||profile.origin_country),birthDate:profile.birth_date,interest,practised:data?.practised??[],completed:data?.completed??0};
 useEffect(()=>{const t=setInterval(()=>setDate(new Date()),60000);return()=>clearInterval(t);},[]);
 useEffect(()=>{if(!data||!ready&&!error){const picked=selectLine(ctx,date,scope,readLineState(scope,locale));if(occasion(ctx,date))saveLineState(scope,locale,picked.state);setLine(picked.line);return;}
  const imports=readImportedLines(scope,locale).filter(x=>x.category!=="interest"||prefs.share_interest);
  const picked=selectLine(ctx,date,scope,readLineState(scope,locale),imports);saveLineState(scope,locale,picked.state);setLine(picked.line);
 },[scope,locale,day,profile.birth_date,profile.residence_country,profile.origin_country,interest,prefs.share_interest,ready,error,data?.completed,data?.practised.map(x=>x.id).join(",")]);
 return line?<RuneCompanion say={line.text} face={line.category==="birthday"||line.category==="holiday"?"excited":"happy"}/>:<RuneCompanion say={locale==="en-GB"?"Ready to explore?":"Vamos explorar?"}/>;
}
