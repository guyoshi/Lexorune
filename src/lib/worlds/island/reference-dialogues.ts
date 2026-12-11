// Studio reference only. Every interlocutor phrase and response comes from the taught bank.
import type {TargetLocale,CoreChunk,Bilingual} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {referenceUnit,regionalUnit} from "./reference-units.ts";
import {greetingSegments} from "./greet-next.ts";
import {islandReferenceLessons} from "./reference-lessons.ts";
type Speak={kind:"speak";audio:string[];answers:string[];cue:Bilingual};
type Listen={kind:"listen";audio:string[];choices:string[];correct:number;cue:Bilingual};
export type DialogueTurn=Speak|Listen;
const s=(audio:string[],answers:string[],pt:string,en:string):Speak=>({kind:"speak",audio,answers,cue:{pt,en}});
const l=(audio:string[],choices:string[],correct:number,pt="Escolha o que ouviu.",en="Choose what you heard."):Listen=>({kind:"listen",audio,choices,correct,cue:{pt,en}});
export const islandDialogues:Record<string,DialogueTurn[]>={
 "island.greet":[s(["morning"],["morning","hello"],"Você chega ao balcão às 9h.","You arrive at the desk at 9 am."),s(["bye"],["bye","greet-day"],"Agora você está saindo.","You are leaving now.")],
 "island.courtesy.1":[s(["thanks"],["welcome"],"Responda à pessoa.","Reply to the person."),s(["hello"],["excuse","hello"],"Você precisa chamar a atenção do atendente.","You need to get the assistant's attention.")],
 "island.courtesy.2":[s(["sorry"],["no-problem"],"Tranquilize a pessoa.","Reassure the person."),s(["wait"],["okay","no-problem"],"Você pode esperar.","You can wait.")],
 "island.name.1":[s(["your-name"],["my-name"],"Você representa Ana.","You are playing Ana."),s(["meet"],["meet","thanks"],"Responda com cortesia.","Reply politely.")],
 "island.name.2":[s(["where-from"],["from"],"🇧🇷","🇧🇷"),s(["are-ana"],["yes-ana","my-name"],"Você é Ana.","You are Ana.")],
 "island.repair.1":[s(["your-name"],["repeat","understand","again","slowly"],"Você não ouviu bem.","You did not hear clearly."),s(["your-name"],["my-name"],"A pessoa repetiu. Você representa Ana.","The speaker repeated the question. You are Ana."),s(["meet"],["meet","thanks"],"Responda e encerre o encontro.","Reply and finish the encounter.")],
 "island.repair.2":[l(["your-name"],["?","💬"],0,"Qual é o tipo de fala?","What kind of utterance is it?"),l(["my-name"],["?","💬"],1,"Qual é o tipo de fala?","What kind of utterance is it?")],
 "island.repair.3":[s(["speak-question"],["speak"],"Você está começando a aprender.","You are just starting to learn."),s(["my-name"],["speak-up","repeat","again"],"A voz estava muito baixa.","The voice was too quiet.")],
 "island.state.1":[s(["how"],["fine","happy","tired","sad","not-well"],"Responda como quiser.","Reply however you wish."),s(["okay"],["thanks","and-you","how"],"Responda ou devolva a pergunta.","Reply or return the question.")],
 "island.state.2":[s(["how"],["hungry","thirsty","cold","hot","very-tired","fine","tired"],"Escolha como você se sente.","Choose how you feel."),s(["are-tired"],["very-tired","tired"],"Você acabou uma caminhada longa.","You have finished a long walk.")],
 "island.identify.1":[s(["what-this"],["map"],"🗺️","🗺️"),s(["what-this"],["ticket"],"🎫","🎫"),s(["okay"],["thanks"],"O atendente confirmou. Agradeça.","The assistant has confirmed. Thank them.")],
 "island.identify.2":[s(["whose"],["this-mine"],"O objeto pertence a você.","The object belongs to you."),s(["what-this"],["key"],"🔑","🔑")],
 "island.have.1":[s(["what-this"],["map"],"🗺️","🗺️"),s(["have-water"],["yes-have"],"Sua garrafa está cheia.","Your bottle is full."),s(["have-water"],["no-have"],"Agora sua garrafa está vazia.","Your bottle is now empty.")],
 "island.have.2":[s(["morning"],["morning","hello"],"Você chega ao balcão da estação de manhã.","You arrive at the station desk in the morning."),l(["three"],["1","3","5"],1),l(["five","two"],["5 · 2","2 · 5","5 · 3"],0,"Escolha a sequência ouvida.","Choose the sequence you heard.")],
 "island.have.3":[l(["eight"],["6","8","9"],1),l(["ten","seven"],["7 · 10","10 · 7","10 · 6"],1,"Escolha a sequência ouvida.","Choose the sequence you heard.")],
 "island.need.1":[s(["need-help-question"],["need-water","like-water"],"Você está com sede.","You are thirsty."),s(["okay"],["thanks"],"A pessoa aceitou seu pedido. Responda.","The speaker accepted your request. Reply.")],
 "island.need.2":[s(["morning"],["bread","two-coffees","coffee"],"Faça seu pedido na padaria.","Place your order at the bakery."),s(["need-help-question"],["more-water","only-water","like-water"],"Peça água como desejar.","Ask for water as you wish.")],
 "island.need.3":[s(["morning"],["price"],"Você quer comprar algo. Pergunte o preço.","You want to buy something. Ask the price."),l(["two-euros"],["€5","€2","€10"],1,"Quanto custa?","How much does it cost?"),s(["two-euros"],["card"],"Você tem apenas cartão.","You only have a card.")],
 "island.location.1":[s(["hello"],["where-station","toilet","hotel","where-water"],"Pergunte onde fica um lugar de que precisa.","Ask where to find a place you need."),s(["there"],["thanks","repeat","slowly"],"Responda à orientação ou peça esclarecimento.","Respond to the directions or ask for clarification.")],
 "island.location.2":[l(["straight","left"],["↑ →","↑ ←","← ↑"],1,"Escolha a rota ouvida.","Choose the route you heard."),l(["right","go-back"],["← ↶","→ ↶","↑ →"],1,"Escolha a rota ouvida.","Choose the route you heard."),s(["straight"],["thanks","repeat","slowly"],"Agradeça a orientação ou peça esclarecimento.","Thank the speaker or ask for clarification.")],
 "island.location.3":[s(["need-help-question"],["look-for","where-station"],"Você procura a estação.","You are looking for the station."),s(["straight"],["thanks","repeat","slowly"],"Responda à orientação ou peça esclarecimento.","Respond to the directions or ask for clarification.")],
 "island.help.1":[s(["need-help-question"],["lost","need-help"],"Você não sabe onde está.","You do not know where you are."),s(["go-back"],["help-thanks","thanks","repeat"],"Responda à pessoa que está ajudando.","Reply to the person helping you.")],
 "island.help.2":[s(["need-help-question"],["doctor","ambulance","emergency"],"Alguém precisa de atendimento médico.","Someone needs medical attention."),s(["okay"],["call-now"],"Peça que chamem ajuda agora.","Ask them to call for help now."),s(["okay"],["help-thanks","thanks"],"A pessoa vai ajudar. Responda.","The person will help. Reply.")],
 "island.help.3":[l(["sit-down","stand-up"],["🧍 🪑","🪑 🧍","🚶 🪑"],1,"Escolha a sequência de ações.","Choose the sequence of actions."),l(["come-in","look-out"],["⚠️ 🚪","🚪 ⚠️","🪑 🚪"],1,"Escolha a sequência de ações.","Choose the sequence of actions."),s(["look-out"],["repeat","slowly","again"],"Você não ouviu bem o aviso. Peça esclarecimento.","You did not hear the warning clearly. Ask for clarification.")]
};
export function dialogueChunk(id:string,locale:TargetLocale):CoreChunk{
 return greetingSegments(locale).flat().find(u=>u.chunk.id===id)?.chunk??regionalUnit(referenceUnit(id),locale);
}
export function dialogueTurns(id:string){return islandDialogues[id]??[];}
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
  return s(["sorry"],["thanks","and-you","how"],"Responda à pessoa ou devolva a pergunta.","Reply to the person or return the question.");
 if(id==="island.location.1"&&recognised==="where-station")
  return s(["here"],["thanks","repeat","slowly"],"Responda à orientação ou peça esclarecimento.","Respond to the directions or ask for clarification.");
 return turn;
}
export function taughtDialogueIds(id:string,locale:TargetLocale){
 const known=new Set(greetingSegments(locale).flat().map(x=>x.chunk.id));
 for(const lesson of islandReferenceLessons){
  if(id==="island.greet")break;
  for(const u of lesson.units)known.add(u.chunk.id);
  if(lesson.id===id)break;
 }
 return known;
}
