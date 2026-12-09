import {scenarioPlace} from "./scenario-templates.ts";
import type {TargetLocale,SupportLocale,CoreChunk,EarlyPhase,ActivityKind,EarlyActivity,StudyMode} from "./study/core.ts";
import {support} from "./study/core.ts";
export type {TargetLocale,SupportLocale,CoreChunk,EarlyPhase,ActivityKind,EarlyActivity,StudyMode} from "./study/core.ts";
export {support,gradeActivity} from "./study/core.ts";
import {earlyPhases,variantOverrides,assessment,specialStudy,phaseTeachingRequirements,finalTeachingRequirements} from "./worlds/island/content.ts";
export {earlyPhases,variantOverrides,phaseTeachingRequirements,finalTeachingRequirements} from "./worlds/island/content.ts";

export const target=(chunk:CoreChunk,locale:TargetLocale)=>variantOverrides[locale]?.[chunk.id]??(locale.startsWith("es")?chunk.es:chunk.en);

export function makeActivities(phase:EarlyPhase):EarlyActivity[]{
 if(specialStudy[phase.id])return specialActivities(phase.id,"practice");
 const make=(kind:ActivityKind,chunk:CoreChunk,_i:number):EarlyActivity=>{const offset=kind==="listen"?1:phase.chunks.length-1;return {id:phase.id+"."+kind+"."+chunk.id,kind,chunk,options:kind==="listen"||kind==="choose"?[...phase.chunks.slice(offset),...phase.chunks.slice(0,offset)]:[]};};
 return [...phase.chunks.flatMap((x,i)=>[make("discover",x,i),make("repeat",x,i)]),...phase.chunks.map((x,i)=>make("listen",x,i)),...phase.chunks.map((x,i)=>make("choose",x,i)),...phase.chunks.map((x,i)=>make("recall",x,i))];
}


