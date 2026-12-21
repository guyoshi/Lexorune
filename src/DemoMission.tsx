import {useEffect,useMemo,useState} from "react";
import {LocalStandardLesson} from "./LocalStandardLesson";
import {earlyPhases,studyActivities,studyPrompt,support} from "./lib/early-island";
import type {TargetLocale} from "./lib/early-island";
import {useUi} from "./lib/i18n";
import {recordFunnel} from "./lib/funnel-events";
import {demoVariant,demoActivities,demoStorageKey,readDemoState,demoResultLine} from "./lib/demo-mission";
// P03-07 · missão de demonstração sem conta e sem cartão. Mesmo renderer das aulas (LocalStandardLesson);
// não grava recibo, evidência nem progresso oficial. O resultado local só serve de ponto de partida ao criar conta.
export function DemoMission(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const variant:TargetLocale=useMemo(()=>demoVariant(location.search),[]);
 const phase=earlyPhases[0],activities=useMemo(()=>demoActivities(studyActivities(phase,"practice")),[phase]);
 const [cursor,setCursor]=useState(()=>Math.min(readDemoState(variant).cursor,activities.length)),[correct,setCorrect]=useState(()=>readDemoState(variant).correct),[count,setCount]=useState(()=>readDemoState(variant).count);
 useEffect(()=>{void recordFunnel("demo_started",{locale:variant});},[variant]);
 useEffect(()=>{try{localStorage.setItem(demoStorageKey(variant),JSON.stringify({cursor,correct,count,at:Date.now()}));}catch{/* sem armazenamento: a demo continua */}},[cursor,correct,count,variant]);
 const done=cursor>=activities.length;
 useEffect(()=>{if(done)void recordFunnel("mission_completed",{locale:variant});},[done,variant]);
 const a=activities[cursor];
 const known=new Set(activities.slice(0,cursor+1).filter(x=>x.kind==="discover").map(x=>x.chunk.id));
 const instruction=!a?"":a.kind==="discover"?l("Conheça a expressão.","Discover the phrase."):a.kind==="listen"?l("Ouça e escolha o significado.","Listen and choose the meaning."):a.kind==="choose"?l("Escolha o que diria.","Choose what you would say."):l("Escreva sem consultar o modelo.","Write without looking at the example.");
 function signup(){location.assign(location.pathname);}
 return <main className="shell demo-mission"><h1>Lexorune</h1>
  {!done&&a&&<section><progress value={cursor} max={activities.length} aria-label={l("Progresso","Progress")}/>
   <LocalStandardLesson key={cursor} activity={a} mode="practice" variant={variant} lessonId={phase.id} known={known} prompt={<><p>{instruction}</p>{(a.kind==="choose"||a.kind==="recall")&&<p>{studyPrompt(a,"practice",locale==="en-GB"?"en-GB":"pt-BR")}</p>}</>}
    onObservation={r=>{if(r!=="ungraded")setCount(x=>x+1);if(r==="correct")setCorrect(x=>x+1);}} onDone={()=>setCursor(x=>x+1)}/></section>}
  {done&&<section className="demo-result"><h2>{support(phase.title,locale==="en-GB"?"en-GB":"pt-BR")}</h2><p>{demoResultLine(correct,count,locale==="en-GB"?"en-GB":"pt-BR")}</p><button type="button" onClick={signup}>{l("Criar conta e guardar","Create account and keep this")}</button></section>}
 </main>;
}
