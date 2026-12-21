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
// Competência de cada fase: o que o adulto vai aprender, em linguagem direta. É mostrada ABAIXO do nome poético
// (também nas fases bloqueadas). Regra permanente: toda fase de qualquer mundo precisa de uma entrada aqui
// (tests/phase-competency.test.mjs falha se um mundo novo esquecer). O texto PT-BR deve ser igual ao título do currículo.
export const phaseCompetencies:Readonly<Record<string,readonly [string,string]>>=Object.freeze({
 "island.greet":["Cumprimentar e despedir-se","Greet and say goodbye"],
 "island.courtesy":["Agradecer e pedir licença","Say thank you and excuse me"],
 "island.name":["Dizer e perguntar o nome","Introduce yourself and ask someone's name"],
 "island.repair":["Pedir repetição e dizer que não entendeu","Ask for repetition and say you don't understand"],
 "island.state":["Dizer como está","Say how you are"],
 "island.identify":["Identificar algo","Identify something"],
 "island.have":["Dizer o que tem e perguntar","Say what you have and ask"],
 "island.need":["Expressar necessidade e vontade","Express needs and wishes"],
 "island.location":["Perguntar onde fica algo","Ask where something is"],
 "island.help":["Pedir ajuda","Ask for help"],
 "island.book":["Ler uma história curta","Read a short story"],
 "island.boss":["Encontro com o Guardião do Porto","Meet the Harbour Guardian"],
 "village.identity":["Identidade, origem e idade","Identity, origin and age"],"village.alphabet":["Alfabeto e dados de contato","Alphabet and contact details"],"village.people":["Família e relações","Family and relationships"],"village.description":["Descrever pessoas","Describing people"],"village.objects":["Objetos, demonstrativos e posse","Objects, demonstratives and ownership"],"village.home":["Casa, bairro e localização","Home, neighbourhood and location"],"village.ability":["O que sei fazer","What I can do"],"village.questions":["Perguntas sem traduzir a ordem do português","Questions without translating Portuguese word order"],"village.agreement":["Concordância e tratamentos","Agreement and forms of address"],"village.presentforms":["Pessoas do discurso e presente","Present forms and speakers"],"village.profile":["Perfil, formulário e mensagem breve","Profile, form and short message"],
 "forest.routine":["Rotina e ações diárias","Daily routine and actions"],"forest.thirdperson":["Rotina de outras pessoas","Other people's routines"],"forest.time":["Horas, datas e números","Times, dates and numbers"],"forest.frequency":["Frequência e organização","Frequency and organisation"],"forest.likes":["Gostos, interesses e lazer","Likes, interests and free time"],"forest.now":["O que está acontecendo","What is happening"],"forest.weather":["Clima, estações e roupas","Weather, seasons and clothes"],"forest.pronunciation":["Terminações do presente e compreensão rápida","Present endings and fast listening"],"forest.reflexive":["Verbos reflexivos na rotina","Reflexive verbs in the routine"],"forest.schedule":["Agenda e leitura de avisos","Schedules and reading notices"]
});
export function phaseCompetency(id:string,locale:string){return Object.hasOwn(phaseCompetencies,id)?phaseCompetencies[id][locale==="en-GB"?1:0]:undefined;}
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
