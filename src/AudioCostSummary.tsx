import {useUi} from "./lib/i18n";
import {audioComparison,audioCostSummary,audioEstimate} from "./lib/audio-cost";
import type {AudioCostRow} from "./lib/audio-cost";

export function AudioCostSummary({rows,selection,model,pricePerMillion,freeOnly=false}:{rows:readonly AudioCostRow[];selection:readonly AudioCostRow[];model:string;pricePerMillion:number|null;freeOnly?:boolean}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const number=new Intl.NumberFormat(locale),money=new Intl.NumberFormat(locale,{style:"currency",currency:"USD",currencyDisplay:"code",minimumFractionDigits:2,maximumFractionDigits:4});
 const fmt=(n:number|null)=>n===null?l("Indisponível","Unavailable"):n>0&&n<0.0001?"< "+money.format(0.0001):money.format(n);
 const s=audioCostSummary(rows,selection),comparison=audioComparison();
 return <section className="studio-card audio-cost-summary" aria-label={l("Estimativa de custo","Cost estimate")}>
  <h4>{l("Estimativa de custo","Cost estimate")}</h4>
  <div className="studio-stats">
   <div><small>{l("Catálogo","Catalogue")}</small><br/><strong>{number.format(s.total)}</strong></div>
   <div><small>{l("Gerados","Generated")}</small><br/><strong>{number.format(s.ready)}</strong></div>
   <div><small>{l("Faltantes","Missing")}</small><br/><strong>{number.format(s.missing)}</strong></div>
   <div><small>{l("Em revisão","Need review")}</small><br/><strong>{number.format(s.blocked)}</strong></div>
  </div>
  <p>{l("Modelo atual","Current model")}: <strong>{model||l("Não definido","Not set")}</strong> · {fmt(pricePerMillion)}/1M {l("bytes de texto","text bytes")}</p>
  <div className="studio-stats">
   <div><small>{l("Gerar seleção","Generate selection")} ({number.format(s.selected)})</small><br/><strong>{fmt(audioEstimate(s.selectedBytes,pricePerMillion))}</strong><br/><small>{number.format(s.selectedBytes)} bytes</small></div>
   <div><small>{l("Completar catálogo","Complete catalogue")} ({number.format(s.missing)})</small><br/><strong>{fmt(audioEstimate(s.missingBytes,pricePerMillion))}</strong><br/><small>{number.format(s.missingBytes)} bytes</small></div>
  </div>
  {s.blocked>0&&<p className="hint">{l("Reservas, falhas e outros estados em revisão não entram na estimativa nem são repetidos automaticamente.","Reservations, failures and other review states are excluded from estimates and never retried automatically.")}</p>}
  {model==="s3-pro-free"&&<p className="hint">{l("Preço promocional sujeito às condições do provedor até 31/12/2026 UTC.","Promotional price subject to provider terms through 31 December 2026 UTC.")}</p>}
  <details><summary>{l("Comparar custos por modelo","Compare model costs")}</summary>
   <p className="hint">{l("Simulação apenas; não muda o modelo configurado.","Estimates only; this does not change the configured model.")}</p>
   {comparison.map(r=><div key={r.model} className="audio-model-estimate"><p><strong>{r.model}</strong> · {fmt(r.pricePerMillion)}/1M bytes{r.model===model?" · "+l("Atual","Current"):""}</p><p>{l("Seleção","Selection")}: {fmt(audioEstimate(s.selectedBytes,r.pricePerMillion))} · {l("Catálogo faltante","Missing catalogue")}: {fmt(audioEstimate(s.missingBytes,r.pricePerMillion))}</p></div>)}
   {freeOnly&&<p className="hint">{l("Neste painel, os modelos pagos são apenas simulados; o lote continua restrito ao modelo gratuito.","Paid models are estimates only here; batch generation remains restricted to the free model.")}</p>}
  </details>
  <small className="hint">{l("Estimativa de referência em USD, antes de impostos, por bytes UTF-8 do texto; não é uma cotação da fatura nem altera limites. Áudios prontos não são cobrados novamente.","Reference estimate in USD, before tax, based on UTF-8 text bytes; not an invoice quote and does not change limits. Ready audio is not charged again.")}</small>
 </section>;
}
