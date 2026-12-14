import {Tip} from "./Tip";
import {useState,useRef,useEffect} from "react";
import {useUi} from "./lib/i18n";
import {readingText,readingQuestion} from "./lib/early-island";
import type {TargetLocale} from "./lib/study/core";
import {support} from "./lib/study/core";
import {gradeGuardianPreview,nextGuardianForm} from "./lib/study/guardian";
import type {GuardianReceipt} from "./lib/study/guardian";
import {islandGuardian,islandGuardianForms,guardianSteps} from "./lib/worlds/island/guardian";
import {GuardianFeedback} from "./GuardianFeedback";
export function StudioGuardian(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("en-GB"),[used,setUsed]=useState<string[]>([]),[form,setForm]=useState<typeof islandGuardianForms[number]|null>(null),[receipts,setReceipts]=useState<GuardianReceipt[]>([]),[answer,setAnswer]=useState(""),lock=useRef(false);
 const a=form?.activities[receipts.length],next=nextGuardianForm(islandGuardianForms,used);
 useEffect(()=>{lock.current=false;},[a?.id]);
 function begin(){if(!next)return;setUsed(x=>[...x,next.id]);setForm(next);setReceipts([]);setAnswer("");lock.current=false;}
 function submit(value:string){if(!a||lock.current||!value.trim())return;lock.current=true;setReceipts(x=>x.some(r=>r.step_id===a.id)?x:[...x,gradeGuardianPreview(a,variant,value)]);setAnswer("");}
 function reset(){setForm(null);setUsed([]);setReceipts([]);setAnswer("");lock.current=false;}
 return <section className="studio-card"><h3>{l("Guardião do Porto — laboratório","Harbour Guardian — lab")}</h3><Tip kind="info">{l("Prévia escrita independente. Não grava progresso, aprovação, resgate ou revisão FSRS. Fala e escuta ainda não avaliadas.","Independent written preview. It saves no progress, approval, rescue or FSRS review. Speaking and listening are not yet assessed.")}</Tip><p>{support(islandGuardian.promise,locale)}</p>
 <label>{l("Variante do Guardião","Guardian variety")}<select value={variant} disabled={!!form} onChange={e=>{setVariant(e.target.value as TargetLocale);reset();}}>{(["en-GB","en-US","es-ES","es-MX"] as const).map(v=><option key={v}>{v}</option>)}</select></label>
 {!form?<button onClick={begin}>{l("Iniciar prévia","Start preview")}</button>:a?<form key={a.id} onSubmit={e=>{e.preventDefault();submit(answer);}}><p>{receipts.length+1}/{form.activities.length}</p>{a.passage&&<><p lang={variant}>{readingText(a,variant)}</p><p lang={variant}>{readingQuestion(a,variant)}</p></>}<label>{support(a.chunk.context,locale)}<input lang={variant} value={answer} maxLength={120} autoComplete="off" spellCheck={false} onChange={e=>setAnswer(e.target.value)}/></label><button disabled={!answer.trim()}>{l("Continuar","Continue")}</button><button type="button" className="secondary" onClick={()=>submit("__unknown__")}>{l("Ainda não sei","I don't know yet")}</button></form>:<><GuardianFeedback definition={islandGuardian} steps={guardianSteps(form.activities)} receipts={receipts} passed={false}/><Tip kind="info">{l("Simulação concluída, sem aprovação real.","Simulation complete, no real approval.")}</Tip>{next?<button onClick={begin}>{l("Experimentar nova versão","Try a different version")}</button>:<p>{l("As duas versões de prévia foram utilizadas.","Both preview versions have been used.")}</p>}</>}
 {form&&<button type="button" className="secondary" onClick={reset}>{l("Reiniciar laboratório","Reset lab")}</button>}</section>;
}
