import {freeS3EndsAt,resolveFishModel} from "../../supabase/functions/course-audio/model-policy.ts";
export type AudioCostRow={bytes:number;state:string};
export function audioCostSummary(rows:readonly AudioCostRow[],selection:readonly AudioCostRow[]){
 const missing=rows.filter(r=>r.state==="missing"),selected=selection.filter(r=>r.state==="missing"),ready=rows.filter(r=>r.state==="ready").length;
 const sum=(r:readonly AudioCostRow[])=>r.reduce((n,x)=>n+x.bytes,0);
 return {total:rows.length,ready,missing:missing.length,blocked:rows.length-ready-missing.length,missingBytes:sum(missing),selected:selected.length,selectedBytes:sum(selected)};
}
export function audioEstimate(bytes:number,pricePerMillion:number|null){return pricePerMillion===null||!Number.isFinite(pricePerMillion)||pricePerMillion<0?null:bytes*pricePerMillion/1000000;}
export function audioComparison(now=Date.now()){
 const paid=["s3-pro","s2.1-pro","s2-pro","drama-3"].map(model=>resolveFishModel(model,freeS3EndsAt));
 return now<freeS3EndsAt?[resolveFishModel("s3-auto",now),...paid]:paid;
}
