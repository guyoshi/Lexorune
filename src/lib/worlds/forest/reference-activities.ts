// Isolated multimodal candidate for Studio. Keep legacy fixed-v1 IDs intact.
import type {Bilingual,CoreChunk,EarlyActivity,EarlyPhase,StudyMode,TargetLocale} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {target} from "../../early-island.ts";
import {forestActivities,forestAssessmentPrompt} from "../../forest-study.ts";
export const forestReferenceRevision="forest-reference-preview-1";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export function forestReferenceScene(id:string){
 return ({"forest.routine":"home","forest.thirdperson":"meetup","forest.time":"clock","forest.frequency":"meetup","forest.likes":"meetup","forest.now":"street","forest.weather":"information","forest.pronunciation":"information","forest.reflexive":"home","forest.schedule":"note"} as Record<string,string>)[id]??"information";
}
function optionsFor(c:CoreChunk,pool:readonly CoreChunk[],v:TargetLocale,i:number){
 const form=normaliseStudyAnswer(target(c,v)),meaning=normaliseStudyAnswer(c.meaning.pt);
 const candidates=pool.filter(x=>x.id!==c.id&&normaliseStudyAnswer(target(x,v))!==form&&normaliseStudyAnswer(x.meaning.pt)!==meaning);
 const offset=i%Math.max(1,candidates.length),selected=candidates.slice(offset).concat(candidates.slice(0,offset)).slice(0,2);
 selected.splice(i%(selected.length+1),0,c);return selected;
}
const isLetter=(_c:CoreChunk)=>false,isNumber=(_c:CoreChunk)=>false;
export function forestReferenceActivities(phase:EarlyPhase,v:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const pool=phase.chunks,make=(chunk:CoreChunk,kind:EarlyActivity["kind"],i:number,distractors:readonly CoreChunk[]=pool):EarlyActivity=>({id:phase.id+".preview2."+mode+"."+kind+"."+chunk.id,kind,chunk,options:kind==="listen"||kind==="choose"?optionsFor(chunk,distractors,v,i):[]});
 if(mode==="practice"){
  // Introduce each group before testing; numbers/letters need recognition more
  // than redundant translation. Every item has discovery and active retrieval.
  const groups:CoreChunk[][]=[];
  for(const kind of [pool.filter(isLetter),pool.filter(isNumber),pool.filter(c=>!isLetter(c)&&!isNumber(c))])for(let i=0;i<kind.length;i+=5)groups.push(kind.slice(i,i+5));
  const result:EarlyActivity[]=[],known:CoreChunk[]=[];
  for(const group of groups){
   group.forEach((c,i)=>result.push(make(c,"discover",i)));
   known.push(...group);
   group.forEach((c,i)=>{
    const similar=known.filter(x=>isLetter(x)===isLetter(c)&&isNumber(x)===isNumber(c));
    if(!isLetter(c)&&!isNumber(c)||i===0)result.push(make(c,"repeat",i));
    if(similar.length>=2)result.push(make(c,"listen",i,similar));
    if(!isLetter(c)&&(!isNumber(c)||i===group.length-1))result.push(make(c,"recall",i));
   });
  }
  return result;
 }
 const list=forestActivities(phase,mode).map(a=>a.chunk);
 // Include letter recognition in the assessment candidate, not in the old gate.
 const kinds=["listen","repeat","recall","choose"] as const;
 return list.map((c,i)=>{
  const kind=isLetter(c)?"listen":kinds[(i+(mode==="retention"?1:0))%kinds.length];
  const similar=pool.filter(x=>isLetter(x)===isLetter(c)&&isNumber(x)===isNumber(c));
  return make(c,kind,i,similar.length>=2?similar:pool);
 });
}
export function forestReferencePrompt(id:string,a:EarlyActivity,v:TargetLocale,mode:StudyMode):Bilingual{
 if(a.kind==="listen")return b("Ouça e escolha o significado.","Listen and choose the meaning.");
 if(a.kind==="discover")return b("Conheça a expressão.","Discover the phrase.");
 if(a.kind==="repeat"&&mode==="practice")return b("Ouça e repita em voz alta.","Listen and repeat aloud.");
 return b(forestAssessmentPrompt(id,a.chunk.id,mode,"pt-BR"),forestAssessmentPrompt(id,a.chunk.id,mode,"en-GB"));
}
// Contrast notes written for the actual functions, not a generic translation rubric.
export function forestConfusion(c:CoreChunk,v:TargetLocale){
 const es=v.startsWith("es"),notes:Record<string,Bilingual>={
 "f-wake":b("Hora exata de acordar: "+(es?"me despierto a las…":"at + hora."),"Exact waking time: "+(es?"me despierto a las…":"at + time.")),
 "f-dont-night":b("Negação de rotina: "+(es?"no + verbo.":"don't + verbo base."),"Routine negative: "+(es?"no + verb.":"don't + base verb.")),
 "f-sequence":b("Ordem de ações: "+(es?"primero… luego…":"first… then…"),"Order of actions: "+(es?"primero… luego…":"first… then…")),
 "f3-starts":b(es?"A terceira pessoa muda o verbo: empieza.":"Terceira pessoa singular leva -s: starts.",es?"Third person changes the verb: empieza.":"Third person singular takes -s: starts."),
 "f3-no-milk":b(es?"Negue com no antes do verbo.":"Com she, use doesn't + verbo base, sem -s.",es?"Negate with no before the verb.":"With she, use doesn't + base verb, no -s."),
 "f3-q-night":b(es?"A pergunta mantém a mesma forma verbal da afirmação.":"Does + sujeito + verbo base; não use studies.",es?"The question keeps the verb form of the statement.":"Does + subject + base verb; do not use studies."),
 "f3-answer":b("Responda curto e repita o auxiliar: "+(es?"sí, estudia.":"yes, he does."),"Answer briefly and repeat the helper: "+(es?"sí, estudia.":"yes, he does.")),
 "f-half":b(es?"Y media = meia hora depois.":"Half past = meia hora depois, não antes.",es?"Y media = thirty minutes after.":"Half past = thirty minutes after, not before."),
 "f-quarter":b(es?"Menos cuarto = faltam quinze minutos.":"A quarter to = faltam quinze minutos.",es?"Menos cuarto = fifteen minutes to go.":"A quarter to = fifteen minutes to go."),
 "f-open":b("Pergunte a hora de abertura, não o dia.","Ask for the opening time, not the day."),
 "f-day":b(es?"Dia da semana sem artigo extra: el lunes.":"Dia da semana usa on: on Monday.",es?"Weekday uses el: el lunes.":"Weekday uses on: on Monday."),
 "f-month":b(es?"Mês usa en: en mayo.":"Mês usa in: in May.",es?"Month uses en: en mayo.":"Month uses in: in May."),
 "f-price-number":b("Diga o valor com o número certo, sem trocar dezena por centena.","Say the value with the right number; do not swap tens and hundreds."),
 "f-always":b("Siga a posição natural do advérbio: "+(es?"siempre desayuno.":"I always have."),"Follow natural adverb placement: "+(es?"siempre desayuno.":"I always have.")),
 "f-never":b(es?"Em espanhol, nunca pode vir antes do verbo sem outro no.":"Em inglês, never já é negativo; não use don't.",es?"In Spanish, nunca can precede the verb without another no.":"In English, never is already negative; do not add don't."),
 "f-how-often":b("Pergunte frequência, não duração.","Ask about frequency, not duration."),
 "f-once":b("Frequência: "+(es?"una vez por semana.":"once a week."),"Frequency: "+(es?"una vez por semana.":"once a week.")),
 "f-like-music":b(es?"Gostar em espanhol: me gusta + coisa.":"Gostar: like + coisa, sem to.",es?"Liking in Spanish: me gusta + thing.":"Liking: like + thing, no to."),
 "f-dont-like":b(es?"Negue antes de gusta: no me gusta.":"Use don't like, não not like.",es?"Negate before gusta: no me gusta.":"Use don't like, not not like."),
 "f-prefer":b("Compare duas coisas: "+(es?"prefiero X a Y.":"prefer X to Y."),"Compare two things: "+(es?"prefiero X a Y.":"prefer X to Y.")),
 "f-me-too":b(es?"Concordância com gosto positivo: a mí también.":"Concorde com gosto positivo: me too.",es?"Agreement with a positive like: a mí también.":"Agree with a positive like: me too."),
 "f-reading":b(es?"Ação agora: estoy + gerúndio.":"Ação agora: be + verbo-ing.",es?"Action now: estoy + gerund.":"Action now: be + verb-ing."),
 "f-contrast":b("Contraste rotina e agora: "+(es?"normalmente… pero hoy…":"usually… but today…"),"Contrast routine and now: "+(es?"normalmente… pero hoy…":"usually… but today…")),
 "f-not-running":b("Negue a ação atual e afirme a outra.","Deny the current action and state the other."),
 "f-sunny":b(es?"Tempo: hace sol, não es sol.":"Tempo: it's sunny, não it has sun.",es?"Weather: hace sol, not es sol.":"Weather: it's sunny, not it has sun."),
 "f-raining":b(es?"Chuva agora: está lloviendo.":"Chuva agora: it's raining.",es?"Rain now: está lloviendo.":"Rain now: it's raining."),
 "f-umbrella":b("Dê um conselho curto no imperativo.","Give brief advice with the imperative."),
 "f-s-sound":b("Termine em /s/, não em /z/.","End with /s/, not /z/."),
 "f-z-sound":b("Termine em /z/, não em /s/.","End with /z/, not /s/."),
 "f-iz-sound":b("Pronuncie a sílaba extra /ɪz/ no fim.","Pronounce the extra /ɪz/ syllable at the end."),
 "f-teen-ty":b("-teen tem acento no fim; -ty no começo.","-teen is stressed at the end; -ty at the start."),
 "f-fifteen-fifty":b("Compare fifteen e fifty pelo acento e pela vogal final.","Compare fifteen and fifty by stress and final vowel."),
 "f-r-levanto":b("Reflexivo: me + levanto, não só levanto.","Reflexive: me + levanto, not just levanto."),
 "f-r-ducha":b("Terceira pessoa reflexiva: se ducha.","Third-person reflexive: se ducha."),
 "f-r-infinitivo":b("Com infinitivo, o pronome pode colar: ducharme.","With an infinitive, the pronoun can attach: ducharme."),
 "f-first-then":b("Marque a ordem com "+(es?"primero… luego…":"first… then…"),"Mark order with "+(es?"primero… luego…":"first… then…")),
 "f-not-four":b("Corrija a hora com "+(es?"no a las cuatro.":"not four."),"Correct the time with "+(es?"no a las cuatro.":"not four.")),
 "f-now-friday":b("Informe a mudança com now/ahora.","Announce the change with now/ahora."),
 "f-tell-ana":b("Fale com Ana pelo nome e dê a nova hora.","Address Ana by name and give the new time.")
 };
 const feedback=notes[c.id]??b("Observe quem fala e a intenção: "+c.context.pt,"Notice the speaker and intention: "+c.context.en);
 return {trigger:c.meaning,feedback,retry:b("Compare com o modelo e tente em outro contexto.","Compare with the model and try in another context.")};
}
