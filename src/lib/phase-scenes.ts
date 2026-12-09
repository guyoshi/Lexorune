export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
export const phaseScenes:Record<string,PhaseScene>={"island.greet":{light:"/worlds/fase-1-praca-das-boas-vindas-claro.webp",dark:"/worlds/fase-1-praca-das-boas-vindas-escuro.webp",lightBase:"#fde8d7",darkBase:"#a692a6"},"island.courtesy":{light:"/worlds/fase-1-praca-das-boas-vindas-claro.webp",dark:"/worlds/fase-1-praca-das-boas-vindas-escuro.webp",lightBase:"#fde8d7",darkBase:"#a692a6"},"island.name":{light:"/worlds/fase-orchard-claro.webp",dark:"/worlds/fase-orchard-escuro.webp",lightBase:"#a6e3fa",darkBase:"#537c92"},"island.repair":{light:"/worlds/fase-pier-claro.webp",dark:"/worlds/fase-pier-escuro.webp",lightBase:"#aedfe0",darkBase:"#5f73af"},"island.state":{light:"/worlds/fase-orchard-claro.webp",dark:"/worlds/fase-orchard-escuro.webp",lightBase:"#a6e3fa",darkBase:"#537c92"},"island.identify":{light:"/worlds/fase-market-claro.webp",dark:"/worlds/fase-market-escuro.webp",lightBase:"#bcd6b6",darkBase:"#656c9b"},"island.have":{light:"/worlds/fase-market-claro.webp",dark:"/worlds/fase-market-escuro.webp",lightBase:"#bcd6b6",darkBase:"#656c9b"},"island.need":{light:"/worlds/fase-market-claro.webp",dark:"/worlds/fase-market-escuro.webp",lightBase:"#bcd6b6",darkBase:"#656c9b"},"island.location":{light:"/worlds/fase-crossroads-claro.webp",dark:"/worlds/fase-crossroads-escuro.webp",lightBase:"#addcf0",darkBase:"#5878a6"},"island.help":{light:"/worlds/fase-lighthouse-claro.webp",dark:"/worlds/fase-lighthouse-escuro.webp",lightBase:"#bbe6fd",darkBase:"#48688f"},"island.book":{light:"/worlds/fase-book-claro.webp",dark:"/worlds/fase-book-escuro.webp",lightBase:"#bfdbc4",darkBase:"#536d96"},"island.boss":{light:"/worlds/fase-guardian-claro.webp",dark:"/worlds/fase-guardian-escuro.webp",lightBase:"#a7d4bc",darkBase:"#5371b2"}};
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
export function worldNumber(phaseId:string){return phaseId.startsWith("village.")?2:1;}
