import {useEffect,useState} from "react";
import {howToSeenAccount,markHowToSeenAccount} from "./lib/collections/game-howto-account";
export function useSpeechConsent(){
 const [speechConsent,setSpeechConsent]=useState<boolean|null>(null);
 useEffect(()=>{let active=true;void howToSeenAccount("oral-consent").then(value=>{if(active)setSpeechConsent(value);});return()=>{active=false;};},[]);
 async function authorizeSpeech(){await markHowToSeenAccount("oral-consent");setSpeechConsent(true);}
 return {speechConsent,authorizeSpeech};
}
