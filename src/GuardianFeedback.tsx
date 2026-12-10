import {guardianFeedback,guardianMessage} from "./lib/study/guardian";
import type {GuardianDefinition,GuardianReceipt,GuardianStep} from "./lib/study/guardian";
import {support} from "./lib/study/core";
import {RuneCompanion} from "./RuneCompanion";
import {useUi} from "./lib/i18n";
export function GuardianFeedback({definition,steps,receipts,passed,onReviewPhase,onTargetedReview}:{definition:GuardianDefinition;steps:readonly GuardianStep[];receipts:readonly GuardianReceipt[];passed:boolean;onReviewPhase?:(id:string)=>void;onTargetedReview?:(skills:string[])=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,result=guardianFeedback(definition,steps,receipts);
 return <section className="studio-card" aria-label={l("Revisão direcionada","Targeted review")}><RuneCompanion say={support(guardianMessage(result,passed),locale)}/>{result.gaps.length>0&&<><h3>{l("Revisão direcionada","Targeted review")}</h3>{onTargetedReview&&result.gaps.some(s=>s.modality==="writing")&&<button type="button" onClick={()=>onTargetedReview(result.gaps.map(s=>s.id))}>{l("Fazer revisão direcionada","Start targeted review")}</button>}{result.gaps.map(s=><div key={s.id}><p>{support(s.label,locale)}</p>{onReviewPhase&&<button type="button" className="secondary" onClick={()=>onReviewPhase(s.phaseId)}>{l("Rever aula","Review lesson")}: {support(s.label,locale)}</button>}</div>)}</>}{result.spelling.length>0&&<p className="hint">{l("Também vale conferir a grafia em: ","Also check the spelling in: ")}{result.spelling.map(s=>support(s.label,locale)).join(", ")}</p>}<p className="hint">{l("Resultados de escrita e leitura; não comprovam fala ou escuta.","Writing and reading results; they do not establish speaking or listening ability.")}</p></section>;
}
