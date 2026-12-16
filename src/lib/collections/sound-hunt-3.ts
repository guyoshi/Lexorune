// Caça ao Som, nível 3 (Floresta): pares parecidos e combinações. Lógica e dados; motor de interface ainda não registrado.
// Palavras do par fora do repertório da Floresta (hour, our, son, weak) entram com cartão de sentido antes do jogo (regra da Ilha).
// ES-ES: proposta sem aprovação (Gui listou só pares de inglês); excluída da rodada até aprovar. ES-MX congelado (I-084).
import {shuffled} from "./sound-hunt.ts";
export type Pair3={id:string;words:readonly [string,string];phrase:readonly [string,string];emoji:readonly [string,string];meaning:readonly [readonly [string,string],readonly [string,string]];taught:readonly [boolean,boolean];approved:boolean;lang:"en"|"es"};
export const pairs3:readonly Pair3[]=[
 {id:"work-walk",lang:"en",approved:true,words:["work","walk"],phrase:["I work.","I walk."],emoji:["💼","🚶"],meaning:[["trabalhar","to work"],["andar","to walk"]],taught:[true,true]},
 {id:"hour-our",lang:"en",approved:true,words:["hour","our"],phrase:["One hour.","Our park."],emoji:["⏰","👥"],meaning:[["hora (60 min)","hour"],["nosso(a)","our"]],taught:[false,false]},
 {id:"wear-where",lang:"en",approved:true,words:["wear","where"],phrase:["I wear a coat.","Where are you?"],emoji:["👕","📍"],meaning:[["vestir/usar","to wear"],["onde","where"]],taught:[true,true]},
 {id:"sun-son",lang:"en",approved:true,words:["sun","son"],phrase:["The sun.","My son."],emoji:["☀️","👦"],meaning:[["sol","sun"],["filho","son"]],taught:[false,false]},
 {id:"week-weak",lang:"en",approved:true,words:["week","weak"],phrase:["Once a week.","I am weak."],emoji:["📅","💪"],meaning:[["semana","week"],["fraco","weak"]],taught:[true,false]},
 {id:"pero-perro",lang:"es",approved:false,words:["pero","perro"],phrase:["Es pequeño, pero fuerte.","Un perro."],emoji:["➕","🐶"],meaning:[["mas","but"],["cachorro/cão","dog"]],taught:[false,true]},
 {id:"caro-carro",lang:"es",approved:false,words:["caro","carro"],phrase:["Es caro.","Un carro."],emoji:["💶","🛒"],meaning:[["caro","expensive"],["carrinho","cart"]],taught:[false,false]}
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
 if(ps.length<3)throw Error("Not enough approved pairs");
 const round:{answer:string;options:string[]}[]=[];
 for(const p of ps){const pos=random()<.5?0:1;const a="w:"+p.id+":"+pos,b="w:"+p.id+":"+(1-pos);round.push({answer:a,options:shuffled([a,b],random)});}
 if(lang==="en")for(const c of shuffled(combos3,random)){
  const a=String(Math.floor(random()*2))+String(Math.floor(random()*2)),all=["00","01","10","11"].map(o=>"c:"+c.id+":"+o);
  round.push({answer:"c:"+c.id+":"+a,options:shuffled(all,random)});
 }
 return round;
}
