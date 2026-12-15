import type {LessonEvent} from "./review.ts";
import type {DueApproval} from "./study-session.ts";
import type {RoutePhase} from "./locale-route.ts";
const pair=(pt:string,en:string)=>[pt,en] as const;
// Exact targets already authored in the Island. These are sample communicative
// capabilities, not a complete CEFR rubric or a new approval path.
export const passportCapabilities=[
 {id:"greetings",phase:"island.greet",label:pair("Cumprimentar e se despedir","Greet and say goodbye"),units:["hello","bye"]},
 {id:"courtesy",phase:"island.courtesy",label:pair("Agradecer e pedir licença","Thank and politely get attention"),units:["thanks","excuse"]},
 {id:"introductions",phase:"island.name",label:pair("Apresentar-se e perguntar nomes","Introduce yourself and ask names"),units:["my-name","your-name"]},
 {id:"clarification",phase:"island.repair",label:pair("Pedir repetição e esclarecimento","Ask for repetition and clarification"),units:["repeat","meaning"]},
 {id:"feelings",phase:"island.state",label:pair("Conversar sobre como está","Talk about how you feel"),units:["how","fine"]},
 {id:"objects",phase:"island.identify",label:pair("Identificar objetos","Identify objects"),units:["what-this","map","water"]},
 {id:"possessions",phase:"island.have",label:pair("Falar sobre o que tem","Talk about what you have"),units:["have-map","have-water"]},
 {id:"requests",phase:"island.need",label:pair("Fazer pedidos simples","Make simple requests"),units:["need-water","like-water","island-ref-coffee"]},
 {id:"payment",phase:"island.need",label:pair("Pedir o preço e pagar","Ask the price and pay"),units:["island-ref-price","island-ref-card"]},
 {id:"directions",phase:"island.location",label:pair("Perguntar e seguir direções","Ask for and follow directions"),units:["where-station","island-ref-left","island-ref-right"]},
 {id:"help",phase:"island.help",label:pair("Pedir ajuda","Ask for help"),units:["can-help","need-help"]}
] as const;
export function passportEvidence(known:readonly string[],events:readonly LessonEvent[],route:readonly RoutePhase[]=[],approvals:readonly DueApproval[]=[],now=Date.now()){
 const admitted=new Set(known),latest=new Map<string,LessonEvent>(),seen=new Set<string>();
 for(const e of [...events].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||a.id.localeCompare(b.id))){
  const t=Date.parse(e.created_at),key=e.item_id+":"+e.modality;
  if(seen.has(e.id)||!admitted.has(e.item_id)||!Number.isFinite(t)||t>now)continue;
  seen.add(e.id);if(!latest.has(key))latest.set(key,e);
 }
 const clean=(id:string,modality:string)=>{const e=latest.get(id+":"+modality);return e?.result==="correct"&&!e.error_kind&&!e.grammar_error;};
 return passportCapabilities.flatMap(cap=>{
  const encountered=cap.units.filter(id=>admitted.has(id)).length;if(!encountered)return [];
  const listening=cap.units.filter(id=>clean(id,"listening")).length,speaking=cap.units.filter(id=>clean(id,"speaking")).length,writing=cap.units.filter(id=>clean(id,"writing")).length;
  const retained=approvals.some(a=>{const t=Date.parse(a.retained_at??""),s=Date.parse(a.transfer_at);return a.phase_id===cap.phase&&route.some(p=>p.id===cap.phase&&p.state==="approved")&&Number.isFinite(s)&&t-s>=86400000&&t<=now;});
  return [{...cap,encountered,listening,speaking,writing,retained}];
 });
}
