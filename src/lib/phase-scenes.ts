// Scenery shown behind a phase screen, one image per theme. Art only: all text and controls stay in the DOM.
export type PhaseScene={light:string;dark:string;lightBase:string;darkBase:string};
export const phaseScenes:Record<string,PhaseScene>={"island.greet":{light:"/worlds/fase-1-praca-das-boas-vindas-claro.webp",dark:"/worlds/fase-1-praca-das-boas-vindas-escuro.webp",lightBase:"#fde8d7",darkBase:"#a692a6"}};
// Lugar da fase no mapa (nome pequeno na tela de início). Só as fases com nome definido aparecem; as demais mostram "Fase N".
export const phasePlaces:Record<string,readonly [string,string]>={"island.greet":["Praça das Boas-vindas","Welcome Square"]};
// Número do mundo por prefixo do id da fase (island.* = Arquipélago das Primeiras Palavras).
export function worldNumber(phaseId:string){return phaseId.startsWith("island.")?1:1;}