export function studyActivities(phase:EarlyPhase,mode:StudyMode):EarlyActivity[]{
 if(specialStudy[phase.id])return specialActivities(phase.id,mode);
 if(mode==="practice")return makeActivities(phase);
 const list=mode==="transfer"?[...phase.chunks].reverse():[...phase.chunks.slice(1),phase.chunks[0]];
 return list.map(chunk=>({id:phase.id+"."+mode+"."+chunk.id,kind:"recall",chunk,options:[]}));
}
export function studyPrompt(activity:EarlyActivity,mode:StudyMode,locale:SupportLocale){
 if(mode==="practice"||activity.skill)return support(activity.chunk.context,locale);
 const p=assessment[activity.chunk.id];if(!p)throw Error("missing assessment prompt");
 return p[(mode==="retention"?2:0)+(locale==="en-GB"?1:0)];
}
export function languageNote(phase:string,targetLocale:TargetLocale,ui:SupportLocale){
 const es=targetLocale.startsWith("es"),notes:Record<string,[string,string]> = es?{
 "island.location":["Use ¿Dónde está…? para localização. Aquí indica perto; allí/allá indica outro lugar.","Use ¿Dónde está…? for location. Aquí means near you; allí/allá indicates another place."],
 "island.help":["Puedes + infinitivo: puedes ayudarme. Me indica a pessoa ajudada; ¿Puede ayudarme? é formal.","Puedes + infinitive: puedes ayudarme. Me indicates the person receiving help; ¿Puede ayudarme? is formal."],
 "island.book":["Leia o bilhete inteiro; identifique nome, posse e necessidade.","Read the whole note; identify name, possession and need."],
 "island.boss":["Use o que aprendeu; peça esclarecimento se não entender. A avaliação é escrita.","Use what you learnt; ask for clarification if needed. This is a written assessment."],
 "island.state":["Para estado, use estar: estoy bien, estoy cansado/cansada. Não confunda ser com estar.","Use estar for a state: estoy bien, estoy cansado/cansada. Distinguish ser from estar."],
 "island.identify":["Use ser para identificar: es. Mapa é masculino (un mapa), água é agua; aqui sem artigo. Billete e boleto variam por região.","Use ser to identify: es. Mapa is masculine (un mapa); agua here has no article. Billete and boleto vary by region."],
 "island.have":["Tengo = eu tenho; tienes = você tem (informal). Para negar: no tengo. O sujeito pode ficar implícito.","Tengo = I have; tienes = you have (informal). Use no tengo to negate. The subject can be omitted."],
 "island.need":["Necesito = preciso; quiero = quero; quisiera é uma forma educada de pedir. ¿Necesitas…? é informal.","Necesito = I need; quiero = I want; quisiera is a polite request. ¿Necesitas…? is informal."],
 "island.greet":["Em hola, o h não tem som. Buenos días é um cumprimento da manhã.","The h in hola is silent. Buenos días is a morning greeting."],
 "island.courtesy":["Perdón pode pedir licença ou desculpas; disculpe é útil em situações mais formais.","Perdón can attract attention or apologise; disculpe is useful in more formal situations."],
 "island.name":["Me llamo usa um pronome reflexivo. ¿Cómo te llamas? é informal; ¿Cómo se llama usted? é formal.","Me llamo uses a reflexive pronoun. ¿Cómo te llamas? is informal; ¿Cómo se llama usted? is formal."],
 "island.repair":["No vem antes do verbo: no entiendo. Puedes é informal; puede é mais formal.","No precedes the verb: no entiendo. Puedes is informal; puede is more formal."]
 }:{
 "island.location":["Where is…? pergunta localização. Here indica perto de você; there indica outro lugar.","Where is…? asks for a location. Here means near you; there indicates another place."],
 "island.help":["Can you help me? é pedido direto e educado. I need help diz a necessidade; thank you responde à ajuda.","Can you help me? is a direct polite request. I need help expresses the need; thank you acknowledges help."],
 "island.book":["Leia o bilhete inteiro; identifique nome, posse e necessidade.","Read the whole note; identify name, possession and need."],
 "island.boss":["Use o que aprendeu; peça esclarecimento se não entender. A avaliação é escrita.","Use what you learnt; ask for clarification if needed. This is a written assessment."],
 "island.state":["I am → I'm; para perguntar, inverta you are: Are you…? Use not para negar.","I am → I'm; invert you are in questions: Are you…? Use not to make a negative."],
 "island.identify":["What's = what is; it's = it is. Use a antes de map/ticket e não antes de water.","What's = what is; it's = it is. Use a before map/ticket, but not before water."],
 "island.have":["Have indica posse. Do you have…? pergunta; Yes, I do / No, I don't responde. Have you got…? também é natural, especialmente no inglês britânico.","Have expresses possession. Do you have…? asks; Yes, I do / No, I don't answers. Have you got…? is also natural, especially in British English."],
 "island.need":["Need indica necessidade; want, vontade; I'd like é um pedido educado (I would like). Use do em Do you need…?","Need expresses necessity; want expresses desire; I'd like is a polite request (I would like). Use do in Do you need…?"],
 "island.greet":["Em hello, pronuncie o h. Good morning indica a manhã.","Pronounce the h in hello. Good morning is used in the morning."],
 "island.courtesy":["Please deixa pedidos mais educados. Excuse me chama atenção; sorry pede desculpas.","Please softens requests. Excuse me attracts attention; sorry apologises."],
 "island.name":["O sujeito I normalmente aparece. I'm é a contração de I am; what's = what is.","The subject I is normally present. I'm contracts I am; what's contracts what is."],
 "island.repair":["Don't = do not. Use Can you…? para pedir algo; Could you…? é outra forma educada.","Don't contracts do not. Use Can you…? to make a request; Could you…? is another polite form."]
 };
 return notes[phase]?.[ui==="en-GB"?1:0]??"";
}

// Approved context changes the real exercise prompt, not merely a decorative badge.
export function contextualPracticePrompt(a:EarlyActivity,context:string,ui:SupportLocale,seed=""){
 const place=scenarioPlace(context,seed),loc=ui==="en-GB"?1:0;
 const prompts:Record<string,[string,string]>={
 "hello":[`Você chega ${place[0]}. Cumprimente sem indicar horário.`,`You arrive ${place[1]}. Greet someone without mentioning the time.`],
 "morning":[`São 9h. Você chega ${place[0]}. Cumprimente.`,`It is 9 am. You arrive ${place[1]}. Greet someone.`],
 "bye":[`Você terminou uma conversa ${place[0]} e vai embora. Despeça-se.`,`Your conversation ${place[1]} is over. Say goodbye.`],
 "thanks":[`Alguém ${place[0]} ajuda você. Agradeça.`,`Someone ${place[1]} helps you. Thank them.`],
 "please":[`Você quer fazer um pedido educado ${place[0]}. Qual expressão usa?`,`You want to make a polite request ${place[1]}. Which expression do you use?`],
 "excuse":[`Você precisa chamar a atenção de alguém ${place[0]}. Peça licença.`,`You need to get someone's attention ${place[1]}. Excuse yourself.`],
 "sorry":[`Você esbarra sem querer em alguém ${place[0]}. Peça desculpas.`,`You accidentally bump into someone ${place[1]}. Apologise.`],
 "my-name":[`Você está ${place[0]}. Represente Ana e diga seu nome.`,`You are ${place[1]}. Play Ana and introduce yourself by name.`],
 "your-name":[`Você conhece alguém ${place[0]}. Pergunte o nome.`,`You meet someone ${place[1]}. Ask their name.`],
 "meet":[`Uma pessoa ${place[0]} acaba de se apresentar. Responda com prazer.`,`Someone ${place[1]} has just introduced themselves. Respond politely.`],
 "and-you":[`Durante uma apresentação ${place[0]}, você já respondeu. Devolva a pergunta.`,`During an introduction ${place[1]}, you have answered. Ask the same question back.`],
 "understand":[`Você não entendeu uma explicação ${place[0]}. Diga isso.`,`You did not understand an explanation ${place[1]}. Say so.`],
 "repeat":[`Você perdeu parte de uma instrução ${place[0]}. Peça repetição.`,`You missed part of an instruction ${place[1]}. Ask for repetition.`],
 "slowly":[`Uma pessoa fala rápido demais ${place[0]}. Peça que fale mais devagar.`,`Someone speaks too fast ${place[1]}. Ask them to speak more slowly.`],
 "meaning":[`Você ouviu uma expressão nova ${place[0]}. Pergunte seu significado.`,`You heard a new expression ${place[1]}. Ask its meaning.`]
 };
 return prompts[a.chunk.id]?.[loc]??(ui==="en-GB"?"Imagine you are "+place[1]+". ":"Imagine que está "+place[0]+". ")+support(a.chunk.context,ui);
}

