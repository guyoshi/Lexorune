import type {Game} from "./model.ts";

export const doorGames:readonly Game[]=(["en-GB","en-US","es-ES"] as const).map(locale=>({
 kind:"games",id:"enchanted-doors-"+locale.toLowerCase(),engine:"enchanted-doors",version:1,locale,
 title:locale==="es-ES"?"Puertas encantadas":"Enchanted Doors",
 description:["Combine as pistas e encontre o tesouro.","Combine clues to find the treasure."],minutes:4,
 requiredPhases:["island.identify","village.people","village.objects","village.home"],
 rights:{kind:"original",credit:"Lexorune",reviewedOn:"2026-12-16"}
}));
export const doorCore=["v-on","v-under","v-next","v-dog","v-red-phone","v-blue-pen"] as const;
// Exact in-session recognition, isolated from the official learning history.
export const doorsReady=(recognised:ReadonlySet<number>)=>lessons.every((_,page)=>recognised.has(page));

// Every optional form is introduced with audio, illustration and meaning before play.
export const colours=[["red","roja","vermelha"],["blue","azul","azul"],["green","verde","verde"],["yellow","amarilla","amarela"]];
export const animals=[["dog","perro","cachorro","🐶"],["cat","gato","gato","🐱"],["rabbit","conejo","coelho","🐰"]];
export const places=[
 ["The book is on the table.","El libro está sobre la mesa.","O livro está sobre a mesa."],
 ["The book is under the table.","El libro está debajo de la mesa.","O livro está debaixo da mesa."],
 ["The bag is under the chair.","La mochila está debajo de la silla.","A mochila está debaixo da cadeira."],
 ["The bag is on the chair.","La mochila está sobre la silla.","A mochila está sobre a cadeira."]
];
export type Door=[number,number,number];
export type Clue={axis:0|1|2;value:number;negative:boolean};
export const matches=(d:Door,c:Clue)=>(d[c.axis]===c.value)!==c.negative;
export function clueText({axis,value,negative}:Clue){
 if(axis===2)return places[value];
 const [en,es,pt]=(axis===0?colours:animals)[value];
 return axis===0?[
  "The treasure is "+(negative?"not ":"")+"behind the "+en+" door.",
  "El tesoro "+(negative?"no ":"")+"está detrás de la puerta "+es+".",
  "O tesouro "+(negative?"não ":"")+"está atrás da porta "+pt+"."
 ]:[
  "The "+en+" is "+(negative?"not ":"")+"guarding the treasure.",
  "El "+es+(negative?" no":"")+" guarda el tesoro.",
  "O "+pt+(negative?" não":"")+" guarda o tesouro."
 ];
}
export const lessons=[[0,1,2,3],[0,1,2],[0,1,2,3]].map((values,i)=>values.map(value=>({axis:i as Clue["axis"],value,negative:false})));
lessons.push([{axis:0,value:0,negative:true},{axis:1,value:1,negative:true}]);
export function doorRun(random=Math.random){
 const pick=(n:number)=>Math.floor(random()*n);
 function mix<T>(a:T[]){for(let i=a.length-1;i>0;i--){const j=pick(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
 const layouts:Clue["axis"][][]=[[0],[0,1],[1,2],[0,1,2],[0,1,2]];
 return layouts.map((axes,level)=>{
  const target:Door=[pick(4),pick(3),pick(4)];
  const other:Door=[(target[0]+1+pick(3))%4,(target[1]+1+pick(2))%3,target[2]^1];
  const clues=mix(axes.map(axis=>{
   const negative=axis!==2&&(level===4||level===3&&axis===1||level===1&&axis===0);
   return {axis,negative,value:negative?other[axis]:target[axis]};
  }));
  // A near miss for each constraint makes every clue necessary.
  const doors=[target,...axes.map(axis=>{const d:Door=[...target];d[axis]=other[axis];return d;})];
  if(level===0)doors.push([mix([0,1,2,3].filter(c=>c!==target[0]&&c!==other[0]))[0],pick(3),pick(4)]);
  if(level===0)doors[1]=[other[0],pick(3),pick(4)];
  mix(doors);
  const solutions=doors.filter(d=>clues.every(c=>matches(d,c)));
  if(solutions.length!==1)throw Error("Ambiguous room");
  return {doors,clues,answer:doors.indexOf(solutions[0])};
 });
}
