// Exact player text; preserve the shared locale/text audio keys.
import {naturalExpressions} from "./natural-expressions.ts";
import {extraCatalogue} from "./expression-extras.ts";
import {villageExpressions} from "./village-discoveries.ts";
import type {TargetLocale} from "./study/core.ts";
export function expressionAudioRows(locale:TargetLocale){
 if(locale==="es-MX")return [];
 const rows:{text:string;world:string;classification:"lesson"|"secret";lesson:string}[]=[];
 for(const x of naturalExpressions(locale))rows.push({text:x.phrase,world:x.phase.startsWith("island.")?"island":"village",classification:x.classification==="extra"?"secret":"lesson",lesson:x.lesson??x.phase});
 for(const x of extraCatalogue(locale))if(x.stageId.startsWith("island.extra."))rows.push({text:x.entry.phrase,world:"island",classification:"secret",lesson:x.stageId});
 for(const id of ["village.extra.01","village.extra.02"])for(const x of villageExpressions(id,locale))rows.push({text:x.text,world:"village",classification:"secret",lesson:id});
 return rows;
}
