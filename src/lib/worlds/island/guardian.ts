import type {GuardianDefinition,GuardianSkill} from "../../study/guardian.ts";
import type {Bilingual,CoreChunk,EarlyActivity} from "../../study/core.ts";
import {earlyPhases} from "./content.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
const skill=(id:string,phaseId:string,pt:string,en:string,modality:GuardianSkill["modality"]="writing"):GuardianSkill=>({id,phaseId:"island."+phaseId,label:b(pt,en),modality});
export const islandGuardian:GuardianDefinition={id:"island.boss",worldId:"island",residentId:"rabbit",promise:b("Você vai aprender a cumprimentar, se apresentar, pedir ajuda, esclarecer dúvidas, perguntar onde ficam coisas, expressar necessidades e entender bilhetes simples.","You will learn to greet people, introduce yourself, ask for help, ask for clarification and directions, express needs and understand simple notes."),skills:[
 skill("greeting","greet","Cumprimentar","Greetings"),skill("introduction","name","Apresentar-se","Introductions"),skill("needs","need","Expressar necessidades","Needs and requests"),skill("location","location","Perguntar localização","Location"),skill("repair","repair","Pedir esclarecimento","Clarification"),skill("help","help","Pedir ajuda","Asking for help"),skill("reading","book","Entender bilhetes","Reading notes","reading")
]};
function chunk(id:string):CoreChunk{const c=earlyPhases.flatMap(p=>p.chunks).find(x=>x.id===id);if(!c)throw Error("missing taught chunk "+id);return c;}
function task(form:string,skill:string,id:string,pt:string,en:string):EarlyActivity{return {id:"guardian-preview."+form+"."+skill,kind:"recall",skill,chunk:{...chunk(id),context:b(pt,en)},options:[]};}
function intro(form:string,name:string):EarlyActivity{
 const a=task(form,"introduction","my-name","Você é "+name+". Apresente-se ao novo vizinho.","You are "+name+". Introduce yourself to a new neighbour.");
 return {...a,chunk:{...a.chunk,en:"My name is "+name+".",es:"Me llamo "+name+".",aliasesEn:["My name is "+name,"I'm "+name,"I am "+name],aliasesEs:["Me llamo "+name,"Soy "+name,"Mi nombre es "+name]}};
}
function read(form:string,passage:{en:string;es:string},word:{en:string;es:string},question:{en:string;es:string},pt:string,en:string):EarlyActivity{return {id:"guardian-preview."+form+".reading",kind:"recall",skill:"reading",options:[],passage,question,chunk:{id:"read-"+form,en:word.en,es:word.es,meaning:b("Compreensão","Reading"),context:b(pt,en),aliasesEn:word.en==="map"?["map","a map"]:[word.en],aliasesEs:word.es==="mapa"?["mapa","un mapa"]:[word.es]}};}
export const islandGuardianForms:readonly {id:string;activities:readonly EarlyActivity[]}[]=[
 {id:"dock-a",activities:[
 task("dock-a","greeting","hello","Você chega ao balcão do cais. Cumprimente sem indicar horário.","You arrive at the harbour desk. Greet the attendant without mentioning the time."),
 intro("dock-a","Rita"),task("dock-a","needs","need-water","Depois da caminhada você precisa de água. Diga isso.","After your walk, you need water. Say so."),
 task("dock-a","location","where-water","Você procura água no porto. Pergunte onde está.","You are looking for water at the harbour. Ask where it is."),
 task("dock-a","repair","slowly","A pessoa falou rápido demais. Peça que fale mais devagar.","Someone spoke too quickly. Ask them to speak more slowly."),
 task("dock-a","help","lost","Você se perdeu. Explique seu problema.","You are lost. Explain your problem."),
 read("dock-a",{en:"Hello. I'm Eva. I have a map. I need water.",es:"Hola. Soy Eva. Tengo un mapa. Necesito agua."},{en:"map",es:"mapa"},{en:"What does Eva have?",es:"¿Qué tiene Eva?"},"O que Eva tem?","What does Eva have?")]},
 {id:"dock-b",activities:[
 task("dock-b","greeting","morning","São 9h. Você encontra um viajante no cais. Cumprimente-o.","It is 9 am. You meet a traveller at the harbour. Greet them."),
 intro("dock-b","Nina"),task("dock-b","needs","like-water","Você quer pedir água educadamente ao atendente.","Politely ask the attendant for water."),
 task("dock-b","location","where-station","Você precisa pegar o trem. Pergunte onde fica a estação.","You need to catch the train. Ask where the station is."),
 task("dock-b","repair","meaning","Você não conhece uma expressão. Pergunte o que ela significa.","You do not know an expression. Ask what it means."),
 task("dock-b","help","can-help","Você precisa de auxílio com a mochila. Peça ajuda.","You need assistance with your bag. Ask for help."),
 read("dock-b",{en:"Good morning. I'm Tom. I need water. I have a ticket.",es:"Buenos días. Soy Tom. Necesito agua. Tengo un billete."},{en:"water",es:"agua"},{en:"What does Tom need?",es:"¿Qué necesita Tom?"},"De que Tom precisa?","What does Tom need?")]}
];
export function guardianSteps(activities:readonly EarlyActivity[]){return activities.map(a=>({id:a.id,skill:a.skill??""}));}

// Existing taught IDs only. Reading notes have their own original lesson, not a fake FSRS item.
const targeted:Record<string,readonly string[]>={greeting:["hello","morning"],introduction:["my-name"],needs:["need-water","like-water"],location:["where-station","where-water"],repair:["understand","repeat","slowly","meaning"],help:["can-help","need-help","lost"]};
export function islandGuardianReviewItems(skills:readonly string[]):string[]{return [...new Set(skills.flatMap(s=>targeted[s]??[]))];}
