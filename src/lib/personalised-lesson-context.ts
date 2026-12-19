import {goalSubCode} from "./goal-context.ts";
// Scene only: no alteration of chunks, prompts, answer keys or assessment.
// The existing goal categories and existing ApplicationScene artwork are reused.
const scenes:Record<string,string>={travel:"station",work:"meetup",everyday:"meetup",study:"information",culture:"cafe"};
const specific:Record<string,string>={"travel:family":"meetup","travel:move":"information","work:clients":"information","work:interview":"meetup","work:meetings":"meetup","study:exchange":"station","culture:books":"cafe"};
export function personalisedGreetingScene(goal:string,detail:string|null|undefined,fallback:string,mode:string,chunkId:string){
 // Limit pilot to general greetings; preserve time-of-day, departure and
 // independent transfer/retention contexts and all authored semantic cues.
 if(mode!=="practice"||chunkId!=="hello")return fallback;
 const code=goalSubCode(goal,detail);
 return (code?specific[goal+":"+code]:undefined)??scenes[goal]??fallback;
}


// Authorial pairs: scene and intent change together. Exact IDs, no new
// vocabulary, no free-text injection, no changes to independent tests.
export type PracticeContext={goal:string;detail:string;interest?:string|null;interestDetail?:string|null};
type Cue={scene:string;pt:string;en:string};
const cue=(scene:string,pt:string,en:string):Cue=>({scene,pt,en});
const contextualCues:Record<string,Partial<Record<string,Cue>>>={
 "island-ref-water-please":{travel:cue("station","No café da estação, peça água com educação.","At the station café, politely ask for water."),work:cue("meetup","Durante uma pausa no trabalho, peça água com educação.","During a break at work, politely ask for water."),food:cue("cafe","Antes do pedido, peça água ao atendente.","Before ordering, ask the server for water.")},
 "island-ref-coffee":{travel:cue("station","Antes de embarcar, peça um café.","Before boarding, order a coffee."),work:cue("cafe","Na pausa do trabalho, peça um café.","During a break at work, order a coffee."),food:cue("bakery","Na padaria, peça um café.","At the bakery, order a coffee.")},
 "island-ref-where-from":{travel:cue("information","Você conhece outro viajante. Pergunte de onde ele é.","You meet another traveller. Ask where they are from."),work:cue("meetup","Conheceu um colega novo. Pergunte de onde ele é.","You've met a new colleague. Ask where they are from."),study:cue("meetup","Na primeira aula, pergunte a um colega de onde ele é.","In your first class, ask a classmate where they are from.")},
 "island-ref-moment":{travel:cue("station","O atendente está esperando. Peça um instante.","The ticket clerk is waiting. Ask for a moment."),work:cue("meetup","Um colega aguarda sua resposta. Peça um instante.","A colleague is waiting for your reply. Ask for a moment."),study:cue("information","Você precisa pensar antes de responder. Peça um instante.","You need to think before replying. Ask for a moment.")},
 "island-ref-price":{travel:cue("station","Você quer saber o valor da passagem. Pergunte o preço.","You want to know the fare. Ask the price."),food:cue("bakery","Você escolheu um produto. Pergunte quanto custa.","You've picked a product. Ask its price.")},
 "island-ref-card":{travel:cue("station","Na bilheteria, pergunte se pode pagar com cartão.","At the ticket office, ask whether you can pay by card."),food:cue("cafe","Depois de comer, pergunte se pode pagar com cartão.","After eating, ask whether you can pay by card.")},
 "island-ref-help-please":{travel:cue("station","Você precisa de ajuda na estação. Faça o pedido rapidamente.","You need help at the station. Ask for help quickly."),study:cue("information","Você precisa de ajuda durante os estudos. Faça um pedido breve.","You need help during your studies. Make a brief request.")}
};
// Additional authored situations, each preserving the original chunk and communicative function.
Object.assign(contextualCues,{
 "thanks":{"travel":cue("information","O atendente acabou de indicar o caminho. Agradeça.","The clerk has just shown you the way. Thank them."),"work":cue("meetup","Um colega acabou de ajudar você. Agradeça.","A colleague has just helped you. Thank them.")},
 "island-ref-pass":{"travel":cue("station","Há uma pessoa no corredor da estação. Peça passagem.","Someone is in the station corridor. Ask to get past."),"work":cue("meetup","Uma pessoa bloqueia a passagem. Peça licença para passar.","Someone is blocking the way. Ask to get past.")},
 "your-name":{"work":cue("meetup","Você conhece um novo colega. Pergunte o nome dele.","You meet a new colleague. Ask their name."),"study":cue("meetup","Você conhece alguém na primeira aula. Pergunte seu nome.","You meet someone in your first class. Ask their name.")},
 "meet":{"everyday":cue("meetup","Um amigo apresentou alguém a você. Responda à apresentação.","A friend has introduced someone to you. Respond to the introduction."),"work":cue("meetup","Seu novo colega se apresentou. Responda com cortesia.","Your new colleague has introduced themselves. Respond politely.")},
 "repeat":{"travel":cue("information","Você não ouviu bem a informação. Peça que repitam a frase.","You did not hear the information clearly. Ask for the sentence to be repeated."),"study":cue("information","Você não ouviu toda a frase do professor. Peça repetição.","You missed part of the teacher's sentence. Ask for repetition.")},
 "island-ref-question":{"study":cue("note","Uma fala pede uma informação. Nomeie esse tipo de fala.","An utterance asks for information. Name that type of utterance."),"work":cue("note","Em uma entrevista, alguém pede uma informação. Nomeie esse tipo de fala.","In an interview, someone asks for information. Name that type of utterance.")},
 "island-ref-speak":{"travel":cue("information","Você precisa explicar ao atendente que ainda não fala bem o idioma-alvo.","Explain to the clerk that you do not yet speak the target language well."),"study":cue("meetup","Diga a um colega que ainda não fala bem o idioma-alvo.","Tell a classmate that you do not yet speak the target language well.")},
 "tired":{"travel":cue("trail","Depois de uma caminhada, diga que está cansado.","After a walk, say you are tired."),"work":cue("meetup","Imagine o fim de um dia de trabalho. Diga que está cansado.","Imagine the end of a working day. Say you are tired.")},
 "island-ref-hungry":{"travel":cue("station","Imagine que está esperando o trem. Diga que está com fome.","Imagine waiting for a train. Say you are hungry."),"food":cue("cafe","Antes de fazer o pedido, diga que está com fome.","Before ordering, say you are hungry.")},
 "ticket":{"travel":cue("station","Você está com um bilhete de transporte. Identifique esse objeto.","You are holding a travel ticket. Identify the object.")},
 "island-ref-book":{"culture":cue("note","Imagine que alguém mostra um livro. Identifique o objeto.","Imagine someone shows you a book. Identify the object."),"study":cue("information","Imagine que mostram um livro didático. Identifique o objeto.","Imagine someone shows you a textbook. Identify the object.")},
 "island-ref-whose":{"study":cue("information","Um objeto ficou na sala de aula. Pergunte a quem pertence.","An object was left in the classroom. Ask who it belongs to."),"work":cue("meetup","Um objeto ficou na sala de reunião. Pergunte a quem pertence.","An object was left in the meeting room. Ask who it belongs to.")},
 "have-map":{"travel":cue("trail","Antes da caminhada, diga que você tem um mapa.","Before the walk, say you have a map.")},
 "island-ref-no-ticket":{"travel":cue("station","O atendente pergunta pela passagem. Diga que não tem uma.","The clerk asks for your ticket. Say you do not have one.")},
 "need-water":{"travel":cue("trail","Durante uma caminhada, diga que precisa de água.","During a walk, say you need water."),"work":cue("meetup","Durante uma pausa, diga que precisa de água.","During a break, say you need water.")},
 "island-ref-bread":{"food":cue("bakery","Você está na padaria. Peça pão com educação.","You are at the bakery. Politely ask for bread."),"travel":cue("bakery","Você entrou numa padaria durante a viagem. Peça pão.","You enter a bakery while travelling. Ask for bread.")},
 "island-ref-two-coffees":{"food":cue("cafe","Faça o pedido de dois cafés.","Order two coffees."),"work":cue("cafe","Você e um colega querem café. Peça dois cafés.","You and a colleague want coffee. Order two coffees.")},
 "island-ref-apple-please":{"food":cue("bakery","Imagine uma banca de alimentos. Peça uma maçã.","Imagine a food stall. Politely ask for an apple.")},
 "island-ref-egg-please":{"food":cue("cafe","Imagine que está pedindo o café da manhã. Peça um ovo.","Imagine ordering breakfast. Politely ask for an egg."),"travel":cue("cafe","No café da manhã da viagem, peça um ovo.","At breakfast during a trip, politely ask for an egg.")},
 "island-ref-milk-please":{"food":cue("cafe","Você quer leite. Faça um pedido educado.","You want milk. Make a polite request."),"travel":cue("cafe","Imagine o café da manhã no hotel. Peça leite.","Imagine breakfast at a hotel. Politely ask for milk.")},
 "island-ref-bill":{"food":cue("cafe","Você terminou de comer. Peça a conta.","You have finished eating. Ask for the bill."),"travel":cue("cafe","Antes de sair do café, peça a conta.","Before leaving the café, ask for the bill.")},
 "where-station":{"travel":cue("street","Você precisa pegar um trem. Pergunte onde fica a estação.","You need to catch a train. Ask where the station is.")},
 "island-ref-toilet":{"travel":cue("information","Você chegou a um lugar novo. Pergunte onde fica o banheiro.","You have arrived somewhere new. Ask where the toilet is."),"work":cue("information","Você está no primeiro dia de trabalho. Pergunte onde fica o banheiro.","It is your first day at work. Ask where the toilet is.")},
 "island-ref-straight":{"travel":cue("map","Um viajante pede direções. Oriente a seguir em frente.","A traveller asks for directions. Tell them to go straight.")},
 "island-ref-look-for":{"travel":cue("street","Você não encontra a estação. Diga que está procurando por ela.","You cannot find the station. Say you are looking for it.")},
 "can-help":{"work":cue("meetup","Você não consegue resolver uma tarefa. Peça ajuda a um colega.","You cannot solve a task. Ask a colleague for help."),"travel":cue("information","Você não sabe usar a máquina de bilhetes. Peça ajuda.","You cannot use the ticket machine. Ask for help.")},
 "island-ref-doctor":{"travel":cue("information","Em uma simulação de viagem, diga que precisa de um médico.","In a travel simulation, say you need a doctor."),"everyday":cue("help","Em uma situação fictícia, peça um médico.","In a fictional situation, ask for a doctor.")},
 "island-ref-come-in":{"work":cue("meetup","Um colega está à porta. Convide-o a entrar.","A colleague is at the door. Invite them in."),"everyday":cue("meetup","Uma visita chegou. Convide-a a entrar.","A visitor has arrived. Invite them in.")}
});
const numerals=["one","two","three","four","five","six","seven","eight","nine","ten"];
for(const [i,name] of numerals.entries()){
 const n=i+1;
 contextualCues["island-ref-"+name]={
  travel:cue("station","O número do bilhete é "+n+". Diga apenas o número.","The ticket number is "+n+". Say only the number."),
  study:cue("note","O número no cartão é "+n+". Diga apenas o número.","The number on the card is "+n+". Say only the number.")
 };
}
export function personalisedPracticeCue(context:PracticeContext|undefined,mode:string,chunkId:string,kind:string):Cue|null{
 if(!context||mode!=="practice"||!(kind==="recall"||kind==="choose"))return null;
 const choices=contextualCues[chunkId];if(!choices)return null;
 const interest=context.interest==="food"||context.interestDetail==="local_food"?"food":context.interest==="travel"?"travel":context.interest==="reading"||context.interestDetail==="books"?"culture":null;
 return (interest?choices[interest]:undefined)??choices[context.goal]??null;
}


// Preserve hour and communicative action; only select authored neutral settings.
// Independent transfer, retention and remediation always keep their own scenes.
const greetingSettings:Record<string,Partial<Record<string,string>>>={travel:{morning:"station","greet-afternoon":"station","greet-evening":"station","greet-night":"station",bye:"station","greet-day":"station"},work:{morning:"meetup","greet-afternoon":"meetup","greet-evening":"meetup",bye:"meetup","greet-day":"meetup"},study:{morning:"information","greet-afternoon":"information","greet-evening":"information",bye:"information","greet-day":"information"},culture:{morning:"bakery","greet-afternoon":"cafe","greet-evening":"cafe","greet-night":"cafe",bye:"cafe","greet-day":"cafe"}};
export function personalisedSituationalCue<T extends {scene:string}>(context:PracticeContext|undefined,cue:T,mode:string,chunkId:string):T{
 if(!context||mode!=="practice")return cue;
 const scene=chunkId==="hello"?personalisedGreetingScene(context.goal,context.detail,cue.scene,mode,chunkId):greetingSettings[context.goal]?.[chunkId]??cue.scene;
 return scene===cue.scene?cue:{...cue,scene};
}
