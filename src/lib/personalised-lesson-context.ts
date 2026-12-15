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
export function personalisedPracticeCue(context:PracticeContext|undefined,mode:string,chunkId:string,kind:string):Cue|null{
 if(!context||mode!=="practice"||!(kind==="recall"||kind==="choose"))return null;
 const choices=contextualCues[chunkId];if(!choices)return null;
 const interest=context.interest==="food"||context.interestDetail==="local_food"?"food":context.interest==="travel"?"travel":null;
 return (interest?choices[interest]:undefined)??choices[context.goal]??null;
}


// Preserve hour and communicative action; only select authored neutral settings.
// Independent transfer, retention and remediation always keep their own scenes.
const greetingSettings:Record<string,Partial<Record<string,string>>>={travel:{morning:"station","greet-afternoon":"station","greet-evening":"station","greet-night":"station",bye:"station","greet-day":"station"},work:{morning:"meetup","greet-afternoon":"meetup","greet-evening":"meetup",bye:"meetup","greet-day":"meetup"},study:{morning:"information","greet-afternoon":"information","greet-evening":"information",bye:"information","greet-day":"information"},culture:{morning:"bakery","greet-afternoon":"cafe","greet-evening":"cafe","greet-night":"cafe",bye:"cafe","greet-day":"cafe"}};
export function personalisedGreetingCue<T extends {scene:string}>(context:PracticeContext|undefined,cue:T,mode:string,chunkId:string):T{
 if(!context||mode!=="practice")return cue;
 const scene=chunkId==="hello"?personalisedGreetingScene(context.goal,context.detail,cue.scene,mode,chunkId):greetingSettings[context.goal]?.[chunkId]??cue.scene;
 return scene===cue.scene?cue:{...cue,scene};
}
