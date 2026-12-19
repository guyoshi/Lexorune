// World 2 assessment candidates: same four-modality contract as the Island.
// No learner writes or authority. Independent prompts and answers, tied to taught chunks.
// Task construction helpers live in ../shared/guardian.ts; this file authors
// only the Village tasks and passages.
import type {TargetLocale} from "../../study/core.ts";
import type {CheckTask} from "../island/reference-checkpoints.ts";
import {villageStudyPhases} from "../../village-study.ts";
import {makeGuardianKit} from "../shared/guardian.ts";
export const villageGuardianId="village.boss";
export const villageResidentId="dog";
const kit=makeGuardianKit({worldId:"village",label:"Village",studyPhases:villageStudyPhases});
export function villageGuardianReference(form:number,locale:TargetLocale):CheckTask[]{
 const {f,b,c,make,speak,listen,prior,reading}=kit(form,locale);
 const people=["v-sister","v-brother","v-dog","v-friends"],objects=["v-blue-pen","v-red-phone","v-my-books","v-those"],places=["v-on","v-under","v-next","v-table"],descriptions=["v-tall","v-short","v-young","v-hair"];
 const profiles=["v-profile-name","v-profile-language","v-profile-home","v-profile-help"];
 const passages=[
  {en:"My name is Leo and I live here. I speak English but I don't speak Spanish.",es:"Me llamo Leo y vivo aquí. Hablo inglés, pero no hablo español.",answers:["Leo","English","Spanish"],sp:["Leo","inglés","español"],qs:[b("Qual é o nome?","What is the name?"),b("Qual idioma fala?","Which language does he speak?"),b("Qual idioma não fala?","Which language does he not speak?")]},
  {en:"She's a teacher. Her mother is a teacher. His father lives here.",es:"Es profesora. Su madre es profesora. Su padre vive aquí.",answers:["teacher","teacher","here"],sp:["profesora","profesora","aquí"],qs:[b("Qual a profissão dela?","What is her job?"),b("Qual a profissão da mãe?","What is the mother's job?"),b("Onde mora o pai?","Where does the father live?")]},
  {en:"There's a table in the room. The book is on the table. The bag is under the chair.",es:"Hay una mesa en la habitación. El libro está sobre la mesa. La mochila está debajo de la silla.",answers:["table","book","bag"],sp:["mesa","libro","mochila"],qs:[b("Qual móvel há no quarto?","Which piece of furniture is in the room?"),b("O que está sobre a mesa?","What is on the table?"),b("O que está debaixo da cadeira?","What is under the chair?")]},
  {en:"I live here and I work here. I can cook but I can't drive.",es:"Vivo aquí y trabajo aquí. Sé cocinar, pero no sé conducir.",answers:["here","cook","drive"],sp:["aquí","cocinar","conducir"],qs:[b("Onde a pessoa trabalha?","Where does the person work?"),b("Qual habilidade tem?","Which skill does the person have?"),b("O que não sabe fazer?","What can the person not do?")]}
 ] as const;
 const read=reading(passages[f],f===1?"village.people":f===2?"village.home":"village.profile");
 const origin=f%2===0?speak("origin","v-origin","v-origin-q","Ficha: Brasil.","Profile: Brazil.","meetup"):speak("age","v-age","v-age-q","Ficha: 20.","Profile: 20.","meetup");
 const skills=f%2===0?speak("ability","v-yes-can","v-cook","Você sabe cozinhar.","You can cook.","cafe"):speak("ability","v-no-can","v-cook","Você não sabe cozinhar.","You cannot cook.","cafe");
 // Recall from the Island (ADR-0022): taught earlier, asked again in every form.
 const {speak:priorSpeak,listen:priorListen}=prior("village.identity");
 const recallPairs=[["my-name","your-name","Diga seu nome.","Say your name."],["fine","how","Responda como você está.","Say how you are."],["my-name","your-name","Diga seu nome.","Say your name."],["fine","how","Responda como você está.","Say how you are."]] as const;
 const rp=recallPairs[f];
 return [
 priorSpeak("recall-speak",rp[0],rp[1],rp[2],rp[3]),
 priorListen("recall-listen",["my-name","fine","thanks","how"],f),
 origin,
 listen("people",people,f,"meetup"),
 speak("name","v-name-letters","v-spell","Reserva: ANA.","Booking: ANA.","information"),
 listen("description",descriptions,(f+1)%4,"meetup"),
 speak("contact","v-code","v-contact","Contato fictício: 259.","Fictional contact: 259.","information"),
 listen("objects",objects,(f+2)%4,"information"),
 speak("ownership","v-yours","v-your-bag","A mochila é da pessoa que pergunta.","The bag belongs to the person asking.","information"),
 listen("location",places,(f+3)%4,"note"),
 skills,
 make("profile",profiles[f],"writing",c(profiles[f]).context,"note"),
 ...read
 ];
}
