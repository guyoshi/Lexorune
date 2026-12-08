import {earlyPhases,target} from "./early-island.ts";
import {sceneForPhase} from "./application-scenes.ts";
import type {TargetLocale} from "./early-island";
type Mission={chunks:string[];prompt:readonly [string,string]};
const missions:Record<string,Mission>={
 "island.greet":{chunks:["morning"],prompt:["Você entra numa padaria pela manhã. Cumprimente o atendente.","You walk into a bakery at 8 am. Greet the assistant."]},
 "island.courtesy":{chunks:["thanks"],prompt:["Uma pessoa devolveu seu telefone que caiu no chão. O que você diz?","Someone returns the phone you dropped. What do you say?"]},
 "island.name":{chunks:["my-name"],prompt:["Você participa de um encontro de viajantes. Represente Ana e apresente-se.","You join a gathering of travellers. Introduce yourself as Ana."]},
 "island.repair":{chunks:["slowly"],prompt:["No balcão de informações, a pessoa fala rápido demais. Peça que fale mais devagar.","At an information desk, someone speaks too quickly. Ask them to slow down."]},
 "island.state":{chunks:["tired"],prompt:["Você caminhou o dia inteiro. Um amigo pergunta como você está. Responda.","You have been walking all day. A friend asks how you feel. Respond."]},
 "island.identify":{chunks:["map"],prompt:["Seu colega aponta um mapa de papel e pergunta o que é. Responda.","A companion points at a paper map and asks what it is. Respond."]},
 "island.have":{chunks:["have-water"],prompt:["Antes de uma caminhada, pergunte a um amigo se ele tem água.","Before a walk, ask a friend whether they have water."]},
 "island.need":{chunks:["like-water"],prompt:["Você está num café e quer pedir água de forma educada. Como faria?","You are at a café and would like to order water politely. How would you do it?"]},
 "island.location":{chunks:["where-station"],prompt:["Você vai pegar um trem, mas não sabe onde fica a estação. Pergunte a alguém.","You need to catch a train but cannot find the station. Ask someone where it is."]},
 "island.help":{chunks:["lost","can-help"],prompt:["Você não sabe onde está. Diga isso a uma pessoa e peça ajuda.","You cannot find your way. Tell someone and ask for help."]},
 "island.book":{chunks:["my-name","have-map"],prompt:["Você encontrou um bilhete de viagem. Agora represente Ana, diga seu nome e que tem um mapa.","You have found a travel note. Now play Ana: introduce yourself and say you have a map."]},
 "island.boss":{chunks:["excuse","where-station"],prompt:["Você chegou a uma cidade desconhecida. Chame alguém educadamente e pergunte onde fica a estação.","You have arrived in an unfamiliar city. Politely attract someone's attention and ask where the station is."]}
};
const chunks=new Map(earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,c] as const)));
export function oralApplication(phase:string,variant:TargetLocale,known:ReadonlySet<string>){
 const m=missions[phase];if(!m||!m.chunks.every(id=>known.has(id)&&chunks.has(id)))return null;
 return {sceneId:sceneForPhase(phase),prompt:m.prompt,phrase:m.chunks.map(id=>target(chunks.get(id)!,variant)).join(" "),chunks:m.chunks};
}