// Oral practice prompt for the selected phase. No identity or history is exported.
export function phaseConversationPrompt(phase:EarlyPhase,variant:TargetLocale,ui:SupportLocale,context:string){
 const en=ui==="en-GB";
 return [en?"Act as my Lexorune conversation partner.": "Seja meu parceiro de conversação no Lexorune.",en?"Target: "+variant+". Explanations: "+ui+". Situation: "+context+".":"Idioma-alvo: "+variant+". Explicações: "+ui+". Situação: "+context+".",en?"Practise these useful expressions. Use a short original dialogue, one turn at a time; let me answer, give brief feedback and then ask a new question. Use the target language as much as I can understand. Do not collect personal data; use fictional names. Do not claim acoustic pronunciation accuracy from a transcript or certify mastery.":"Pratique estas expressões úteis. Faça um diálogo original e curto, uma interação de cada vez; aguarde minha resposta, dê uma correção breve e faça outra pergunta. Use o idioma-alvo tanto quanto eu consiga compreender. Não recolha dados pessoais; use nomes fictícios. Não certifique domínio nem avalie pronúncia por transcrição.",(specialStudy[phase.id]?specialActivities(phase.id,"practice").map(a=>a.passage?readingText(a,variant):target(a.chunk,variant)):phase.chunks.map(c=>target(c,variant))).filter((v,i,a)=>a.indexOf(v)===i).join(" / "),en?"Finish with a brief summary of what to practise again.":"Termine com um resumo breve do que devo praticar de novo."].join("\n\n");
}

// Initial instruction exposure. Translation remains visible; not an adaptive mastery signal.
export function studyCommand(kind:ActivityKind,variant:TargetLocale,reading=false){const es=variant.startsWith("es");const words:Record<ActivityKind,[string,string]>={discover:["Look.","Mira."],repeat:["Listen and repeat.","Escucha y repite."],listen:reading?["Read and choose.","Lee y elige."]:["Listen and choose.","Escucha y elige."],choose:["Choose.","Elige."],recall:["Write.","Escribe."]};return words[kind][es?1:0];}
// Authoring prerequisites for this increment. Evidence-based immersion is not yet enabled.
function specialActivities(id:string,mode:StudyMode):EarlyActivity[]{return specialStudy[id][mode].map(x=>({id:id+"."+mode+"."+x.id,kind:"recall",chunk:x,options:[],passage:x.passage??undefined,question:x.question??undefined,skill:x.skill}));}
export function readingText(a:EarlyActivity,locale:TargetLocale){if(!a.passage)return "";const text=locale.startsWith("es")?a.passage.es:a.passage.en;return locale==="es-MX"?text.replace(/\bun billete\b/g,"un boleto"):text;}
export function readingQuestion(a:EarlyActivity,locale:TargetLocale){return a.question?(locale.startsWith("es")?a.question.es:a.question.en):"";}
export function skillLabel(skill:string,ui:SupportLocale){const labels:Record<string,[string,string]>={reading:["Compreensão de leitura","Reading comprehension"],greeting:["Cumprimentos","Greetings"],introduction:["Apresentação","Introduction"],needs:["Necessidades","Needs"],location:["Localização","Location"],repair:["Esclarecimento","Clarification"],help:["Pedir ajuda","Asking for help"]};return labels[skill]?.[ui==="en-GB"?1:0]??skill;}
