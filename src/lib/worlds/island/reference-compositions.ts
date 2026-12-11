import type {TargetLocale,Bilingual} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {dialogueChunk} from "./reference-dialogues.ts";
type Composition={cue:Bilingual;first:string[];second:string[];distinct?:boolean};
const c=(pt:string,en:string,first:string[],second:string[],distinct=false):Composition=>({cue:{pt,en},first,second,distinct});
const arrival=["hello","morning","greet-afternoon"],farewell=["bye","greet-day"],clarify=["repeat","slowly","again","understand"],states=["fine","tired","happy","sad","not-well"];
const low=["one","two","three","four","five"],high=["six","seven","eight","nine","ten"],directions=["left","right","straight","go-back"],commands=["come-in","come-on","look-out","sit-down","stand-up"];
export const referenceCompositions:Record<string,Composition>={
 "island.greet":c("Cumprimente ao chegar e despeça-se ao sair.","Greet on arrival and say goodbye on leaving.",arrival,farewell),
 "island.courtesy.1":c("Chame a atenção de alguém ou faça um pedido; depois agradeça.","Get someone's attention or make a request; then thank them.",["excuse","water-please"],["thanks"]),
 "island.courtesy.2":c("Peça um favor, passagem ou um instante; depois agradeça.","Ask a favour, ask to pass or ask for a moment; then thank them.",["favour","pass","moment","wait"],["thanks"]),
 "island.name.1":c("Represente Ana: apresente-se e pergunte o nome da outra pessoa.","Play Ana: introduce yourself and ask the other person's name.",["my-name"],["your-name","and-you"]),
 "island.name.2":c("Diga que vem do Brasil e pergunte a origem do interlocutor.","Say you're from Brazil and ask where the other person is from.",["from"],["where-from","and-you"]),
 "island.repair.1":c("Explique que não entendeu e peça repetição ou ritmo mais lento.","Explain you didn't understand and ask for repetition or a slower pace.",["understand"],["repeat","slowly","again"]),
 "island.repair.2":c("Escreva uma pergunta sobre o nome e a resposta de Ana.","Write a question about someone's name and Ana's reply.",["your-name","are-ana"],["my-name","yes-ana"]),
 "island.repair.3":c("Explique sua dificuldade com o idioma e peça ajuda para ouvir melhor.","Explain your language difficulty and ask for help hearing better.",["speak"],["speak-up","slow-down",...clarify]),
 "island.state.1":c("Cumprimente e diga como você se sente.","Greet someone and say how you feel.",arrival,states),
 "island.state.2":c("Diga como se sente fisicamente e peça água.","Say how you feel physically and ask for water.",["hungry","thirsty","cold","hot","very-tired"],["water-please"]),
 "island.identify.1":c("Identifique dois objetos diferentes que você vê numa viagem.","Identify two different objects you see on a trip.",["water","map","ticket","phone"],["water","map","ticket","phone"],true),
 "island.identify.2":c("Pergunte de quem é um objeto e, no papel do dono, responda.","Ask who owns an object and reply as its owner.",["whose"],["this-mine"]),
 "island.have.1":c("Diga o que tem ou não tem. Depois responda sobre ter água.","Say what you have or don't have. Then reply about having water.",["have-map","no-ticket"],["yes-have","no-have"]),
 "island.have.2":c("Anote dois números distintos entre 1 e 5, um por fala.","Write two different numbers from 1 to 5, one per line.",low,low,true),
 "island.have.3":c("Anote um número de 6 a 10 e outro de 1 a 5.","Write a number from 6 to 10 and another from 1 to 5.",high,low,true),
 "island.need.1":c("Diga o que precisa ou como se sente e faça um pedido.","Say what you need or how you feel and make a request.",["need-water","thirsty","hungry"],["like-water","want-map","coffee"]),
 "island.need.2":c("Faça dois pedidos diferentes de comida ou bebida.","Make two different food or drink orders.",["bread","two-coffees","coffee","more-water","only-water"],["bread","two-coffees","coffee","more-water","only-water"],true),
 "island.need.3":c("Pergunte o preço ou peça a conta, depois pergunte sobre pagar com cartão.","Ask the price or request the bill, then ask about paying by card.",["price","bill"],["card"]),
 "island.location.1":c("Chame a atenção de alguém e pergunte onde fica um serviço.","Get someone's attention and ask where a service is.",["excuse","hello"],["where-station","where-water","hotel","toilet"]),
 "island.location.2":c("Dê duas instruções de caminho diferentes.","Give two different directions.",directions,directions,true),
 "island.location.3":c("Diga o que procura e peça esclarecimento.","Say what you're looking for and ask for clarification.",["look-for","where-station"],clarify),
 "island.help.1":c("Explique seu problema e peça ajuda.","Explain your problem and ask for help.",["lost","need-help"],["can-help","help-please"]),
 "island.help.2":c("Informe a emergência ou necessidade médica e solicite uma ação.","State the emergency or medical need and request action.",["emergency","doctor","ambulance"],["police","call-now","ambulance"],true),
 "island.help.3":c("Dê duas instruções diferentes a um viajante.","Give two different instructions to a traveller.",commands,commands,true)
};
export function compositionFor(id:string){return referenceCompositions[id];}
export function checkComposition(id:string,variant:TargetLocale,lines:string[]):boolean{
 const spec=compositionFor(id);if(!spec||lines.length!==2)return false;
 const matches=(keys:string[],line:string)=>keys.filter(k=>{const ch=dialogueChunk(k,variant);return (variant.startsWith("es")?[ch.es,...ch.aliasesEs]:[ch.en,...ch.aliasesEn]).some(a=>normaliseStudyAnswer(a)===normaliseStudyAnswer(line));});
 const first=matches(spec.first,lines[0]),second=matches(spec.second,lines[1]);
 return first.some(a=>second.some(b=>!spec.distinct||a!==b));
}
