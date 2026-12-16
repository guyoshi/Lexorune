// Verificações obrigatórias de cobertura por mundo (ligadas ao WQC-03/09/10): recuperação de conhecimento anterior,
// agendamento de revisão (FSRS) e falas do Lexo. Sempre rodam pelo kit; um mundo novo precisa ser registrado em `worlds`.
// Uso: node --experimental-strip-types scripts/world-coverage.mjs <id>
import {earlyPhases} from "../src/lib/worlds/island/content.ts";
import {islandReferenceLessons} from "../src/lib/worlds/island/reference-lessons.ts";
import {villageStudyPhases} from "../src/lib/village-study.ts";
import {forestStudyPhases} from "../src/lib/forest-study.ts";
import {villageDialogues} from "../src/lib/worlds/village/reference-content.ts";
import {forestDialogues} from "../src/lib/worlds/forest/reference-content.ts";
import {villageGuardianReference} from "../src/lib/worlds/village/guardian.ts";
import {forestGuardianReference} from "../src/lib/worlds/forest/guardian.ts";
import {items as reviewItems} from "../src/lib/review.ts";
import {isExtraItemId} from "../src/lib/expression-extras.ts";
import {immersionEntries} from "../src/lib/lexo-immersion.ts";
const L="en-GB";
// Ordem do percurso. Ao criar um mundo novo, acrescente-o aqui (o kit avisa se faltar).
export const worlds=[
 {id:"island",phases:()=>[...earlyPhases,...islandReferenceLessons.map(l=>({id:l.phase,chunks:l.units.map(u=>u.chunk)}))]},
 {id:"village",phases:()=>villageStudyPhases(L),dialogues:villageDialogues,guardian:()=>villageGuardianReference(0,L)},
 {id:"forest",phases:()=>forestStudyPhases(L),dialogues:forestDialogues,guardian:()=>forestGuardianReference(0,L)}
];
const ids=w=>new Set(w.phases().flatMap(p=>p.chunks.map(c=>c.id)));
export function auditWorld(id,registry=worlds){
 const i=registry.findIndex(w=>w.id===id);
 if(i<0)return [{check:"registro",ok:false,detail:"mundo não registrado em scripts/world-coverage.mjs"}];
 const w=registry[i],own=ids(w),prior=new Set(registry.slice(0,i).flatMap(p=>[...ids(p)])),out=[];
 if(prior.size){
  const turns=Object.entries(w.dialogues??{}).map(([phase,t])=>({phase,hits:t.filter(x=>[...(x.audio??[]),...(x.answers??[]),...(x.choices??[])].some(k=>prior.has(k))).length}));
  const missing=turns.filter(t=>t.hits===0).map(t=>t.phase);
  out.push({check:"recuperação nos diálogos",ok:!!turns.length&&!missing.length,detail:missing.length?"fases sem nenhum turno de conhecimento anterior: "+missing.join(", "):"toda fase recupera conhecimento de mundos anteriores"});
  const g=(w.guardian?.()??[]).filter(t=>prior.has(t.chunk.id)).length;
  out.push({check:"recuperação no Guardião",ok:g>=2,detail:g+" tarefa(s) do Guardião com conhecimento anterior (mínimo 2)"});
 }
 const schedulable=[...own].filter(x=>reviewItems.includes(x)||isExtraItemId(x));
 out.push({check:"revisão FSRS",ok:schedulable.length===own.size,detail:schedulable.length+"/"+own.size+" itens do mundo agendáveis pela revisão espaçada"});
 const phases=w.phases().map(p=>p.id),withLexo=phases.filter(p=>immersionEntries.some(e=>e.phase===p));
 out.push({check:"falas do Lexo",ok:withLexo.length===phases.length,detail:withLexo.length+"/"+phases.length+" fases têm falas de imersão do Lexo"});
 return out;
}
if(process.argv[1]===new URL(import.meta.url).pathname){
 const id=process.argv[2];if(!id){console.error("Uso: world-coverage.mjs <id>");process.exit(1);}
 const r=auditWorld(id);for(const x of r)console.log((x.ok?"ok    ":"FALTA ")+x.check+": "+x.detail);
 if(r.some(x=>!x.ok))process.exitCode=1;
}
