// Forest contextual practice: curated situations over already-taught IDs.
// No new lexical unit, audio asset or gate. Interlocutor lines come from the bank.
import type {DialogueTurn} from "../island/reference-dialogues.ts";
import type {Bilingual} from "../../study/core.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
const s=(audio:string[],answers:string[],pt:string,en:string):DialogueTurn=>({kind:"speak",audio,answers,cue:b(pt,en)});
const l=(audio:string[],choices:string[],correct:number,pt:string,en:string):DialogueTurn=>({kind:"listen",audio,choices,correct,cue:b(pt,en)});
export const forestDialogues:Record<string,DialogueTurn[]>={
 "forest.routine":[s([],["f-wake"],"Na Casa da Manhã, diga a um vizinho a que horas você acorda.","At the Morning House, tell a neighbour what time you wake up."),l(["f-bed"],["8","10","11"],1,"A que horas a pessoa vai dormir?","What time does the person go to bed?"),s([],["f-sequence"],"Explique a ordem do dia: primeiro come, depois estuda.","Explain your order: first you eat, then you study.")],
 "forest.thirdperson":[s(["f3-q-night"],["f3-answer"],"Um morador pergunta sobre o vizinho. Responda sim ou não.","A resident asks about the neighbour. Answer yes or no."),s(["f3-q-what"],["f3-bus","f3-school"],"Conte o que ele faz.","Say what he does."),l(["f3-starts"],["5","6","7"],1,"A que horas ela começa a trabalhar?","What time does she start work?")],
 "forest.time":[s(["f-open"],["f-half","f-quarter"],"No Relógio Solar, responda: a loja abre às sete e meia ou às oito e quarenta e cinco.","At the Sun Clock, answer: the shop opens at half past seven or at a quarter to nine."),l(["f-month"],["4","5","6"],1,"Qual é o número do mês do aniversário?","Which month number is the birthday?"),s([],["f-tomorrow"],"Avise que você tem uma reunião amanhã.","Say you have a meeting tomorrow.")],
 "forest.frequency":[s(["f-how-often"],["f-once","f-every-day"],"Na Clareira dos Hábitos, responda sobre seus estudos.","In Habit Glade, answer about your studying."),l(["f-never"],["0","3","7"],0,"Quantas vezes ele toma café à noite?","How many times does he drink coffee at night?"),s([],["f-before","f-after"],"Conte um hábito: antes de dormir ou depois do almoço.","Tell a habit: before bed or after lunch.")],
 "forest.likes":[s(["f-free-time"],["f-like-music"],"No Pavilhão do Lago, conte o que você gosta de fazer.","At Lake Pavilion, say what you like doing."),s(["f-like-music"],["f-me-too"],"Um amigo gosta de música. Você também.","A friend likes music. So do you."),s([],["f-dont-like"],"Diga que você não gosta de futebol.","Say that you don't like football.")],
 "forest.now":[s(["f-what-doing"],["f-reading","f-waiting"],"Na Ponte Suspensa, diga o que você está fazendo agora.","On the Hanging Bridge, say what you are doing right now."),l(["f-walking"],["🚶","🏃","🧍"],0,"O que elas estão fazendo?","What are they doing?"),s([],["f-contrast"],"Normalmente você trabalha, mas hoje está no parque.","You usually work, but today you are at the park.")],
 "forest.weather":[s(["f-what-weather"],["f-sunny","f-raining","f-cold-windy"],"No Observatório do Clima, descreva o tempo de hoje.","At the Weather Observatory, describe today's weather."),l(["f-raining"],["☀️","🌧️","❄️"],1,"Que tempo faz?","What is the weather?"),s([],["f-umbrella"],"Vai chover: aconselhe um amigo.","It will rain: advise a friend.")],
 "forest.pronunciation":[s([],["f-s-sound"],"Leia a frase que termina em som /s/.","Read the sentence that ends in an /s/ sound."),s([],["f-teen-ty"],"Corrija o amigo: treze, não trinta.","Correct your friend: thirteen, not thirty."),s([],["f-fifteen-fifty"],"Corrija o preço: quinze, não cinquenta.","Correct the price: fifteen, not fifty.")],
 "forest.reflexive":[s(["f-r-pregunta"],["f-bed"],"No Círculo das Rotinas, responda a que horas você se deita.","At the Routine Circle, say what time you go to bed."),l(["f-r-despiertan"],["5","6","7"],1,"A que horas eles acordam?","What time do they wake up?"),s([],["f-r-levanto"],"Diga a que horas você se levanta.","Say what time you get up.")],
 "forest.schedule":[s(["f-finish"],["f-half","f-quarter"],"Na Árvore dos Compromissos, diga que a aula termina às sete e meia.","At the Appointment Tree, say the class finishes at half past seven."),l(["f-class-starts"],["2:00","2:30","3:30"],1,"A que horas a aula começa?","What time does the class start?"),s([],["f-order"],"Conte a ordem do dia: café, trabalho e, por fim, almoço.","Tell the order of the day: breakfast, work and finally lunch.")]
};
type Composition={cue:Bilingual;first:string[];second:string[];distinct?:boolean};
const c=(pt:string,en:string,first:string[],second:string[]):Composition=>({cue:b(pt,en),first,second});
export const forestCompositions:Record<string,Composition>={
 "forest.routine":c("Diga a que horas acorda e a que horas vai dormir.","Say when you wake up and when you go to bed.",["f-wake"],["f-bed"]),
 "forest.thirdperson":c("Conte a que horas ela começa e o que ele faz.","Say when she starts work and what he does.",["f3-starts"],["f3-bus","f3-school"]),
 "forest.time":c("Diga a hora da reunião e avise que é amanhã.","Say the time and say the meeting is tomorrow.",["f-half","f-quarter"],["f-tomorrow"]),
 "forest.frequency":c("Diga um hábito de sempre e um de nunca.","Say one thing you always do and one thing you never do.",["f-always"],["f-never"]),
 "forest.likes":c("Diga o que gosta e o que não gosta.","Say what you like and what you don't like.",["f-like-music"],["f-dont-like"]),
 "forest.now":c("Diga o que está fazendo e que normalmente faz outra coisa.","Say what you are doing now and what you usually do.",["f-reading","f-waiting"],["f-contrast"]),
 "forest.weather":c("Descreva o tempo e aconselhe levar guarda-chuva.","Describe the weather and advise taking an umbrella.",["f-raining","f-sunny"],["f-umbrella"]),
 "forest.pronunciation":c("Leia uma frase com /s/ e corrija um número.","Read a sentence with /s/ and correct a number.",["f-s-sound"],["f-teen-ty"]),
 "forest.reflexive":c("Diga a que horas se levanta e a que horas se deita.","Say when you get up and when you go to bed.",["f-r-levanto"],["f-bed"]),
 "forest.schedule":c("Diga a ordem do dia e a hora da aula.","Say the order of the day and the class time.",["f-order"],["f-class-starts"])
};
