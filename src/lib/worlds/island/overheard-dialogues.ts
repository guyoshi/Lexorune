import type {TargetLocale,Bilingual} from "../../study/core.ts";
import {dialogueChunk,taughtDialogueIds} from "./reference-dialogues.ts";
import {target} from "../../early-island.ts";
type Dialogue={id:string;lesson:string;title:Bilingual;turns:readonly string[];question:Bilingual;choices:readonly Bilingual[];correct:number};
const b=(pt:string,en:string)=>({pt,en});
const scenes:readonly Dialogue[]=[
 {id:"greetings",lesson:"island.greet",title:b("Encontro breve","Brief encounter"),turns:["morning","hello","greet-day","bye"],question:b("Em que período do dia essas pessoas se encontraram?","What time of day did these people meet?"),choices:[b("À noite","In the evening"),b("De manhã","In the morning"),b("À tarde","In the afternoon")],correct:1},
 {id:"courtesy",lesson:"island.courtesy.1",title:b("Agradecimento","Giving thanks"),turns:["thanks","welcome"],question:b("Como a segunda pessoa reagiu?","How did the second person respond?"),choices:[b("Respondeu ao agradecimento","Acknowledged the thanks"),b("Pediu desculpas","Apologised"),b("Pediu ajuda","Asked for help")],correct:0},
 {id:"origins",lesson:"island.name.2",title:b("De onde você é?","Where are you from?"),turns:["where-from","from"],question:b("De onde vem a pessoa?","Where is the person from?"),choices:[b("Portugal","Portugal"),b("Brasil","Brazil"),b("Espanha","Spain")],correct:1},
 {id:"feelings",lesson:"island.state.1",title:b("Como você está?","How are you?"),turns:["how","tired","sorry","thanks"],question:b("Como a pessoa está se sentindo?","How is the person feeling?"),choices:[b("Feliz","Happy"),b("Com sede","Thirsty"),b("Cansada","Tired")],correct:2},
 {id:"cafe",lesson:"island.need.3",title:b("Pedido no café","Ordering at a café"),turns:["price","two-euros","card","okay"],question:b("Quanto custa?","How much does it cost?"),choices:[b("Um euro","One euro"),b("Cinco euros","Five euros"),b("Dois euros","Two euros")],correct:2},
 {id:"directions",lesson:"island.location.3",title:b("O caminho","The way"),turns:["where-station","straight","thanks","welcome"],question:b("Qual direção foi indicada?","Which direction was given?"),choices:[b("À esquerda","Left"),b("Em frente","Straight ahead"),b("À direita","Right")],correct:1}
];
// Natural questions and replies drawn from already taught Village units.
const villageScenes:readonly Dialogue[]=[
 {id:"village-origin",lesson:"village.identity",title:b("Na recepção","At reception"),turns:["v-origin-q","v-origin","v-age-q","v-age"],question:b("Qual a idade do visitante?","How old is the visitor?"),choices:[b("20","20"),b("12","12"),b("18","18")],correct:0},
 {id:"village-contact",lesson:"village.alphabet",title:b("No correio","At the post office"),turns:["v-contact","v-code"],question:b("Qual o código ditado?","Which code was dictated?"),choices:[b("529","529"),b("295","295"),b("259","259")],correct:2},
 {id:"village-shops",lesson:"village.home",title:b("Na rua","In the street"),turns:["v-shops","v-no-shops"],question:b("Há lojas aqui?","Are there shops here?"),choices:[b("Sim","Yes"),b("Não","No")],correct:1},
 {id:"village-skills",lesson:"village.ability",title:b("Preparar um jantar","Planning dinner"),turns:["v-cook","v-yes-can","v-can-help"],question:b("A segunda pessoa sabe cozinhar?","Can the second person cook?"),choices:[b("Não","No"),b("Sim","Yes")],correct:1},
 {id:"village-work",lesson:"village.questions",title:b("Conhecer uma vizinha","Meeting a neighbour"),turns:["v-what-do","v-job"],question:b("Qual a profissão dela?","What is her occupation?"),choices:[b("Professora","Teacher"),b("Médica","Doctor"),b("Motorista","Driver")],correct:0},
 {id:"village-speaking",lesson:"village.presentforms",title:b("Encontro de idiomas","Language exchange"),turns:["v-plural-q","v-we-speak"],question:b("O grupo fala espanhol?","Does the group speak Spanish?"),choices:[b("Não","No"),b("Sim","Yes")],correct:1}
];
// Two-speaker scenes built only from taught Forest units (question and reply pairs).
const forestScenes:readonly Dialogue[]=[
 {id:"forest-bus",lesson:"forest.thirdperson",title:b("Na parada","At the stop"),turns:["f3-q-what","f3-bus"],question:b("Como ele vai?","How does he go?"),choices:[b("De ônibus","By bus"),b("A pé","On foot"),b("De carro","By car")],correct:0},
 {id:"forest-shop-hours",lesson:"forest.time",title:b("Horário da loja","Shop hours"),turns:["f-open","f-half"],question:b("A que horas a loja abre?","What time does the shop open?"),choices:[b("7:30","7:30"),b("8:45","8:45"),b("9:00","9:00")],correct:0},
 {id:"forest-habit",lesson:"forest.frequency",title:b("Com que frequência?","How often?"),turns:["f-how-often","f-once"],question:b("Quantas vezes por semana?","How many times a week?"),choices:[b("Todos os dias","Every day"),b("Uma vez","Once"),b("Nunca","Never")],correct:1},
 {id:"forest-music",lesson:"forest.likes",title:b("Tempo livre","Free time"),turns:["f-free-time","f-like-music","f-me-too"],question:b("De que eles gostam?","What do they like?"),choices:[b("Música","Music"),b("Futebol","Football"),b("Dança","Dancing")],correct:0},
 {id:"forest-waiting",lesson:"forest.now",title:b("Na ponte","On the bridge"),turns:["f-what-doing","f-waiting"],question:b("O que a pessoa está fazendo?","What is the person doing?"),choices:[b("Lendo","Reading"),b("Esperando o ônibus","Waiting for the bus"),b("Caminhando","Walking")],correct:1},
 {id:"forest-rain",lesson:"forest.weather",title:b("No observatório","At the observatory"),turns:["f-what-weather","f-raining","f-umbrella"],question:b("O que a pessoa deve levar?","What should the person take?"),choices:[b("Guarda-chuva","An umbrella"),b("Um casaco","A coat"),b("Óculos de sol","Sunglasses")],correct:0},
 {id:"forest-class-end",lesson:"forest.schedule",title:b("Fim da aula","End of class"),turns:["f-finish","f-half"],question:b("A que horas termina?","What time does it finish?"),choices:[b("7:30","7:30"),b("5:00","5:00"),b("9:00","9:00")],correct:0}
];
const mexicanScenes=scenes.filter(s=>s.id==="greetings"||s.id==="cafe").map(s=>s.id==="cafe"?{...s,turns:["two-coffees","two-euros","card","okay"],question:b("O que a pessoa pediu?","What did the person order?"),choices:[b("Um café","One coffee"),b("Água","Water"),b("Dois cafés","Two coffees")],correct:2}:s);
export function overheardDialogues(variant:TargetLocale,known:ReadonlySet<string>){
 const village=variant==="es-MX"||![...known].some(id=>id.startsWith("v-"))?[]:villageScenes.filter(s=>variant.startsWith("es")?s.lesson!=="village.questions":s.lesson!=="village.presentforms");
 const forest=variant==="es-MX"||![...known].some(id=>id.startsWith("f-")||id.startsWith("f3-"))?[]:forestScenes;
 return (variant==="es-MX"?mexicanScenes:[...scenes,...village,...forest]).flatMap(s=>{const chunks=s.turns.map(id=>dialogueChunk(id,variant)),authored=taughtDialogueIds(s.lesson,variant);
 if(chunks.some(c=>!known.has(c.id)||!authored.has(c.id)))return [];
 return [{...s,lines:chunks.map((c,i)=>({speaker:i%2 as 0|1,text:target(c,variant),id:c.id}))}];});
}
// Text support is mixed reception; never count it as independent listening.
export function overheardEvidence(played:boolean,supported:boolean){return !played?"unassessed":supported?"mixed":"listening";}

// Fixed lesson placement; no unrelated conversation merely because words are known.
export function overheardForLesson(lesson:string,variant:TargetLocale,known?:ReadonlySet<string>){
 return overheardDialogues(variant,known??taughtDialogueIds(lesson,variant)).filter(d=>d.lesson===lesson);
}
export function requiresOverheard(lesson:string,variant?:TargetLocale){return variant!=="es-MX"&&[...scenes,...villageScenes,...forestScenes].some(s=>s.lesson===lesson);}
export function overheardWithText(lesson:string,variant?:TargetLocale){return lesson==="island.greet"||lesson==="village.identity"||variant!=="es-MX"&&lesson==="island.courtesy.1";}
