import type {Book,CollectionLocale,Pair,Segment} from "./model.ts";
// Livros da Floresta (aprovados 16/12/2026): "A manhã de Hazel" e "O dia do parque". Originais Lexorune, ~90% repertório já ensinado.
// Expressões fora do banco (extras aprovados: "I'm in a hurry" / "Tengo prisa") só entram no glossário, sem phaseId. ES-MX congelado (I-084).
const island=["island.greet","island.courtesy","island.name","island.repair","island.state","island.identify","island.have","island.need","island.location","island.help","island.book","island.boss"] as const;
const villageEn=["village.identity","village.alphabet","village.people","village.description","village.objects","village.home","village.ability","village.questions","village.profile"] as const;
const villageEs=["village.identity","village.alphabet","village.people","village.description","village.objects","village.home","village.ability","village.agreement","village.presentforms","village.profile"] as const;
const g=(term:string,pt:string,en:string,phaseId?:string)=>({term,meaning:[pt,en] as Pair,...(phaseId?{phaseId}:{})});
type Page=readonly Segment[];
const s=(speaker:string,text:string,glossary?:Segment["glossary"]):Segment=>({speaker,text,...(glossary?{glossary}:{})});
function morning(es:boolean):readonly Page[]{
 return es?[
  [s("hazel","Me levanto a las siete.",[g("Me levanto","Eu me levanto","I get up","forest.reflexive")]),s("hazel","Me ducho por la mañana.",[g("por la mañana","de manhã","in the morning","forest.reflexive")])],
  [s("hazel","Desayuno en casa.",[g("Desayuno","Tomo café da manhã","I have breakfast","forest.routine")])],
  [s("oliver","¿A qué hora abre el parque?",[g("¿A qué hora","A que horas","What time","forest.time")]),s("hazel","El parque abre a las nueve.",[g("abre","abre","opens","forest.schedule")])],
  [s("hazel","Son las nueve menos cuarto. ¡Tengo prisa!",[g("nueve menos cuarto","quinze para as nove","a quarter to nine","forest.time"),g("Tengo prisa","Estou com pressa","I'm in a hurry")])],
  [s("oliver","Ella va a trabajar a las nueve.",[g("va a trabajar","vai trabalhar","goes to work","forest.thirdperson")])],
  [s("hazel","Primero trabajo, luego estudio.",[g("Primero","Primeiro","First","forest.schedule"),g("luego","depois","then","forest.schedule")])],
  [s("hazel","Vuelvo a casa por la tarde. Me acuesto a las diez.",[g("Me acuesto","Eu me deito","I go to bed","forest.reflexive")]),s("oliver","¡Buenas noches, Avellana!",[g("Buenas noches","Boa noite","Good night","island.greet")])]
 ]:[
  [s("hazel","I wake up at seven.",[g("wake up","acordar","wake up","forest.routine")]),s("hazel","I take a shower in the morning.",[g("shower","banho/ducha","shower","forest.routine")])],
  [s("hazel","I always have breakfast at home.",[g("always","sempre","always","forest.frequency"),g("breakfast","café da manhã","breakfast","forest.routine")])],
  [s("oliver","What time does the park open?",[g("What time","A que horas","What time","forest.time")]),s("hazel","The park opens at nine.",[g("opens","abre","opens","forest.schedule")])],
  [s("hazel","It's a quarter to nine. I'm in a hurry!",[g("a quarter to nine","quinze para as nove","a quarter to nine","forest.time"),g("I'm in a hurry","Estou com pressa","I'm in a hurry")])],
  [s("oliver","She goes to work at nine.",[g("goes to work","vai trabalhar","goes to work","forest.thirdperson")])],
  [s("hazel","First I work, then I study.",[g("First","Primeiro","First","forest.schedule"),g("then","depois","then","forest.schedule")])],
  [s("hazel","I go home in the evening. I go to bed at ten.",[g("go to bed","ir dormir","go to bed","forest.routine")]),s("oliver","Good night, Hazel!",[g("Good night","Boa noite","Good night","island.greet")])]
 ];
}
function parkDay(es:boolean):readonly Page[]{
 return es?[
  [s("oliver","¿Qué tiempo hace?",[g("¿Qué tiempo hace?","Como está o tempo?","What's the weather like?","forest.weather")]),s("hazel","Hoy hace sol.",[g("hace sol","faz sol","it's sunny","forest.weather")])],
  [s("hazel","Estamos paseando por el parque.",[g("paseando","passeando","walking","forest.now")])],
  [s("hazel","¡Mira! Hace frío y viento.",[g("frío","frio","cold","forest.weather"),g("viento","vento","wind","forest.weather")])],
  [s("oliver","¡Llueve! Lleva un paraguas.",[g("Llueve","Está chovendo","It's raining","forest.weather"),g("paraguas","guarda-chuva","umbrella","forest.weather")])],
  [s("hazel","Normalmente paseamos por el parque, pero hoy leemos un libro.",[g("Normalmente","Normalmente","Usually","forest.now"),g("hoy","hoje","today","forest.now")])],
  [s("hazel","Me pongo un impermeable cuando llueve.",[g("impermeable","capa de chuva","raincoat","forest.weather")])],
  [s("oliver","¡Mira! Hace sol otra vez.",[g("otra vez","de novo","again")]),s("hazel","¡Vamos al parque!",[g("Vamos","Vamos","Let's go")])]
 ]:[
  [s("oliver","What's the weather like?",[g("What's the weather like?","Como está o tempo?","What's the weather like?","forest.weather")]),s("hazel","It's sunny today.",[g("sunny","ensolarado","sunny","forest.weather")])],
  [s("hazel","We're walking in the park.",[g("walking","andando","walking","forest.now")])],
  [s("hazel","Look! It's cold and windy.",[g("cold","frio","cold","forest.weather"),g("windy","com vento","windy","forest.weather")])],
  [s("oliver","It's raining! Take an umbrella.",[g("raining","chovendo","raining","forest.weather"),g("umbrella","guarda-chuva","umbrella","forest.weather")])],
  [s("hazel","Usually we walk in the park, but today we're reading a book.",[g("Usually","Normalmente","Usually","forest.now"),g("today","hoje","today","forest.now")])],
  [s("hazel","I wear a raincoat when it rains.",[g("raincoat","capa de chuva","raincoat","forest.weather")])],
  [s("oliver","Look! It's sunny again.",[g("again","de novo","again")]),s("hazel","Let's go to the park!",[g("Let's go","Vamos","Let's go")])]
 ];
}
const mq=[
 {prompt:["A que horas Hazel acorda?","What time does Hazel wake up?"] as Pair,choices:[{label:["Às sete","At seven"] as Pair,symbol:"⏰"},{label:["Às nove","At nine"] as Pair,symbol:"🕘"},{label:["Às dez","At ten"] as Pair,symbol:"🌙"}],answer:0},
 {prompt:["A que horas o parque abre?","What time does the park open?"] as Pair,choices:[{label:["Às nove","At nine"] as Pair,symbol:"🌳"},{label:["Às sete","At seven"] as Pair,symbol:"⏰"},{label:["Às dez","At ten"] as Pair,symbol:"🌙"}],answer:0},
 {prompt:["A que horas Hazel vai dormir?","What time does Hazel go to bed?"] as Pair,choices:[{label:["Às dez","At ten"] as Pair,symbol:"🌙"},{label:["Às sete","At seven"] as Pair,symbol:"⏰"},{label:["Às nove","At nine"] as Pair,symbol:"🕘"}],answer:0}
];
const pq=[
 {prompt:["Como está o tempo no começo?","What is the weather like at the start?"] as Pair,choices:[{label:["Ensolarado","Sunny"] as Pair,symbol:"☀"},{label:["Chuvoso","Rainy"] as Pair,symbol:"🌧"},{label:["Com neve","Snowy"] as Pair,symbol:"❄"}],answer:0},
 {prompt:["O que Oliver diz para levar?","What does Oliver say to take?"] as Pair,choices:[{label:["Um guarda-chuva","An umbrella"] as Pair,symbol:"☂"},{label:["Um livro","A book"] as Pair,symbol:"📖"},{label:["Um mapa","A map"] as Pair,symbol:"🗺"}],answer:0},
 {prompt:["O que eles fazem hoje, em vez de passear?","What do they do today instead of walking?"] as Pair,choices:[{label:["Leem um livro","They read a book"] as Pair,symbol:"📖"},{label:["Cozinham","They cook"] as Pair,symbol:"🍳"},{label:["Dormem","They sleep"] as Pair,symbol:"🌙"}],answer:0}
];
const phases=(es:boolean,upTo:readonly string[])=>[...island,...(es?villageEs:villageEn),...upTo];
const early=["forest.routine","forest.thirdperson","forest.time"],reflexive=["forest.reflexive"],lateEn=["forest.frequency","forest.likes","forest.now","forest.weather","forest.schedule"],lateEs=["forest.frequency","forest.likes","forest.now","forest.weather","forest.schedule"];
export const hazelBooks:readonly Book[]=(["en-GB","en-US","es-ES"] as const).flatMap((locale:CollectionLocale)=>{
 const es=locale.startsWith("es"),base={kind:"library" as const,version:1,locale,genre:"humour" as const,narration:"device" as const,rights:{kind:"original" as const,credit:"© Lexorune",reviewedOn:"2026-12-16"},illustrations:undefined};
 return [
  {...base,id:"hazels-morning-"+locale.toLowerCase(),title:es?"La mañana de Avellana":"Hazel's Morning",description:["Hazel conta as horas da manhã dela até o parque abrir.","Hazel tells the hours of her morning until the park opens."] as Pair,minutes:2,
   requiredPhases:phases(es,es?[...early,...reflexive,"forest.frequency","forest.schedule"]:[...early,"forest.frequency","forest.schedule"]),pages:morning(es),
   titleGlossary:es?[g("mañana","manhã","morning","forest.reflexive")]:[g("Morning","manhã","morning","forest.routine")],questions:mq} satisfies Book,
  {...base,id:"park-day-"+locale.toLowerCase(),title:es?"Un día en el parque":"The Park Day",description:["O tempo muda e o plano de Hazel e Oliver também.","The weather changes, and so does Hazel and Oliver's plan."] as Pair,minutes:2,
   requiredPhases:phases(es,es?[...early,...reflexive,...lateEs]:[...early,...lateEn]),pages:parkDay(es),
   titleGlossary:es?[g("parque","parque","park")]:[g("Park","parque","park")],questions:pq} satisfies Book
 ];
});
