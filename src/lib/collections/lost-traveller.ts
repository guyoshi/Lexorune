import type {Book,CollectionLocale,Pair,Segment} from "./model.ts";

const root="/collections/books/lost-traveller";
const requiredPhases=["island.greet","island.courtesy","island.name","island.identify","island.have","island.need","island.location","island.help","island.boss","village.identity"] as const;
const scenes:readonly Pair[]=[
 ["Ana chega ao porto e cumprimenta um habitante.","Ana arrives at the harbour and greets a local."],
 ["Ana procura o caminho no mapa.","Ana looks for the way on her map."],
 ["Ana pede ajuda ao habitante.","Ana asks the local for help."],
 ["O habitante a escuta; Ana está com sede.","The local listens; Ana is thirsty."],
 ["O habitante entrega um copo de água a Ana.","The local gives Ana a glass of water."],
 ["O habitante aponta para a estação.","The local points towards the station."],
 ["Ana recebe uma passagem na estação.","Ana receives a ticket at the station."],
 ["Ana embarca e acena em despedida.","Ana boards and waves goodbye."]
];
const g=(term:string,pt:string,en:string,phaseId?:string)=>({term,meaning:[pt,en] as Pair,...(phaseId?{phaseId}:{})});
const questions=[
 {prompt:["Por que Ana pede ajuda?","Why does Ana ask for help?"] as Pair,choices:[{label:["Está cansada","She is tired"] as Pair,symbol:"◕"},{label:["Está perdida","She is lost"] as Pair,symbol:"🗺️"},{label:["Está bem","She is fine"] as Pair,symbol:"☀"}],answer:1},
 {prompt:["O que Ana pede para beber?","What does Ana ask to drink?"] as Pair,choices:[{label:["Um mapa","A map"] as Pair,symbol:"🗺️"},{label:["Água","Water"] as Pair,symbol:"💧"},{label:["Uma passagem","A ticket"] as Pair,symbol:"🎫"}],answer:1},
 {prompt:["Para onde Ana vai?","Where is Ana going?"] as Pair,choices:[{label:["Ao porto","To the harbour"] as Pair,symbol:"⚓"},{label:["Ao barco","To the boat"] as Pair,symbol:"⛵"},{label:["À estação","To the station"] as Pair,symbol:"🚉"}],answer:2}
] as const;
function pages(locale:CollectionLocale):readonly (readonly Segment[])[]{
 const es=locale.startsWith("es"),mx=locale==="es-MX";
 return es?[
  [{speaker:"ana",text:"¡Buenos días! Me llamo Ana.",glossary:[g("Buenos días","Bom dia","Good morning","island.greet"),g("Me llamo","Me chamo","My name is","island.name")]}],
  [{speaker:"ana",text:"Estoy perdida.",glossary:[g("perdida","perdida","lost","island.help")]},{speaker:"ana",text:"Tengo un mapa.",glossary:[g("mapa","mapa","map","island.identify")]},{speaker:"ana",text:"Necesito ayuda.",glossary:[g("Necesito ayuda","Preciso de ajuda","I need help","island.help")]}],
  [{speaker:"ana",text:"Disculpe. ¿Puede ayudarme?",glossary:[g("Disculpe","Com licença","Excuse me","island.courtesy"),g("Puede ayudarme","Pode me ajudar?","Can you help me?","island.help")]}],
  [{speaker:"guide",text:"¿Necesita ayuda?",glossary:[g("Necesita ayuda","Precisa de ajuda?","Do you need help?","island.need")]},{speaker:"ana",text:"Necesito agua.",glossary:[g("agua","água","water","island.need")]}],
  [{speaker:"ana",text:"Quisiera agua, por favor.",glossary:[g("Quisiera agua","Gostaria de água","I'd like water","island.need")]},{speaker:"ana",text:"¡Gracias!",glossary:[g("Gracias","Obrigado/a","Thank you","island.courtesy")]}],
  [{speaker:"ana",text:"¿Dónde está la estación?",glossary:[g("estación","estação","station","island.location")]},{speaker:"guide",text:"¡Allí!",glossary:[g("Allí","Ali","There","island.location")]}],
  [{speaker:"ana",text:"¿Qué es esto?",glossary:[g("Qué es esto","O que é isto?","What's this?","island.identify")]},{speaker:"clerk",text:mx?"Es un boleto.":"Es un billete.",glossary:[g(mx?"boleto":"billete","passagem","ticket","island.identify")]}],
  [{speaker:"ana",text:"¡Muchas gracias! ¡Adiós!",glossary:[g("Muchas gracias","Muito obrigado/a","Thank you very much","island.help"),g("Adiós","Até logo","Goodbye","island.greet")]}]
 ]:[
  [{speaker:"ana",text:"Good morning! My name is Ana.",glossary:[g("Good morning","Bom dia","Good morning","island.greet"),g("My name is","Meu nome é","My name is","island.name")]}],
  [{speaker:"ana",text:"I'm lost.",glossary:[g("lost","perdida","lost","island.help")]},{speaker:"ana",text:"I have a map.",glossary:[g("map","mapa","map","island.identify")]},{speaker:"ana",text:"I need help.",glossary:[g("need help","preciso de ajuda","need help","island.help")]}],
  [{speaker:"ana",text:"Excuse me. Can you help me?",glossary:[g("Excuse me","Com licença","Excuse me","island.courtesy"),g("Can you help me","Pode me ajudar?","Can you help me","island.help")]}],
  [{speaker:"guide",text:"Do you need help?",glossary:[g("need help","precisa de ajuda?","need help","island.need")]},{speaker:"ana",text:"I need water.",glossary:[g("water","água","water","island.need")]}],
  [{speaker:"ana",text:"I'd like water, please.",glossary:[g("I'd like water","Gostaria de água","I'd like water","island.need")]},{speaker:"ana",text:"Thank you!",glossary:[g("Thank you","Obrigado/a","Thank you","island.courtesy")]}],
  [{speaker:"ana",text:"Where is the station?",glossary:[g("station","estação","station","island.location")]},{speaker:"guide",text:"There!",glossary:[g("There","Ali","There","island.location")]}],
  [{speaker:"ana",text:"What's this?",glossary:[g("What's this","O que é isto?","What's this","island.identify")]},{speaker:"clerk",text:"It's a ticket.",glossary:[g("ticket","passagem","ticket","island.identify")]}],
  [{speaker:"ana",text:"Thank you very much! Goodbye!",glossary:[g("Thank you very much","Muito obrigado/a","Thank you very much","island.help"),g("Goodbye","Até logo","Goodbye","island.greet")]}]
 ];
}
export const lostTravellerBooks:readonly Book[]=(["en-GB","en-US","es-ES","es-MX"] as const).map(locale=>{
 const es=locale.startsWith("es");
 const title=es?"El viajero perdido":locale==="en-US"?"The Lost Traveler":"The Lost Traveller";
 return {kind:"library",id:"lost-traveller-"+locale.toLowerCase(),version:1,locale,title,
  description:["Ana se perde no porto e encontra o caminho com a ajuda de novas pessoas.","Ana loses her way at the harbour and finds help."],minutes:2,
  requiredPhases,rights:{kind:"original",credit:"Lexorune · história e ilustrações originais (direção editorial de Gui, arte gerada para este livro)",reviewedOn:"2026-12-10"},
  cover:root+"/cover.webp",genre:"adventure",pages:pages(locale),narration:"device",
  titleGlossary:es?[g("viajero","viajante","traveller"),g("perdido","perdido","lost","island.help")]:[g(locale==="en-US"?"Traveler":"Traveller","viajante","traveller"),g("Lost","perdido","lost","island.help")],
  illustrations:scenes.map((alt,i)=>({src:root+"/page-"+(i+1)+".webp",alt})),questions
 };
});
