import type {Bilingual} from "./study/core.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export const expandedModels=[
 {id:"smart-dictation",title:b("Ditado inteligente","Smart dictation")},
 {id:"global-comprehension",title:b("Compreensão global","Overall comprehension")},
 {id:"extract-information",title:b("Extrair informações","Extract information")},
 {id:"scene-description",title:b("Descrever uma cena","Describe a scene")},
 {id:"functional-writing",title:b("Escrita funcional","Functional writing")},
 {id:"phonetic-contrast",title:b("Discriminação fonética","Sound discrimination")},
 {id:"shadowing",title:b("Shadowing","Shadowing")},
 {id:"oral-transformation",title:b("Transformação oral","Oral transformation")},
 {id:"error-repair",title:b("Corrigir erros","Repair errors")},
 {id:"natural-combination",title:b("Combinações naturais","Natural combinations")},
 {id:"oral-retelling",title:b("Reconto oral","Oral retelling")}
] as const;
export const expandedModelRevision=2;
export type ExpandedModelId=typeof expandedModels[number]["id"];

export const expandedModelRefs=expandedModels.map(x=>({id:x.id,version:expandedModelRevision}));
