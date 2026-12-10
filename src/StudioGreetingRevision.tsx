import {useMemo,useState} from "react";
import {GreetingRevisionFlow} from "./GreetingRevisionFlow";
import {createRevisionPreview,emptyNavigation} from "./lib/study/revision-player";
import {greetingLocales} from "./lib/study/greeting-revision";
import type {TargetLocale} from "./lib/study/core";
import {useUi} from "./lib/i18n";

export function StudioGreetingRevision(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("en-GB"),[opened,setOpened]=useState(false),[reset,setReset]=useState(0),[navigation,setNavigation]=useState(emptyNavigation);
 const preview=useMemo(()=>createRevisionPreview(variant,()=>Date.now(),"contextual"),[variant,reset]);
 return <section className="studio-card"><h3>{l("Nova aula de Cumprimentos","New Greetings lesson")}</h3><p className="hint">{l("Teste o percurso completo, incluindo Vida real, criação, desafio e revisão. Esta prévia não grava progresso na sua conta. Vídeos de prévia carregam da Wikimedia (dados de conexão); são opcionais.","Test the complete journey, including real life, creation, challenge and review. This preview does not save progress to your account. Optional preview videos load from Wikimedia (connection data).")}</p><label>{l("Variante da nova aula","New lesson variety")}<select value={variant} disabled={opened} onChange={e=>{setVariant(e.target.value as TargetLocale);setNavigation(emptyNavigation);}}>{greetingLocales.map(v=><option key={v}>{v}</option>)}</select></label>{opened?<><GreetingRevisionFlow key={variant+":"+reset} variant={variant} transport={preview.transport} previewClock={preview.now} onSimulateDay={preview.simulateDay} previewNavigation={navigation} onPreviewNavigation={setNavigation} onExit={()=>setOpened(false)}/><button className="secondary" onClick={()=>{setNavigation(emptyNavigation);setReset(x=>x+1);}}>{l("Reiniciar teste","Restart test")}</button></>:<button onClick={()=>setOpened(true)}>{l("Experimentar nova aula","Try new lesson")}</button>}</section>;
}
