import {readFileSync} from "node:fs";
import {fileURLToPath,pathToFileURL} from "node:url";
const read=name=>JSON.parse(readFileSync(new URL("../curriculum/planning/"+name,import.meta.url),"utf8"));
export function loadCurriculum(lang){
 if(!["en","es"].includes(lang))throw Error("Unknown language: "+lang);
 return {plan:read(lang+"-prea1-b2.json"),ledger:read(lang+"-phase-content-ledger.json"),extras:read("expression-extras-prea1-b2.json")};
}
export function renderView(plan,ledger,extras,kind,worldId="all"){
 const lang=plan.language;
 if(!["plan","ledger"].includes(kind))throw Error("Unknown view: "+kind);
 const selected=plan.worlds.filter(w=>worldId==="all"||w.id===worldId);
 if(!selected.length)throw Error("Unknown world: "+worldId);
 const out=[];
 const modes={listening:"L",reading:"R",speaking:"S",writing:"W",interaction:"I",mediation:"M"};
 for(const w of selected){
  if(kind==="plan"){
   out.push(`## ${w.level} · ${w.name} (${w.id})`,`**Domínios:** ${w.theme}. **Fonologia/ortografia:** ${w.phonology}. **Cultura:** ${w.culture}. **Retomada espiral:** ${w.spiralReviewWorlds.join(", ")||"início"}. **Saída:** ${w.worldCheckpoint}.`,"","| # / fase | Gramática e estruturas | Vocabulário, âncoras | Tarefa independente proposta | Modalidades |","|---|---|---|---|---|");
   for(const q of w.phases){const a=[...q.lexicalAnchors.verbs,...q.lexicalAnchors.words];out.push(`| ${q.order}. ${q.title} | ${q.grammar} | ${q.lexicalDomains}${a.length?"; "+a.join(", "):""} | ${q.task} | ${q.modalities.map(m=>modes[m]).join(" ")} |`);}
  }else{
   const z=ledger.worlds.find(v=>v.id===w.id);if(!z)throw Error("Missing ledger world: "+w.id);
   out.push(`## ${z.name} — ${z.level}`,"",`${z.phaseCount} fases. ${z.culture}.`);
   for(const q of z.phases){out.push("",`### ${q.order}. ${q.title} (\`${q.id}\`)`,"",`- Gramática: ${q.grammar}`,`- Novas formas: ${q.newForms.join("; ")||"Nenhuma; integrar e avaliar."}`,`- Retomadas: ${q.reviewForms.map(a=>a.text+" (desde "+a.firstPhase+")").join("; ")||"Nenhuma retomada lexical explícita nesta fase."}`,`- Sons: ${q.phonologyFocus}`,`- Tarefa: ${q.task}`,`- Transferência: ${q.transfer}`);if(q.authoringFocus)out.push("- Foco adicional: "+q.authoringFocus);}
  }
  out.push("");
 }
 const optional=extras.units.filter(u=>worldId==="all"||u.world===worldId);
 if(optional.length){
  out.push("## Descobertas opcionais aprovadas (separadas da contagem central)","","Planejamento opcional: conferir status, elegibilidade e pré-requisitos no catálogo JSON; não autoriza desbloqueios. Revisar sentidos, registro e fontes antes de liberar.","",`| Nível | ID · título | Comuns | ${plan.locales[0]} | ${plan.locales[1]} |`,"|---|---|---|---|---|");
  for(const u of optional)out.push(`| ${u.level} | ${u.id} · ${u.title} | ${u.common[lang].join("; ")} | ${u.regional[plan.locales[0]]} | ${u.regional[plan.locales[1]]} |`);
 }
 return out.join("\n").trimEnd()+"\n";
}
export function curriculumView(lang,kind,worldId){
 if(!worldId)throw Error("Specify a world ID or all explicitly.");
 const {plan,ledger,extras}=loadCurriculum(lang);
 return "# "+(kind==="ledger"?"Inventário":"Plano")+" editorial · "+lang.toUpperCase()+"\n\nPlanejamento, não publicação, domínio ou certificação.\n\n"+renderView(plan,ledger,extras,kind,worldId);
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const args=process.argv.slice(2);
  if(args.length!==3)throw Error("Usage: node scripts/curriculum-view.mjs <en|es> <plan|ledger> <world-id|all>");
  process.stdout.write(curriculumView(...args));
 }catch(e){console.error(e.message);process.exitCode=1;}
}
