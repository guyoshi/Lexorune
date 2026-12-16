// Caça ao Som, nível 3 (Floresta): pares parecidos e combinações. Lógica e dados; motor de interface ainda não registrado.
// Palavras do par fora do repertório da Floresta (hour, our, son, weak) entram com cartão de sentido antes do jogo (regra da Ilha).
// ES-ES: pero/perro e caro/carro aprovados por Gui em 16/12/2026. ES-MX congelado (I-084).
import {shuffled} from "./sound-hunt.ts";
import type {CollectionLocale,Game} from "./model.ts";
export type Pair3={id:string;words:readonly [string,string];phrase:readonly [string,string];emoji:readonly [string,string];meaning:readonly [readonly [string,string],readonly [string,string]];taught:readonly [boolean,boolean];approved:boolean;lang:"en"|"es"};
export const pairs3:readonly Pair3[]=[
 {id:"work-walk",lang:"en",approved:true,words:["work","walk"],phrase:["I work.","I walk."],emoji:["💼","🚶"],meaning:[["trabalhar","to work"],["andar","to walk"]],taught:[true,true]},
 {id:"hour-our",lang:"en",approved:true,words:["hour","our"],phrase:["One hour.","Our park."],emoji:["⏰","👥"],meaning:[["hora (60 min)","hour"],["nosso(a)","our"]],taught:[false,false]},
 {id:"wear-where",lang:"en",approved:true,words:["wear","where"],phrase:["I wear a coat.","Where are you?"],emoji:["👕","📍"],meaning:[["vestir/usar","to wear"],["onde","where"]],taught:[true,true]},
 {id:"sun-son",lang:"en",approved:true,words:["sun","son"],phrase:["The sun.","My son."],emoji:["☀️","👦"],meaning:[["sol","sun"],["filho","son"]],taught:[false,false]},
 {id:"week-weak",lang:"en",approved:true,words:["week","weak"],phrase:["Once a week.","I am weak."],emoji:["📅","💪"],meaning:[["semana","week"],["fraco","weak"]],taught:[true,false]},
 {id:"pero-perro",lang:"es",approved:true,words:["pero","perro"],phrase:["Es pequeño, pero fuerte.","Un perro."],emoji:["➕","🐶"],meaning:[["mas","but"],["cachorro/cão","dog"]],taught:[false,true]},
 {id:"caro-carro",lang:"es",approved:true,words:["caro","carro"],phrase:["Es caro.","Un carro."],emoji:["💶","🛒"],meaning:[["caro","expensive"],["carrinho","cart"]],taught:[false,false]}
];
export type Combo3={id:string;parts:readonly [string,string];sentence:(a:string,b:string)=>string};
// Combinações: dois elementos parecidos na mesma frase; o aluno escolhe a ordem certa.
export const combos3:readonly Combo3[]=[
 {id:"walk-work",parts:["walk","work"],sentence:(a,b)=>"I "+a+" to "+b+"."},
 {id:"week-weak",parts:["week","weak"],sentence:(a,b)=>"A "+a+" "+b+"."}
];
export const pairsFor=(lang:"en"|"es")=>pairs3.filter(p=>p.lang===lang&&p.approved);
export const needsMeaningCard=(p:Pair3)=>p.taught.some(t=>!t);
/** id: "w:<pair>:<0|1>" (palavra) ou "c:<combo>:<ordem>" (combinação, ordem 00/01/10/11). */
export function huntPhrase3(id:string){
 const [kind,key,pos]=id.split(":");
 if(kind==="w"){const p=pairs3.find(x=>x.id===key);if(!p)throw Error("pair");return p.phrase[Number(pos)];}
 const c=combos3.find(x=>x.id===key);if(!c)throw Error("combo");
 return c.sentence(c.parts[Number(pos[0])],c.parts[Number(pos[1])]);
}
export function huntLabel3(id:string){
 const [kind,key,pos]=id.split(":");
 if(kind==="w"){const p=pairs3.find(x=>x.id===key)!;return {emoji:p.emoji[Number(pos)],word:p.words[Number(pos)],meaning:p.meaning[Number(pos)]};}
 return {emoji:"🎧",word:huntPhrase3(id),meaning:["combinação","combination"] as const};
}
export function huntRound3(random=Math.random,lang:"en"|"es"="en"){
 const ps=shuffled(pairsFor(lang),random);
 if(ps.length<2)throw Error("Not enough approved pairs");
 const round:{answer:string;options:string[]}[]=[];
 // Com cinco pares, cada par entra uma vez; com poucos pares (es-ES), as duas palavras do par entram em rodadas separadas.
 const both=ps.length<5;
 for(const p of ps){
  const first=random()<.5?0:1;
  for(const pos of both?[first,1-first]:[first]){const a="w:"+p.id+":"+pos,b="w:"+p.id+":"+(1-pos);round.push({answer:a,options:shuffled([a,b],random)});}
 }
 if(lang==="en")for(const c of shuffled(combos3,random)){
  const a=String(Math.floor(random()*2))+String(Math.floor(random()*2)),all=["00","01","10","11"].map(o=>"c:"+c.id+":"+o);
  round.push({answer:"c:"+c.id+":"+a,options:shuffled(all,random)});
 }
 return round;
}

export const huntLocales3=["en-GB","en-US","es-ES"] as const;
export const huntRequiredPhases3=["island.identify","forest.time","forest.pronunciation"] as const;
export const soundHunt3Games:readonly Game[]=huntLocales3.map(locale=>({kind:"games",id:"sound-hunt-3-"+locale.toLowerCase(),version:1,locale,title:locale.startsWith("es")?"Caza de sonidos 3":"Sound Hunt 3",description:["Pares parecidos e combinações da Floresta.","Similar pairs and combinations from the forest."],minutes:3,requiredPhases:[...(locale.startsWith("es")?["island.identify","forest.time"]:huntRequiredPhases3)],rights:{kind:"original",credit:"Lexorune · jogo e ilustrações originais",reviewedOn:"2026-12-16"},engine:"sound-hunt-3"}));
const partEmoji=(w:string)=>pairs3.flatMap(p=>[0,1].map(i=>[p.words[i],p.emoji[i]] as const)).find(x=>x[0]===w)?.[1]??"🎧";
/** Rótulo visual de uma opção: emoji da palavra, ou as duas figuras da combinação, sem texto. */
export const huntEmoji3=(id:string)=>{const [kind,key,pos]=id.split(":");if(kind==="w")return huntLabel3(id).emoji;const c=combos3.find(x=>x.id===key)!;return partEmoji(c.parts[Number(pos[0])])+" ▸ "+partEmoji(c.parts[Number(pos[1])]);};
export function huntAudioTexts3(locale:CollectionLocale){
 const lang=locale.startsWith("es")?"es":"en",out:string[]=[];
 for(const p of pairsFor(lang))for(const pos of [0,1])out.push(p.phrase[pos]);
 if(lang==="en")for(const c of combos3)for(const o of ["00","01","10","11"])out.push(huntPhrase3("c:"+c.id+":"+o));
 return out;
}
