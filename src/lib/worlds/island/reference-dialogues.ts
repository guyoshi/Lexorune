// Studio reference only. Every interlocutor phrase and response comes from the taught bank.
import type {TargetLocale,CoreChunk,Bilingual} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {referenceUnit,regionalUnit} from "./reference-units.ts";
import {greetingSegments,greetingNaturalVariants} from "./greet-next.ts";
import {gradeClosedOral} from "../../../../supabase/functions/_shared/assessment-evidence.ts";
import {villageDialogues} from "../village/reference-content.ts";
import {villageStudyPhases} from "../../village-study.ts";
import {forestDialogues} from "../forest/reference-content.ts";
import {forestStudyPhases} from "../../forest-study.ts";
import {islandReferenceLessons} from "./reference-lessons.ts";
type Speak={kind:"speak";audio:string[];answers:string[];cue:Bilingual};
type Listen={kind:"listen";audio:string[];choices:string[];correct:number;cue:Bilingual};
export type DialogueTurn=Speak|Listen;
const s=(audio:string[],answers:string[],pt:string,en:string):Speak=>({kind:"speak",audio,answers,cue:{pt,en}});
const l=(audio:string[],choices:string[],correct:number,pt="Escolha o que ouviu.",en="Choose what you heard."):Listen=>({kind:"listen",audio,choices,correct,cue:{pt,en}});
export const islandDialogues:Record<string,DialogueTurn[]>={
 "island.greet":[s(["morning"],["morning","hello"],"Balcão · 9h","Reception · 9 am"),s([],["bye","greet-day"],"Hora de ir embora. Despeça-se primeiro.","Time to leave. Say goodbye first.")],
 "island.courtesy.1":[s(["thanks"],["welcome"],"A pessoa recebeu sua ajuda.","They received your help."),s(["hello"],["excuse","hello"],"O atendente está distraído.","The assistant is distracted.")],
 "island.courtesy.2":[s(["sorry"],["no-problem"],"Foi só um pequeno acidente.","It was only a minor accident."),s(["wait"],["okay","no-problem"],"Você não está com pressa.","You're not in a hurry.")],
 "island.name.1":[s(["your-name"],["my-name"],"Você é Ana.","You are Ana."),s(["meet"],["meet","thanks"],"Primeiro encontro.","First meeting.")],
 "island.name.2":[s(["where-from"],["from"],"🇧🇷","🇧🇷"),s(["are-ana"],["yes-ana","my-name"],"Você é Ana.","You are Ana.")],
 "island.repair.1":[s(["your-name"],["repeat","understand","again","slowly"],"Você não ouviu bem.","You did not hear clearly."),s(["your-name"],["my-name"],"Você é Ana.","You are Ana."),s(["meet"],["meet","thanks"],"Fim do encontro.","End of the meeting.")],
 "island.repair.2":[l(["your-name"],["?","💬"],0,"Pergunta ou resposta?","Question or answer?"),l(["my-name"],["?","💬"],1,"Pergunta ou resposta?","Question or answer?")],
 "island.repair.3":[s(["speak-question"],["speak"],"Você ainda é iniciante.","You're a beginner."),s(["my-name"],["speak-up","repeat","again"],"A voz está baixa.","The voice is quiet.")],
 "island.state.1":[s(["how"],["fine","happy","tired","sad","not-well"],"Encontro com um amigo.","Meeting a friend."),s(["okay"],["thanks","and-you","how"],"A conversa continua.","The conversation continues.")],
 "island.state.2":[s(["how"],["hungry","thirsty","cold","hot","very-tired","fine","tired"],"Depois da caminhada.","After the walk."),s(["are-tired"],["very-tired","tired"],"Caminhada longa.","A long walk.")],
 "island.identify.1":[s(["what-this"],["map"],"🗺️","🗺️"),s(["what-this"],["ticket"],"🎫","🎫"),s(["okay"],["thanks"],"O atendente ajudou.","The assistant helped.")],
 "island.identify.2":[s(["whose"],["this-mine"],"O objeto é seu.","The object is yours."),s(["what-this"],["key"],"🔑","🔑")],
 "island.have.1":[s(["what-this"],["map"],"🗺️","🗺️"),s(["have-water"],["yes-have"],"Sua garrafa está cheia.","Your bottle is full."),s(["have-water"],["no-have"],"Agora sua garrafa está vazia.","Your bottle is now empty.")],
 "island.have.2":[s(["morning"],["morning","hello"],"Estação · manhã","Station · morning"),l(["three"],["1","3","5"],1),l(["five","two"],["5 · 2","2 · 5","5 · 3"],0,"Escolha a sequência ouvida.","Choose the sequence you heard.")],
 "island.have.3":[l(["eight"],["6","8","9"],1),l(["ten","seven"],["7 · 10","10 · 7","10 · 6"],1,"Escolha a sequência ouvida.","Choose the sequence you heard.")],
 "island.need.1":[s(["need-help-question"],["need-water","like-water"],"Você está com sede.","You are thirsty."),s(["okay"],["thanks"],"Pedido aceito.","Request accepted.")],
 "island.need.2":[s(["morning"],["bread","two-coffees","coffee"],"Você quer algo da padaria.","You want something from the bakery."),s(["need-help-question"],["more-water","only-water","like-water"],"Você está com sede.","You're thirsty.")],
 "island.need.4":[s(["morning"],["apple-please","carrot-please","egg-please","milk-please"],"Você está na barraca do mercado. Peça um ingrediente.","You're at a market stall. Ask for an ingredient."),s(["chop"],["okay"],"A cozinheira pede para picar a cenoura. Responda.","The cook asks you to chop the carrot. Reply.")],
 "island.need.3":[s(["morning"],["price"],"Você quer comprar um pão, mas não sabe o preço.","You want some bread, but don't know the price."),l(["two-euros"],["€5","€2","€10"],1,"Quanto custa?","How much does it cost?"),s(["two-euros"],["card"],"Só tem cartão.","You only have a card.")],
 "island.location.1":[s(["hello"],["where-station","toilet","hotel","where-water"],"Você procura um lugar na cidade.","You're looking for a place in town."),s(["there"],["thanks","repeat","slowly"],"A pessoa indicou o caminho.","They've given you directions.")],
 "island.location.2":[l(["straight","left"],["↑ →","↑ ←","← ↑"],1,"Escolha a rota ouvida.","Choose the route you heard."),l(["right","go-back"],["← ↶","→ ↶","↑ →"],1,"Escolha a rota ouvida.","Choose the route you heard."),s(["straight"],["thanks","repeat","slowly"],"A pessoa indicou o caminho.","They've given you directions.")],
 "island.location.3":[s(["need-help-question"],["look-for","where-station"],"Você procura a estação.","You are looking for the station."),s(["straight"],["thanks","repeat","slowly"],"A pessoa indicou o caminho.","They've given you directions.")],
 "island.help.1":[s(["need-help-question"],["lost","need-help"],"Você não sabe onde está.","You do not know where you are."),s(["go-back"],["help-thanks","thanks","repeat"],"A pessoa indicou o caminho.","They've given you directions.")],
 "island.help.2":[s(["need-help-question"],["doctor","ambulance","emergency"],"Alguém passou mal.","Someone is unwell."),s(["okay"],["call-now"],"A situação é urgente.","It's urgent."),s(["okay"],["help-thanks","thanks"],"A ajuda está a caminho.","Help is on the way.")],
 "island.help.3":[l(["sit-down","stand-up"],["🧍 🪑","🪑 🧍","🚶 🪑"],1,"Escolha a sequência de ações.","Choose the sequence of actions."),l(["come-in","look-out"],["⚠️ 🚪","🚪 ⚠️","🪑 🚪"],1,"Escolha a sequência de ações.","Choose the sequence of actions."),s(["look-out"],["repeat","slowly","again"],"Você não ouviu bem o aviso.","You didn't hear the warning clearly.")]
};
export function dialogueChunk(id:string,locale:TargetLocale):CoreChunk{
 if(id.startsWith("v-")){const c=villageStudyPhases(locale).flatMap(p=>p.chunks).find(c=>c.id===id);if(!c)throw Error("unknown Village dialogue chunk "+id);return c;}
 if(/^f3?-/.test(id)){const c=forestStudyPhases(locale).flatMap(p=>p.chunks).find(c=>c.id===id);if(!c)throw Error("unknown Forest dialogue chunk "+id);return c;}
 return greetingSegments(locale).flat().find(u=>u.chunk.id===id)?.chunk??regionalUnit(referenceUnit(id.startsWith("island-ref-")?id.slice("island-ref-".length):id),locale);
}
export function dialogueTurns(id:string){return islandDialogues[id]??villageDialogues[id]??forestDialogues[id]??[];}
// The next prompt may react to a recognised previous answer, never to an
// unrecognised transcript or a skipped attempt. It uses only already taught chunks.
export function dialogueTurn(id:string,index:number,locale:TargetLocale,previousAnswer?:string):DialogueTurn|undefined{
 const turn=dialogueTurns(id)[index];
 if(index!==1||!previousAnswer)return turn;
 const first=dialogueTurns(id)[0];
 if(first?.kind!=="speak")return turn;
 const recognised=first.answers.find(key=>{const c=dialogueChunk(key,locale);const aliases=locale.startsWith("es")?[c.es,...c.aliasesEs]:[c.en,...c.aliasesEn];return aliases.some(a=>normaliseStudyAnswer(a)===normaliseStudyAnswer(previousAnswer));});
 if(!recognised)return turn;
 if(id==="island.state.1"&&["sad","not-well","tired"].includes(recognised))
  return s(["sorry"],["thanks","and-you","how"],"A conversa continua.","The conversation continues.");
 if(id==="island.location.1"&&recognised==="where-station")
  return s(["here"],["thanks","repeat","slowly"],"A pessoa indicou o caminho.","They've given you directions.");
 return turn;
}
export function taughtDialogueIds(id:string,locale:TargetLocale){
 const known=new Set(greetingSegments(locale).flat().map(x=>x.chunk.id));
 for(const lesson of islandReferenceLessons){
  if(id==="island.greet")break;
  for(const u of lesson.units)known.add(u.chunk.id);
  if(lesson.id===id)break;
 }
 if(id.startsWith("village.")||id.startsWith("forest."))for(const phase of villageStudyPhases(locale)){for(const c of phase.chunks)known.add(c.id);if(phase.id===id)break;}
 if(id.startsWith("forest."))for(const phase of forestStudyPhases(locale)){for(const c of phase.chunks)known.add(c.id);if(phase.id===id)break;}
 return known;
}

