import {priorityRows,priorityAnchors,priorityRanks,priorityCloze} from "./priority-frequency.ts";
import type {PriorityRow} from "./priority-frequency.ts";
// Supplemental lexical bank, taught explicitly inside existing Island phases.
// No change to core route, phase approvals, existing receipts or curricular version.
export type LexicalRow=readonly [string,string,string,string,string,string];
export type LexicalSet={phase:string;id:string;title:readonly [string,string];rows:readonly LexicalRow[];priority?:readonly PriorityRow[];language?:"en"|"es"};
// id, English, Spanish, English semantic cue, English example, Spanish example.
export const lexicalSets:readonly LexicalSet[]=[
{phase:"island.greet",id:"greet",title:["Tempo e encontros","Time and meetings"],rows:[
["afternoon","afternoon","tarde","time between midday and evening","Good afternoon!","¡Buenas tardes!"],
["night","night","noche","the dark part of a day","Good night!","¡Buenas noches!"],
["day","day","día","a period of twenty-four hours","Have a good day.","Que tengas un buen día."],
["friend","friend","amigo","someone you know and like","Hello, my friend!","¡Hola, amigo!"],
["today","today","hoy","the present calendar day","See you today.","Nos vemos hoy."],
["tomorrow","tomorrow","mañana","the day after this one","See you tomorrow.","Hasta mañana."]
]},
{phase:"island.courtesy",id:"courtesy",title:["Gentileza e pedidos","Politeness and requests"],rows:[
["favour","favour","favor","a helpful action for someone","A favour, please.","Un favor, por favor."],
["moment","moment","momento","a very short period of time","One moment, please.","Un momento, por favor."],
["wait","wait","esperar","stay until something happens","Wait, please.","Espera, por favor."],
["enter","enter","entrar","go inside a place","May I enter?","¿Puedo entrar?"],
["pass","pass","pasar","go past or through a place","May I pass?","¿Puedo pasar?"],
["permission","permission","permiso","being allowed to do something","With your permission.","Con permiso."]
]},
{phase:"island.name",id:"name",title:["Sobre você","About you"],rows:[
["country","country","país","a nation or territory","My country.","Mi país."],
["city","city","ciudad","a large town","My city.","Mi ciudad."],
["language","language","idioma","a system of communication","What language?","¿Qué idioma?"],
["person","person","persona","an individual human being","One person.","Una persona."],
["age","age","edad","how many years someone has lived","My age.","Mi edad."],
["surname","surname","apellido","a family name","What's your surname?","¿Cuál es tu apellido?"]
]},
{phase:"island.repair",id:"repair",title:["Palavras para aprender","Words for learning"],rows:[
["word","word","palabra","a single meaningful unit of speech","What is this word?","¿Qué significa esta palabra?"],
["sentence","sentence","frase","a group of words expressing a thought","Repeat the sentence.","Repite la frase."],
["question","question","pregunta","something asked to get information","A question, please.","Una pregunta, por favor."],
["answer","answer","respuesta","a reply to something asked","What's the answer?","¿Cuál es la respuesta?"],
["speak","speak","hablar","express ideas aloud","Speak more slowly, please.","Habla más despacio, por favor."],
["listen","listen","escuchar","pay attention to sound","Listen, please.","Escucha, por favor."]
]},
{phase:"island.state",id:"state",title:["Sentimentos e sensações","Feelings and sensations"],rows:[
["happy","happy","feliz","feeling pleasure or joy","I'm happy.","Estoy feliz."],
["sad","sad","triste","feeling unhappy","I'm sad.","Estoy triste."],
["hungry","hungry","hambre","needing something to eat","I'm hungry.","Tengo hambre."],
["thirsty","thirsty","sed","needing something to drink","I'm thirsty.","Tengo sed."],
["cold","cold","frío","a low temperature or its sensation","I'm cold.","Tengo frío."],
["hot","hot","calor","a high temperature or its sensation","I'm hot.","Tengo calor."]
]},
{phase:"island.identify",id:"identify",title:["Objetos do dia a dia","Everyday objects"],rows:[
["phone","phone","teléfono","a device for making calls","It's a phone.","Es un teléfono."],
["bag","bag","bolsa","a container for carrying things","It's a bag.","Es una bolsa."],
["book","book","libro","pages bound together for reading","It's a book.","Es un libro."],
["pen","pen","bolígrafo","an instrument for writing with ink","It's a pen.","Es un bolígrafo."],
["key","key","llave","an object used to open a lock","It's a key.","Es una llave."],
["money","money","dinero","what people use to buy things","It's money.","Es dinero."]
]},
{phase:"island.have",id:"numbers-one",title:["Números de 1 a 5","Numbers one to five"],rows:[
["one","one","uno","the number 1","One ticket.","Un billete."],
["two","two","dos","the number 2","Two tickets.","Dos billetes."],
["three","three","tres","the number 3","Three tickets.","Tres billetes."],
["four","four","cuatro","the number 4","Four tickets.","Cuatro billetes."],
["five","five","cinco","the number 5","Five tickets.","Cinco billetes."]
]},
{phase:"island.have",id:"numbers-two",title:["Números de 6 a 10","Numbers six to ten"],rows:[
["six","six","seis","the number 6","Six tickets.","Seis billetes."],
["seven","seven","siete","the number 7","Seven tickets.","Siete billetes."],
["eight","eight","ocho","the number 8","Eight tickets.","Ocho billetes."],
["nine","nine","nueve","the number 9","Nine tickets.","Nueve billetes."],
["ten","ten","diez","the number 10","Ten tickets.","Diez billetes."]
]},
{phase:"island.need",id:"need",title:["Comida e bebida","Food and drink"],rows:[
["bread","bread","pan","food baked from flour","I'd like bread, please.","Quisiera pan, por favor."],
["milk","milk","leche","a white drink produced by mammals","I'd like milk, please.","Quisiera leche, por favor."],
["coffee","coffee","café","a drink made from roasted beans","Coffee, please.","Café, por favor."],
["fruit","fruit","fruta","edible produce such as apples","I'd like fruit.","Quisiera fruta."],
["food","food","comida","things people eat","I need food.","Necesito comida."],
["juice","juice","zumo","liquid squeezed from fruit","Juice, please.","Zumo, por favor."]
]},
{phase:"island.location",id:"location",title:["Encontrar o caminho","Finding your way"],rows:[
["left","left","izquierda","the side opposite right","To the left.","A la izquierda."],
["right","right","derecha","the side opposite left","To the right.","A la derecha."],
["near","near","cerca","not far away","It's near.","Está cerca."],
["far","far","lejos","a long way away","It's far.","Está lejos."],
["street","street","calle","a public road in a town","Where is the street?","¿Dónde está la calle?"],
["hotel","hotel","hotel","a place to stay for a night","Where is the hotel?","¿Dónde está el hotel?"]
]},
{phase:"island.help",id:"help",title:["Ajuda em situações reais","Help in real situations"],rows:[
["doctor","doctor","médico","a professional who treats illness","I need a doctor.","Necesito un médico."],
["police","police","policía","people responsible for public safety","I need the police.","Necesito a la policía."],
["hospital","hospital","hospital","a place providing medical treatment","Where is the hospital?","¿Dónde está el hospital?"],
["pharmacy","pharmacy","farmacia","a place that supplies medicines","Where is the pharmacy?","¿Dónde está la farmacia?"],
["emergency","emergency","emergencia","a situation requiring urgent help","It's an emergency.","Es una emergencia."],
["call","call","llamar","contact someone by phone or voice","Call, please.","Llama, por favor."]
]}
];
const pt:Record<string,string>={afternoon:"tarde",night:"noite",day:"dia",friend:"amigo",today:"hoje",tomorrow:"amanhã",favour:"favor",moment:"momento",wait:"esperar",enter:"entrar",pass:"passar",permission:"permissão",country:"país",city:"cidade",language:"idioma",person:"pessoa",age:"idade",surname:"sobrenome",word:"palavra",sentence:"frase",question:"pergunta",answer:"resposta",speak:"falar",listen:"escutar",happy:"feliz",sad:"triste",hungry:"com fome",thirsty:"com sede",cold:"frio",hot:"calor",phone:"telefone",bag:"bolsa",book:"livro",pen:"caneta",key:"chave",money:"dinheiro",one:"um",two:"dois",three:"três",four:"quatro",five:"cinco",six:"seis",seven:"sete",eight:"oito",nine:"nove",ten:"dez",bread:"pão",milk:"leite",coffee:"café",fruit:"fruta",food:"comida",juice:"suco / sumo",left:"esquerda",right:"direita",near:"perto",far:"longe",street:"rua",hotel:"hotel",doctor:"médico",police:"polícia",hospital:"hospital",pharmacy:"farmácia",emergency:"emergência",call:"chamar / telefonar"};
export function prioritySetsForLocale(locale:string):LexicalSet[]{
 if(!["en-GB","en-US","es-ES","es-MX"].includes(locale))return [];
 const lang=locale.startsWith("es")?"es":"en",byPhase=new Map<string,PriorityRow[]>();
 for(const row of priorityRows(locale)){const phase=priorityAnchors[lang][row[0]],group=byPhase.get(phase)??[];group.push(row);byPhase.set(phase,group);}
 return [...byPhase].flatMap(([phase,rows])=>{
  const ordered=[...rows].sort((a,b)=>priorityRanks[lang][a[0]]-priorityRanks[lang][b[0]]),count=Math.ceil(ordered.length/5),size=Math.ceil(ordered.length/count);
  return Array.from({length:count},(_,i)=>({phase,id:"frequency-"+lang+"-"+phase.split(".")[1]+"-"+(i+1),title:["Palavras frequentes "+(i+1),"Frequent words "+(i+1)] as const,rows:[],priority:ordered.slice(i*size,(i+1)*size),language:lang}));
 });
}
export function lexicalSetsForLocale(locale:string){return [...lexicalSets,...prioritySetsForLocale(locale)];}
export type LexicalEntry={id:string;phase:string;setId:string;phrase:string;meaning:readonly [string,string];example:string;note:readonly [string,string];aliases:readonly string[];cloze?:string;translationPt?:string};
export function lexicalEntries(set:LexicalSet,locale:string):LexicalEntry[]{
 if(!["en-GB","en-US","es-ES","es-MX"].includes(locale))return [];
 const es=locale.startsWith("es");
 if(set.priority){const lang=es?"es":"en";if(set.language!==lang)return [];return set.priority.map(([form,pt,cue,model,translationPt])=>{
  const example=locale==="es-MX"?model.replace(/\bbilletes\b/g,"boletos").replace(/\bbillete\b/g,"boleto"):model;
  const phrase=lang==="en"&&form==="i"?"I":form;
  const aliases=form==="sólo"||form==="solo"?["solo","sólo"]:form==="gonna"?["gonna","going to"]:[form];
  const note:readonly [string,string]=form==="sólo"?["A grafia usual é solo, sem acento. Você pode encontrar sólo em textos mais antigos ou em casos de ambiguidade; ambas serão aceitas aqui.","The usual spelling is solo. Sólo occurs in older texts or permitted ambiguous contexts; both are accepted here."]:form==="gonna"?["Forma informal da fala. Em escrita neutra, use going to.","Informal spoken form. In neutral writing, use going to."]:["Neste exercício, pratique apenas a palavra destacada no modelo.","Practise only the highlighted word in this model."];
  return {id:"lex-"+locale.toLowerCase()+"-freq-"+String(priorityRanks[lang][form]).padStart(3,"0"),phase:set.phase,setId:set.id,phrase,meaning:[pt,cue],example,note,aliases,cloze:priorityCloze(form,example),translationPt};
 });}
 return set.rows.map(row=>{
  // rows are compact: id, EN, ES, EN cue, EN example, ES example.
  const [key,en,spanish,cue,enExample,esExample]=row;
  const phrase=es?(locale==="es-MX"&&key==="juice"?"jugo":locale==="es-MX"&&key==="pen"?"pluma":spanish):(locale==="en-US"&&key==="favour"?"favor":locale==="en-US"&&key==="surname"?"last name":en);
  const example=es?(locale==="es-MX"?esExample.replace("Es un bolígrafo.","Es una pluma.").replace(/\bbilletes\b/g,"boletos").replace(/\bbillete\b/g,"boleto").replace(/\bZumo\b/g,"Jugo").replace(/\bbolígrafo\b/g,"pluma"):esExample):(locale==="en-US"?enExample.replace(/\bfavour\b/g,"favor").replace(/\bsurname\b/g,"last name"):enExample);
  const meaning=es&&key==="hungry"?"fome":es&&key==="thirsty"?"sede":pt[key];
  const note=es&&["hungry","thirsty","cold","hot"].includes(key)?["Em espanhol, a sensação é expressa com tener neste exemplo.","Spanish uses tener for the sensation in this example."] as const:["",""] as const;
  const aliases=[phrase,...(key==="friend"&&es?["amiga"]:key==="doctor"&&es?["médica"]:[])];
  return {id:"lex-"+locale.toLowerCase()+"-"+key,phase:set.phase,setId:set.id,phrase,meaning:[meaning,cue] as const,example,note,aliases};
 });
}
export function lexicalCatalogue(locale:string){return lexicalSetsForLocale(locale).flatMap(s=>lexicalEntries(s,locale));}
export function isLexicalItemId(id:string){return /^lex-(en-gb|en-us|es-es|es-mx)-[a-z0-9-]+$/.test(id);}
