import {local,npcSchemaVersion,newNpcState,fields} from "./model.ts";
import type {NpcCatalogue,NpcContext,NpcState,DialogueNode,Fact,FactId,ResidentId,NpcLocale,Text} from "./model.ts";
const locales=["en-GB","en-US","es-ES","es-MX","pt-BR"] as const;
const exists=(xs:readonly string[],x:string)=>xs.includes(x);
function scoped(s:NpcState,c:NpcContext){return s.schemaVersion===npcSchemaVersion&&s.adventureId===c.adventureId&&s.locale===c.locale;}
const factOf=(cat:NpcCatalogue,id?:FactId)=>cat.residents.flatMap(r=>r.facts).find(f=>f.id===id);
export function validateNpcCatalogue(cat:NpcCatalogue):string[]{
 const errors:string[]=[],unique=(a:readonly string[])=>new Set(a).size===a.length,localized=(t?:Text)=>!!t&&locales.every(l=>typeof local(t,l)==="string"&&!!local(t,l).trim());
 const ids=cat.residents.map(r=>r.id),nodeIds=cat.nodes.map(n=>n.id),facts=cat.residents.flatMap(r=>r.facts),factIds=facts.map(f=>f.id);
 if(cat.schemaVersion!==npcSchemaVersion||cat.revision<1||ids.length!==15||!unique(ids)||!unique(nodeIds)||!unique(factIds)||!unique(cat.albumOrder)||cat.albumOrder.length!==15||cat.albumOrder.some(id=>!exists(ids,id)))errors.push("identity");
 for(const r of cat.residents){if(!localized(r.name)||!localized(r.species)||r.facts.length!==fields.length||!unique(r.facts.map(f=>f.field))||r.facts.some(f=>!exists(fields,f.field)||f.id!==`npc.${r.id}.${f.field}`))errors.push("resident:"+r.id);}
 for(const f of facts){
  if(!localized(f.label)||f.kind!=="variable"&&!localized(f.value)||f.kind==="variable"&&(!f.options?.length||!unique(f.options.map(o=>o.id))||f.options.some(o=>!localized(o.label)||o.requiresResidents?.some(id=>!exists(ids,id)))))errors.push("fact:"+f.id);
  const own=f.id.split(".")[1];
  const permanent=cat.nodes.filter(n=>n.fact===f.id&&n.permanent&&n.resident===own&&n.residents.length===1&&n.residents[0]===own);
  // A fixed fact always has an independent permanent solo path. A variable can be suggested again and then resolved.
  const paths=f.kind==="variable"?["suggest","resolve","recall"]:["reveal"];
  if(paths.some(k=>!permanent.some(n=>n.kind===k&&!n.conditions?.length&&n.requires.every(p=>f.requires.includes(p))&&f.requires.every(p=>n.requires.includes(p))&&((k==="reveal"||k==="suggest")?n.after.length===0:k==="resolve"?n.after.length===1&&n.after[0]===f.id+".suggest":n.after.length===1&&n.after[0]===f.id+".resolve"))))errors.push("unrecoverable:"+f.id);
 }
 for(const n of cat.nodes){
  if(!localized(n.text)||!exists(ids,n.resident)||!n.residents.includes(n.resident)||n.residents.some(id=>!exists(ids,id))||n.after.some(id=>!exists(nodeIds,id))||n.fact&&!exists(factIds,n.fact)||n.choices?.some(o=>!localized(o.label))||n.glossary?.some(g=>!localized(g)))errors.push("node:"+n.id);
  if(n.conditions?.some(c=>!n.after.includes(c.sceneId)||!cat.nodes.some(p=>p.id===c.sceneId&&p.kind==="scene"&&p.choices?.some(o=>o.id===c.choiceId))))errors.push("condition:"+n.id);
  if(n.kind==="resolve"&&(!n.fact||!n.after.some(id=>cat.nodes.some(x=>x.id===id&&x.kind==="suggest"&&x.fact===n.fact))))errors.push("resolve:"+n.id);
 }
 for(const n of cat.nodes){for(const value of locales.map(l=>local(n.text,l))){for(const match of value.matchAll(/\{\{([a-z-]+)\}\}/g)){const slot=match[1];if(slot!=="name"&&!(slot==="count"&&n.contextSlot==="resident-count")&&!n.residents.some(id=>id===slot))errors.push("slot:"+n.id);}}if(n.contextSlot==="resident-count"&&(!n.requires.includes("village.home")||!n.requires.includes("village.alphabet")))errors.push("slot-evidence:"+n.id);if(n.contextSlot==="leisure-topic"&&!n.requires.includes("forest.likes"))errors.push("slot-evidence:"+n.id);}
 const done=new Set<string>(),visiting=new Set<string>();function visit(id:string){if(done.has(id))return;if(visiting.has(id)){errors.push("cycle:"+id);return;}visiting.add(id);for(const d of cat.nodes.find(n=>n.id===id)?.after??[])visit(d);visiting.delete(id);done.add(id);}for(const id of nodeIds)visit(id);
 return [...new Set(errors)];
}
function allowedChoice(n:DialogueNode,c:NpcContext){return (n.choices??[]).filter(o=>!o.requiresResidents||o.requiresResidents.every(id=>c.residents.includes(id)));}
function eligible(n:DialogueNode,s:NpcState,c:NpcContext){
 return scoped(s,c)&&n.residents.every(id=>c.residents.includes(id))&&n.requires.every(id=>c.evidence.includes(id))&&n.after.every(id=>s.seen.includes(id))&&(!n.conditions||n.conditions.every(x=>s.sceneChoices[x.sceneId]===x.choiceId))&&(n.permanent||!s.seen.includes(n.id))&&(n.kind!=="suggest"||!!n.fact&&!s.pending[n.fact]&&!s.decided[n.fact]&&allowedChoice(n,c).length>0)&&(n.kind!=="resolve"||!!n.fact&&!!s.pending[n.fact]&&!s.decided[n.fact])&&(n.kind!=="recall"||!!n.fact&&!!s.decided[n.fact]);
}
export function availableDialogues(cat:NpcCatalogue,s:NpcState,c:NpcContext,resident?:ResidentId){
 return cat.nodes.filter(n=>(!resident||n.resident===resident)&&eligible(n,s,c)).sort((a,b)=>Number(s.seen.includes(a.id))-Number(s.seen.includes(b.id))||Number(b.id.endsWith(".hello"))-Number(a.id.endsWith(".hello")));
}
export function dialogueView(cat:NpcCatalogue,id:string,s:NpcState,c:NpcContext,ui:"pt-BR"|"en-GB"="pt-BR"){
 const n=cat.nodes.find(x=>x.id===id);if(!n||!eligible(n,s,c))return null;
 const speaker=cat.residents.find(r=>r.id===n.resident)!;
 const displayName=local(speaker.name,c.locale);
 const substitute=(raw:string)=>raw.replace(/\{\{([a-z-]+)\}\}/g,(token,key:string)=>key==="name"?displayName:cat.residents.some(r=>r.id===key&&n.residents.includes(r.id))?local(cat.residents.find(r=>r.id===key)!.name,c.locale):token);
 let phrase=substitute(local(n.text,c.locale)),support=substitute(local(n.text,ui));
 if(n.contextSlot==="resident-count"){const count=new Set(c.residents.filter(id=>cat.residents.some(r=>r.id===id))).size;const countLine=(lang:string)=>lang.startsWith("es")?count===1?"Hay 1 habitante aquí.":"Hay "+count+" habitantes aquí.":lang==="pt-BR"?count===1?"Há 1 morador aqui.":"Há "+count+" moradores aqui.":count===1?"There is 1 resident here.":"There are "+count+" residents here.";phrase=countLine(c.locale);support=countLine(ui);}
 // Only pre-authored, supported choices; no free text or personal memory access here.
 if(n.contextSlot==="leisure-topic"&&c.personalisation?.consent&&c.evidence.includes("forest.likes")){const options:Record<string,Text>={reading:{pt:"Você gosta de ler, não é? Eu gosto de desenhar mapas.",en:"You like reading, right? I like drawing maps.",es:"Te gusta leer, ¿verdad? A mí me gusta dibujar mapas."},art:{pt:"Você gosta de arte, não é? Eu gosto de desenhar mapas.",en:"You like art, right? I like drawing maps.",es:"Te gusta el arte, ¿verdad? A mí me gusta dibujar mapas."}};const line=options[c.personalisation.leisureTopic??""];if(line&&Object.hasOwn(options,c.personalisation.leisureTopic??"")){phrase=local(line,c.locale);support=local(line,ui);}}
 if(n.kind==="greeting"&&n.id.endsWith(".hello")){const slot=c.time==="morning"?"morning":c.time==="evening"||c.time==="night"?c.locale.startsWith("es")?"greet-night":"greet-evening":null;if(slot&&c.knownItems?.includes(slot)){phrase=phrase.replace(/^Hello!|^¡Hola!/,c.locale.startsWith("es")?(slot==="morning"?"¡Buenos días!":"¡Buenas noches!"):(slot==="morning"?"Good morning!":"Good evening!"));support=support.replace(/^Olá!|^Hello!/,ui==="pt-BR"?(slot==="morning"?"Bom dia!":"Boa noite!"):(slot==="morning"?"Good morning!":"Good evening!"));}}
 if((n.kind==="resolve"||n.kind==="recall")&&n.fact){
  const f=factOf(cat,n.fact),o=f?.options?.find(o=>o.id===(n.kind==="recall"?s.decided[n.fact!]:s.pending[n.fact!]));
  if(!o||o.requiresResidents?.some(id=>!c.residents.includes(id)))return null;
  const val=local(o.label,c.locale),valSupport=o.requiresResidents?.length?val:local(o.label,ui);
  if(f?.field==="closest_friend"){phrase=c.locale.startsWith("es")?"Hablé con "+val+". ¡Me cayó muy bien!":"I talked to "+val+". We got on really well!";support=ui==="pt-BR"?"Conversei com "+valSupport+". Gostei muito!":"I talked to "+valSupport+". We got on really well!";}
  else{phrase=local(n.text,c.locale)+" "+local(f!.label,c.locale)+": "+val+".";support=local(n.text,ui)+" "+local(f!.label,ui)+": "+valSupport+".";}
 }
 // Optional lines depend on this adventure's observed items, never on a map visit.
 if(c.locale.startsWith("en")&&c.knownItems?.length){
  const knows=(suffix:string)=>c.knownItems?.includes("extra-"+c.locale.toLowerCase()+"-"+suffix);
  if(n.kind==="greeting"&&n.id.endsWith(".hello")&&knows("03-3")){
   phrase="Welcome! "+phrase.replace(/^Hello! /,"");
   support=(ui==="pt-BR"?"Boas-vindas! ":"Welcome! ")+support.replace(/^Olá! |^Hello! /,"");
  }
  if(n.kind==="resolve"&&c.locale==="en-GB"&&knows("01-3")){
   phrase+=" Cheers!";
   support+=ui==="pt-BR"?" Valeu!":" Cheers!";
  }
  if(n.kind==="reveal"&&n.fact?.endsWith(".favorite_food")&&knows("03-1")&&knows("03-2")){
   phrase+=" A cup of tea?";
   support+=ui==="pt-BR"?" Uma chávena de chá?":" A cup of tea?";
  }
 }
 return {id:n.id,resident:n.resident,phrase,support,choices:allowedChoice(n,c).map(o=>({id:o.id,label:local(o.label,c.locale),support:o.requiresResidents?.length?local(o.label,c.locale):local(o.label,ui)})),glossary:(n.glossary??[]).map(g=>({target:local(g,c.locale),support:local(g,ui)})),mood:n.mood,voice:n.voice};
}
// No change on opening, closing, skipping or invalid/stale action. Caller commits only after displaying the reveal.
// No real persistence in this stage. Future server must derive context from verified evidence and CAS revision.
export function commitDialogue(cat:NpcCatalogue,id:string,s:NpcState,c:NpcContext,action:{kind:"confirm"|"choose"|"skip";choiceId?:string;expectedRevision:number}):NpcState{
 if(action.kind==="skip"||action.expectedRevision!==s.revision||!scoped(s,c))return s;
 const n=cat.nodes.find(x=>x.id===id);if(!n||!eligible(n,s,c)||!dialogueView(cat,id,s,c))return s;
 if(n.kind==="suggest"&&(action.kind!=="choose"||!allowedChoice(n,c).some(o=>o.id===action.choiceId)))return s;
 if(n.kind==="scene"&&n.choices?.length&&(action.kind!=="choose"||!allowedChoice(n,c).some(o=>o.id===action.choiceId)))return s;
 if(n.kind!=="suggest"&&!(n.kind==="scene"&&n.choices?.length)&&action.kind!=="confirm")return s;
 const seen=[...new Set([...s.seen,id])],discovered=[...s.discovered],pending={...s.pending},decided={...s.decided},sceneChoices={...s.sceneChoices};
 if(n.kind==="scene"&&action.kind==="choose"&&action.choiceId)sceneChoices[n.id]=action.choiceId;
 if(n.fact&&n.kind==="suggest"){pending[n.fact]=action.choiceId!;}
 if(n.fact&&n.kind==="resolve"){decided[n.fact]=pending[n.fact];delete pending[n.fact];if(!discovered.includes(n.fact))discovered.push(n.fact);}
 if(n.fact&&n.kind==="reveal"&&!discovered.includes(n.fact))discovered.push(n.fact);
 if(seen.length===s.seen.length&&discovered.length===s.discovered.length&&n.kind!=="resolve"&&n.kind!=="suggest")return s;
 return {...s,revision:s.revision+1,seen,discovered,pending,decided,sceneChoices};
}
export function residentProfile(cat:NpcCatalogue,id:ResidentId,s:NpcState,c:NpcContext){
 if(!scoped(s,c)||!c.residents.includes(id))return null;const r=cat.residents.find(r=>r.id===id);if(!r)return null;
 return {name:local(r.name,c.locale),species:local(r.species,c.locale),fields:r.facts.map(f=>{
  const option=f.options?.find(o=>o.id===s.decided[f.id]);
  const v=s.discovered.includes(f.id)?f.kind==="variable"?option?.label:f.value:undefined;
  return {id:f.id,label:local(f.label,c.locale),value:v?local(v,c.locale):"???",support:v?(option?.requiresResidents?.length?local(v,c.locale):local(v,"pt-BR")):null};
 })};
}
// Locked album cards contain no ID/name/species/world, not even in accessibility labels.
export function albumView(cat:NpcCatalogue,s:NpcState,c:NpcContext){return cat.albumOrder.map((id,i)=>{const p=residentProfile(cat,id,s,c);return p?{slot:i+1,unlocked:true as const,name:p.name,species:p.species,resident:id}:{slot:i+1,unlocked:false as const,label:"Habitante desconhecido"};});}
export function resetPreview(locale:NpcLocale){return newNpcState("studio-synthetic",locale);}
// A social scene is an optional narrative opportunity, not a relationship score.
export function residentCompanionship(cat:NpcCatalogue,s:NpcState,c:NpcContext){
 if(!scoped(s,c)||!c.residents.includes("rabbit")||!c.residents.includes("dog")||!s.seen.includes("scene.village.welcome"))return null;
 const choice=s.sceneChoices["scene.village.activity"];
 const common=choice&&["read","draw","either"].includes(choice)&&s.seen.includes("scene.village.activity.reply."+choice)?choice:null;
 const activities:Record<string,Text>={read:{pt:"Leem juntos",en:"Read together",es:"Leen juntos"},draw:{pt:"Desenham juntos",en:"Draw together",es:"Dibujan juntos"},either:{pt:"Leem e desenham juntos",en:"Read and draw together",es:"Leen y dibujan juntos"}};
 return {residents:["rabbit","dog"] as const,relationship:{pt:"Amigos",en:"Friends",es:"Amigos"},activity:common?activities[common]:null,names:["rabbit","dog"].map(id=>local(cat.residents.find(r=>r.id===id)!.name,c.locale))};
}
// Scene selection deliberately does not reorder essential profile recovery. A one-shot scene remains eligible until acknowledged.
export function optionalScenes(cat:NpcCatalogue,s:NpcState,c:NpcContext){return availableDialogues(cat,s,c).filter(n=>n.kind==="scene");}
