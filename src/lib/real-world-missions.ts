import type {KnowledgeEvidence} from "./adaptive-knowledge.ts";
import {activityEligibility} from "./adaptive-knowledge.ts";
export type Mission={id:string;world:string;requires:readonly string[];pt:string;en:string;real:readonly [string,string];alternative:readonly [string,string]};
export const worldMissions:readonly Mission[]=[
 {id:"island.greet-someone",world:"island",requires:["hello"],pt:"Um primeiro olá",en:"A first hello",real:["Se tiver oportunidade, cumprimente alguém que fale o idioma.","If you have the chance, greet someone who speaks the language."],alternative:["Cumprimente em voz alta, imaginando que está chegando a um encontro.","Say a greeting aloud, imagining you are arriving at a meeting."]},
 {id:"island.farewell",world:"island",requires:["bye"],pt:"Até a próxima",en:"Until next time",real:["Use uma despedida que você aprendeu quando terminar uma conversa.","Use a farewell you have learnt when ending a conversation."],alternative:["Diga uma despedida em voz alta ao terminar uma tarefa.","Say a farewell aloud when you finish a task."]},
 {id:"island.water",world:"island",requires:["water-please"],pt:"Um pedido simples",en:"A simple request",real:["Se for adequado, peça água no idioma estudado.","If appropriate, ask for water in the language you are learning."],alternative:["Imagine que está em um café. Faça o pedido em voz alta.","Imagine you are in a café. Make the request aloud."]},
 {id:"island.introduce",world:"island",requires:["my-name"],pt:"Prazer em conhecer",en:"Nice to meet you",real:["Apresente-se a alguém quando surgir uma oportunidade segura.","Introduce yourself when a safe opportunity comes up."],alternative:["Apresente-se em voz alta para você mesmo, sem consultar um modelo.","Introduce yourself aloud to yourself, without looking at a model."]}
];
export function eligibleWorldMissions(world:string,evidence:KnowledgeEvidence){return worldMissions.filter(m=>m.world===world&&activityEligibility({fixed:m.requires.map(id=>({id,minimum:"practised"})),pools:[]},evidence).ready);}
export const missionsKey=(adventure:string,locale:string,world:string)=>"lexorune:real-missions:v1:"+adventure+":"+locale+":"+world;
export function parseMissionChecks(raw:unknown,world:string):string[]{return Array.isArray(raw)?[...new Set(raw.filter((x):x is string=>typeof x==="string"&&worldMissions.some(m=>m.world===world&&m.id===x)))]:[];}
