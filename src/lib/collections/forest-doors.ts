// Portas Encantadas, nível 2 (Floresta): eixo dia/hora. Lógica, textos e catálogo; motor em src/ForestDoors.tsx.
// Só repertório da Floresta (forest.time, forest.frequency, forest.schedule). ES-MX congelado (I-084).
export const forestDoorLocales=["en-GB","en-US","es-ES"] as const;
export const forestDoorRequiredPhases=["island.identify","village.home","forest.time","forest.schedule"] as const;
import type {CollectionLocale,Game} from "./model.ts";
export type Trio=[string,string,string];
export const days:readonly Trio[]=[["Monday","el lunes","segunda-feira"],["Tuesday","el martes","terça-feira"],["Friday","el viernes","sexta-feira"],["Saturday","el sábado","sábado"]];
export const hours:readonly Trio[]=[["half past seven","a las siete y media","sete e meia"],["a quarter to nine","a las nueve menos cuarto","nove menos quinze"],["three thirty","a las tres y media","três e meia"],["nine","a las nueve","nove"]];
export const colours:readonly Trio[]=[["red","roja","vermelha"],["blue","azul","azul"],["green","verde","verde"],["yellow","amarilla","amarela"]];
export type Door2=[number,number,number];
export type Clue2={axis:0|1|2;value:number;negative:boolean};
export const matches2=(d:Door2,c:Clue2)=>(d[c.axis]===c.value)!==c.negative;
export function clueText2({axis,value,negative}:Clue2):Trio{
 if(axis===0){const [en,es,pt]=days[value];return [
  "The door "+(negative?"doesn't open":"opens")+" on "+en+".",
  "La puerta "+(negative?"no abre ":"abre ")+es+".",
  "A porta "+(negative?"não abre ":"abre ")+(pt==="sábado"?"no ":"na ")+pt+"."
 ];}
 if(axis===1){const [en,es,pt]=hours[value];return [
  "The door "+(negative?"doesn't open":"opens")+" at "+en+".",
  "La puerta "+(negative?"no abre ":"abre ")+es+".",
  "A porta "+(negative?"não abre":"abre")+" às "+pt+"."
 ];}
 const [en,es,pt]=colours[value];
 return [
  "The treasure is "+(negative?"not ":"")+"behind the "+en+" door.",
  "El tesoro "+(negative?"no ":"")+"está detrás de la puerta "+es+".",
  "O tesouro "+(negative?"não ":"")+"está atrás da porta "+pt+"."
 ];
}
// Cada porta mostra a placa "dia · hora"; o aluno cruza as pistas ouvidas.
export function forestDoorRun(random=Math.random){
 const pick=(n:number)=>Math.floor(random()*n);
 function mix<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 const layouts:Clue2["axis"][][]=[[0],[0,1],[1,2],[0,1,2],[0,1,2]];
 return layouts.map((axes,level)=>{
  const target:Door2=[pick(4),pick(4),pick(4)];
  const other:Door2=[(target[0]+1+pick(3))%4,(target[1]+1+pick(3))%4,(target[2]+1+pick(3))%4];
  const clues=mix(axes.map(axis=>{
   const negative=level>=3&&axis===1||level===4&&axis===0;
   return {axis,negative,value:negative?other[axis]:target[axis]};
  }));
  const doors:Door2[]=[target,...axes.map(axis=>{const d:Door2=[...target];d[axis]=other[axis];return d;})];
  if(level===0)doors.push([other[0],pick(4),pick(4)]);
  mix(doors);
  const solutions=doors.filter(d=>clues.every(c=>matches2(d,c)));
  if(solutions.length!==1)throw Error("Ambiguous room");
  return {doors,clues,answer:doors.indexOf(solutions[0])};
 });
}
export const doorSign=(d:Door2,lang:0|1|2)=>days[d[0]][lang]+" · "+hours[d[1]][lang];

export const forestDoorGames:readonly Game[]=forestDoorLocales.map(locale=>({kind:"games",id:"forest-doors-"+locale.toLowerCase(),engine:"forest-doors",version:1,locale,
 title:locale==="es-ES"?"Puertas encantadas 2":"Enchanted Doors 2",
 description:["Dias, horas e cores: ouça as pistas e ache o tesouro.","Days, times and colours: hear the clues and find the treasure."],minutes:4,
 requiredPhases:[...forestDoorRequiredPhases],rights:{kind:"original",credit:"Lexorune",reviewedOn:"2026-12-16"}}));
/** Todas as pistas faladas possíveis (afirmativas e negativas), para o inventário de áudio. */
export function forestDoorAudioTexts(locale:CollectionLocale){
 const lang=locale.startsWith("es")?1:0,out=new Set<string>();
 for(const [axis,n] of [[0,4],[1,4],[2,4]] as const)for(let value=0;value<n;value++)for(const negative of [false,true])out.add(clueText2({axis,value,negative})[lang]);
 return [...out];
}
