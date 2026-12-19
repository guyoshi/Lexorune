import {islandPhaseScenes} from "./worlds/island/scenes.ts";
import type {PhaseScene} from "./worlds/island/scenes.ts";
export type {PhaseScene} from "./worlds/island/scenes.ts";
export const phaseScenes:Record<string,PhaseScene>=islandPhaseScenes;
// Nomes narrativos canônicos por ID, PT-BR e EN-GB. Independentes do objetivo, da ordem e da autorização.
export const phasePlaces:Readonly<Record<string,readonly [string,string]>>=Object.freeze({
 "island.greet":["Praça das Boas-vindas","Welcome Square"],
 "island.courtesy":["Vila da Gentileza","Kindness Village"],
 "island.name":["Torre dos Nomes","Tower of Names"],
 "island.repair":["Mercado dos Ecos","Echo Market"],
 "island.state":["Pomar dos Sentimentos","Orchard of Feelings"],
 "island.identify":["Poço dos Achados","Well of Discoveries"],
 "island.have":["Encruzilhada das Provisões","Supply Crossroads"],
 "island.need":["Cais dos Desejos","Wishing Quay"],
 "island.location":["Ilha das Bússolas","Compass Island"],
 "island.help":["Ilhota da Esperança","Islet of Hope"],
 "island.book":["Ilha das Histórias","Island of Tales"],
 "island.boss":["Portal do Guardião","Guardian's Gateway"],
 "village.identity":["Portão dos Vizinhos","Neighbours' Gate"],"village.alphabet":["Correio dos Nomes","Name Post Office"],"village.people":["Jardim das Famílias","Family Garden"],"village.description":["Praça dos Retratos","Portrait Square"],"village.objects":["Oficina dos Achados","Lost and Found Workshop"],"village.home":["Rua das Janelas","Window Lane"],"village.ability":["Casa dos Ofícios","House of Skills"],"village.questions":["Ponte das Perguntas","Question Bridge"],"village.agreement":["Ponte dos Encontros","Meeting Bridge"],"village.presentforms":["Torre das Vozes","Tower of Voices"],"village.profile":["Salão dos Moradores","Residents' Hall"]
});
export function phasePlace(id:string,locale:string){return Object.hasOwn(phasePlaces,id)?phasePlaces[id][locale==="en-GB"?1:0]:undefined;}
export function worldNumber(phaseId:string){return phaseId.startsWith("forest.")?3:phaseId.startsWith("village.")?2:1;}

// Discovery-only visual context per phase/chunk, shared by all curriculum
// revisions and variants. Never infer a vocabulary answer from this
// catalogue during assessment. Any phase may declare entries here.
export const discoveryVisuals:Record<string,Record<string,{photo:string;fallback:string}>>={
 "island.greet":{
  hello:{photo:"",fallback:"meetup"},
  morning:{photo:"greeting-morning",fallback:"bakery"},
  "greet-afternoon":{photo:"greeting-afternoon",fallback:"street"},
  "greet-evening":{photo:"greeting-evening",fallback:"meetup"},
  "greet-night":{photo:"greeting-night",fallback:"meetup"},
  bye:{photo:"greeting-bye",fallback:"departure"},
  "greet-day":{photo:"market",fallback:"street"}
 }
};
export function discoveryVisualFor(phase:string,chunk:string){return Object.hasOwn(discoveryVisuals,phase)&&Object.hasOwn(discoveryVisuals[phase],chunk)?discoveryVisuals[phase][chunk]:undefined;}
