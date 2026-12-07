// Scenery shown behind a phase screen, one image per theme. Art only: all text and controls stay in the DOM.
export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
export const phaseScenes:Record<string,PhaseScene>={"island.greet":{light:"/worlds/fase-1-praca-das-boas-vindas-claro.webp",dark:"/worlds/fase-1-praca-das-boas-vindas-escuro.webp",lightBase:"#fde8d7",darkBase:"#a692a6"}};
// Nomes narrativos canônicos por ID, PT-BR e EN-GB. Independentes do objetivo, da ordem e da autorização.
export const phasePlaces:Readonly<Record<string,readonly [string,string]>>=Object.freeze({
 "island.greet":["Praça das Boas-vindas","Welcome Square"],
 "island.courtesy":["Vila da Gentileza","Kindness Village"],
 "island.name":["Jardim dos Nomes","Garden of Names"],
 "island.repair":["Travessia dos Ecos","Echo Crossing"],
 "island.state":["Colina dos Sentimentos","Hill of Feelings"],
 "island.identify":["Praia dos Achados","Discovery Beach"],
 "island.have":["Barco das Provisões","Supply Boat"],
 "island.need":["Lagoa dos Desejos","Wishing Lagoon"],
 "island.location":["Trilha das Bússolas","Compass Trail"],
 "island.help":["Farol da Esperança","Lighthouse of Hope"],
 "island.book":["Ruínas das Histórias","Ruins of Tales"],
 "island.boss":["Portal do Guardião","Guardian's Gateway"]
});
export function phasePlace(id:string,locale:string){return Object.hasOwn(phasePlaces,id)?phasePlaces[id][locale==="en-GB"?1:0]:undefined;}
// Número do mundo por prefixo do id da fase (island.* = Arquipélago das Primeiras Palavras).
export function worldNumber(phaseId:string){return phaseId.startsWith("island.")?1:1;}