// Cumulative conversation is authored from known repertoire, not open-ended chat.
// Every turn has a communication purpose and one or more acceptable intentions.
// The amount of talk can grow without making unlearned material mandatory.
export function dialogueAliases(id:string,locale:TargetLocale){
 const c=dialogueChunk(id,locale);
 return [...new Set([locale.startsWith("es")?c.es:c.en,...(locale.startsWith("es")?c.aliasesEs:c.aliasesEn),...greetingNaturalVariants(locale,id)])];
}
export function dialogueIntent(turn:DialogueTurn,locale:TargetLocale,text:unknown,known:ReadonlySet<string>){
 if(turn.kind!=="speak")return "inconclusive" as const;
 const acceptedIds=new Set(turn.answers.map(id=>dialogueChunk(id,locale).id));
 const accepted=turn.answers.filter(id=>known.has(dialogueChunk(id,locale).id)).flatMap(id=>dialogueAliases(id,locale));
 const incompatible=[...known].filter(id=>!acceptedIds.has(id)).flatMap(id=>dialogueAliases(id,locale));
 return gradeClosedOral(text,accepted,incompatible);
}
export function dialoguePlan(id:string,locale:TargetLocale){
 const known=taughtDialogueIds(id,locale),turns=dialogueTurns(id);
 const local=id.startsWith("forest.")?new Set(forestStudyPhases(locale).find(p=>p.id===id)?.chunks.map(c=>c.id)??[]):id.startsWith("village.")?new Set(villageStudyPhases(locale).find(p=>p.id===id)?.chunks.map(c=>c.id)??[]):id==="island.greet"?known:new Set(islandReferenceLessons.find(l=>l.id===id)?.units.map(u=>u.chunk.id)??[]);
 const references=new Set(turns.flatMap(t=>[...t.audio,...(t.kind==="speak"?t.answers:[])]).map(id=>dialogueChunk(id,locale).id));
 return {known,turns,prior:[...references].filter(k=>!local.has(k)&&known.has(k)),unlearned:[...references].filter(k=>!known.has(k)),responseTurns:turns.filter(t=>t.kind==="speak"&&t.audio.length>0).length,initiativeTurns:turns.filter(t=>t.kind==="speak"&&!t.audio.length).length,comprehensionTurns:turns.filter(t=>t.kind==="listen").length};
}
export function conversationObservation(answer:string,heard:boolean,initiative:boolean,verdict:"correct"|"incorrect"|"inconclusive"|"unassessed"){
 if(answer==="speech:unknown"||verdict==="inconclusive"||verdict==="unassessed")return {kind:initiative||heard?"speaking":"reading",result:"unassessed"} as const;
 return {kind:initiative||heard?"speaking":"reading",result:verdict} as const;
}

// Optional rehearsal never reveals a phrase that has not been taught in this adventure.
export function turnAvailable(turn:DialogueTurn,locale:TargetLocale,known:ReadonlySet<string>){
 return turn.audio.every(id=>known.has(dialogueChunk(id,locale).id))&&(turn.kind==="listen"||turn.answers.some(id=>known.has(dialogueChunk(id,locale).id)));
}
export function cumulativeConversationChoices(locale:TargetLocale,known:ReadonlySet<string>,approvedPhases?:readonly string[]){
 const lessons=[{id:"island.greet",phase:"island.greet",title:{pt:"Cumprimentos",en:"Greetings"}},...islandReferenceLessons];
 return lessons.filter(l=>(!approvedPhases||approvedPhases.includes(l.phase))&&dialogueTurns(l.id).length>0&&dialogueTurns(l.id).every(t=>turnAvailable(t,locale,known))).map(l=>({id:l.id,title:l.title}));
}
