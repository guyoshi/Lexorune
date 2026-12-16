// World 3 assessment candidates: Guardian of the Wooden Clock. Same four-modality contract as Island/Village.
// Candidate tasks only: no learner writes, no authority, no gate. Every unit is already taught in the Forest.
import type {TargetLocale,Bilingual,CoreChunk} from "../../study/core.ts";
import type {CheckTask} from "../island/reference-checkpoints.ts";
import {forestStudyPhases} from "../../forest-study.ts";
import {dialogueChunk} from "../island/reference-dialogues.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export const forestGuardianId="forest.boss";
export const forestResidentId="hazel";
export function forestGuardianReference(form:number,locale:TargetLocale):CheckTask[]{
 const f=((form%4)+4)%4,phases=forestStudyPhases(locale),all=phases.flatMap(p=>p.chunks);
 const c=(id:string)=>{const x=all.find(x=>x.id===id);if(!x)throw Error("Untaught Forest guardian unit: "+id);return x;};
 const phase=(id:string)=>phases.find(p=>p.chunks.some(x=>x.id===id))!.id;
 const make=(key:string,id:string,modality:CheckTask["modality"],prompt:Bilingual,scene:string):CheckTask=>({id:"forest.guardian."+f+"."+key,phase:phase(id),modality,chunk:c(id),prompt,scene});
 const speak=(key:string,id:string,q:string,pt:string,en:string,scene:string)=>({...make(key,id,"speaking",b(pt,en),scene),interaction:{audio:{en:c(q).en,es:c(q).es},cue:b(pt,en)}});
 const listen=(key:string,ids:readonly string[],slot:number,scene:string):CheckTask=>{
  const id=ids[slot%ids.length],task=make(key,id,"listening",b("Ouça e escolha o significado.","Listen and choose the meaning."),scene);
  const pivot=(f+key.length)%ids.length;
  return {...task,options:[...ids.slice(pivot),...ids.slice(0,pivot)].map(c)};
 };
 // Recuperação obrigatória (WQC-10b): conhecimento de mundos anteriores também é avaliado pelo Guardião.
 const recall=(key:string,id:string,q:string,pt:string,en:string):CheckTask=>{const a=dialogueChunk(id,locale),qq=dialogueChunk(q,locale);return {id:"forest.guardian."+f+"."+key,phase:"forest.routine",modality:"speaking",chunk:a,prompt:b(pt,en),scene:"meetup",interaction:{audio:{en:qq.en,es:qq.es},cue:b(pt,en)}} as CheckTask;};
 const recalls=f%2===0?[recall("recall-name","my-name","your-name","O Guardião pergunta seu nome.","The Guardian asks your name."),recall("recall-origin","v-origin","v-origin-q","O Guardião pergunta de onde você é: Brasil.","The Guardian asks where you are from: Brazil.")]:[recall("recall-name","my-name","your-name","Apresente-se ao Guardião.","Introduce yourself to the Guardian."),recall("recall-origin","v-origin","v-origin-q","Diga ao Guardião que você é do Brasil.","Tell the Guardian you are from Brazil.")];
 const times=["f-half","f-quarter","f-appointment","f-class-starts"],freq=["f-always","f-never","f-sometimes","f-usually"],weather=["f-sunny","f-raining","f-cold-windy","f-snow"],routine=["f-wake","f-bed","f-lunch","f-home"];
 const timeCue=[b("Relógio: 7:30.","Clock: 7:30."),b("Relógio: 8:45.","Clock: 8:45."),b("Consulta: 3:30.","Appointment: 3:30."),b("Aula: 2:30.","Class: 2:30.")];
 const passages=[
  {en:"Hazel wakes up at seven. She goes to work at nine. She never works at night.",es:"Avellana se levanta a las siete. Va a trabajar a las nueve. Nunca trabaja por la noche.",answers:["seven","nine","night"],sp:["siete","nueve","noche"],qs:[b("A que horas Hazel acorda?","What time does Hazel wake up?"),b("A que horas ela vai trabalhar?","What time does she go to work?"),b("Quando ela nunca trabalha?","When does she never work?")],phase:"forest.routine"},
  {en:"The park opens at nine. It's raining today. Take an umbrella.",es:"El parque abre a las nueve. Hoy llueve. Lleva un paraguas.",answers:["nine","raining","umbrella"],sp:["nueve","llueve","paraguas"],qs:[b("A que horas o parque abre?","What time does the park open?"),b("Como está o tempo?","What is the weather like?"),b("O que levar?","What should you take?")],phase:"forest.weather"},
  {en:"I always have breakfast at home. After lunch, I walk. First I study, then I go to the park.",es:"Siempre desayuno en casa. Después de comer, paseo. Primero estudio, luego voy al parque.",answers:["home","walk","park"],sp:["casa","paseo","parque"],qs:[b("Onde a pessoa toma café da manhã?","Where does the person have breakfast?"),b("O que faz depois do almoço?","What does the person do after lunch?"),b("Aonde vai depois de estudar?","Where does the person go after studying?")],phase:"forest.frequency"},
  {en:"Ana is wearing a red coat. They're walking in the park. The class starts at half past two.",es:"Ana lleva un abrigo rojo. Ellos pasean por el parque. La clase empieza a las dos y media.",answers:["red","park","two"],sp:["rojo","parque","dos"],qs:[b("Que cor é o casaco de Ana?","What colour is Ana's coat?"),b("Onde eles estão andando?","Where are they walking?"),b("A que horas a aula começa?","What time does the class start?")],phase:"forest.now"}
 ] as const;
 const p=passages[f];
 const read=p.answers.map((en,i):CheckTask=>{
  const es=p.sp[i],id="forest.guardian."+f+".reading."+i,chunk:CoreChunk={id,en,es,meaning:b(es,en),context:p.qs[i],aliasesEn:[en,"a "+en,"the "+en],aliasesEs:[es,"el "+es,"la "+es,"un "+es,"una "+es]};
  return {id,phase:p.phase,modality:"reading",chunk,prompt:p.qs[i],passage:{en:p.en,es:p.es},scene:"note"};
 });
 const habit=f%2===0?speak("habit","f-once","f-how-often","Estudos: uma vez por semana.","Studying: once a week.","information"):speak("habit","f-every-day","f-how-often","Parque: todos os dias.","Park: every day.","information");
 const nowWeather=[["f-reading","f-what-doing","Agora: você lê um livro.","Now: you are reading a book."],["f-raining","f-what-weather","Lá fora: chove.","Outside: it is raining."],["f-waiting","f-what-doing","Agora: você espera o ônibus.","Now: you are waiting for the bus."],["f-cold-windy","f-what-weather","Lá fora: frio e vento.","Outside: cold and windy."]][f];
 const writes=["f-wake","f-bed","f-opens","f-first-then"];
 return [
 speak("time",times[f],"f-open",timeCue[f].pt,timeCue[f].en,"map"),
 listen("time-listen",times,f,"map"),
 habit,
 listen("frequency",freq,(f+1)%4,"street"),
 speak("now",nowWeather[0],nowWeather[1],nowWeather[2],nowWeather[3],"street"),
 listen("weather",weather,(f+2)%4,"street"),
 speak("thirdperson",f%2===0?"f3-bus":"f3-school","f3-q-what",f%2===0?"Ele vai de ônibus.":"Ele vai à escola.",f%2===0?"He goes by bus.":"He goes to school.","information"),
 listen("routine",routine,(f+3)%4,"note"),
 speak("likes","f-like-music","f-free-time","Seu tempo livre: música.","Your free time: music.","cafe"),
 make("schedule",writes[f],"writing",c(writes[f]).context,"note"),
 ...recalls,
 ...read
 ];
}
