// Scenery shown behind a phase screen, one image per theme. Art only: all text and controls stay in the DOM.
export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
export const phaseScenes:Record<string,PhaseScene>={"island.greet":{light:"/worlds/fase-1-praca-das-boas-vindas-claro.webp",dark:"/worlds/fase-1-praca-das-boas-vindas-escuro.webp",lightBase:"#fde8d7",darkBase:"#a692a6"}};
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
 "island.boss":["Portal do Guardião","Guardian's Gateway"]
});
export function phasePlace(id:string,locale:string){return Object.hasOwn(phasePlaces,id)?phasePlaces[id][locale==="en-GB"?1:0]:undefined;}
// Número do mundo por prefixo do id da fase (island.* = Arquipélago das Primeiras Palavras).
export function worldNumber(phaseId:string){return phaseId.startsWith("island.")?1:1;}
