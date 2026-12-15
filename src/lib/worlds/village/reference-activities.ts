// Isolated multimodal candidate for Studio. Keep legacy fixed-v1 IDs intact.
import type {Bilingual,CoreChunk,EarlyActivity,EarlyPhase,StudyMode,TargetLocale} from "../../study/core.ts";
import {normaliseStudyAnswer} from "../../study/core.ts";
import {target} from "../../early-island.ts";
import {villageActivities,villageAssessmentPrompt} from "../../village-study.ts";
export const villageReferenceRevision="village-reference-preview-2";
const b=(pt:string,en:string):Bilingual=>({pt,en});
export function villageReferenceScene(id:string){
 return ({"village.identity":"meetup","village.alphabet":"information","village.people":"meetup","village.description":"street","village.objects":"information","village.home":"map","village.ability":"meetup","village.questions":"meetup","village.agreement":"information","village.presentforms":"meetup","village.profile":"note"} as Record<string,string>)[id]??"information";
}
function optionsFor(c:CoreChunk,pool:readonly CoreChunk[],v:TargetLocale,i:number){
 const form=normaliseStudyAnswer(target(c,v)),meaning=normaliseStudyAnswer(c.meaning.pt);
 const candidates=pool.filter(x=>x.id!==c.id&&normaliseStudyAnswer(target(x,v))!==form&&normaliseStudyAnswer(x.meaning.pt)!==meaning);
 const offset=i%Math.max(1,candidates.length),selected=candidates.slice(offset).concat(candidates.slice(0,offset)).slice(0,2);
 selected.splice(i%(selected.length+1),0,c);return selected;
}
const isLetter=(c:CoreChunk)=>c.id.startsWith("v-letter-"),isNumber=(c:CoreChunk)=>c.id.startsWith("v-number-");
export function villageReferenceActivities(phase:EarlyPhase,v:TargetLocale,mode:StudyMode):EarlyActivity[]{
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
 const list=villageActivities(phase,mode).map(a=>a.chunk);
 // Include letter recognition in the assessment candidate, not in the old gate.
 if(phase.id==="village.alphabet"){
  const letters=pool.filter(isLetter);
  for(const i of mode==="transfer"?[1,15,20]:[4,12,24]){const c=letters[i];if(c)list.push(c);}
 }
 const kinds=["listen","repeat","recall","choose"] as const;
 return list.map((c,i)=>{
  const kind=isLetter(c)?"listen":kinds[(i+(mode==="retention"?1:0))%kinds.length];
  const similar=pool.filter(x=>isLetter(x)===isLetter(c)&&isNumber(x)===isNumber(c));
  return make(c,kind,i,similar.length>=2?similar:pool);
 });
}
export function villageReferencePrompt(id:string,a:EarlyActivity,v:TargetLocale,mode:StudyMode):Bilingual{
 if(a.kind==="listen")return b("Ouça e escolha o significado.","Listen and choose the meaning.");
 if(a.kind==="discover")return b("Conheça a expressão.","Discover the phrase.");
 if(a.kind==="repeat"&&mode==="practice")return b("Ouça e repita em voz alta.","Listen and repeat aloud.");
 return b(villageAssessmentPrompt(id,a.chunk.id,v,mode,"pt-BR"),villageAssessmentPrompt(id,a.chunk.id,v,mode,"en-GB"));
}
// Contrast notes written for the actual functions, not a generic translation rubric.
export function villageConfusion(c:CoreChunk,v:TargetLocale){
 const es=v.startsWith("es"),notes:Record<string,Bilingual>={
 "v-origin":b("Origem: "+(es?"ser de; não estar de.":"be from; não have."),"Origin: "+(es?"ser de, not estar de.":"be from, not have.")),
 "v-origin-q":b("Pergunte a origem, não onde a pessoa mora.","Ask about origin, not current residence."),
 "v-age":es?b("Em espanhol, a idade usa tener: tengo veinte años.","In Spanish age uses tener: tengo veinte años."):b("Em inglês a idade usa be, não have.","In English age uses be, not have."),
 "v-age-q":es?b("Cuántos años + tener pergunta a idade.","Cuántos años + tener asks about age."):b("How old + be pergunta a idade.","How old + be asks about age."),
 "v-job":b("Fale da profissão dela, não da sua. "+(es?"Em espanhol, a profissão normalmente vem sem artigo após ser.":"Em inglês, use a/an antes de profissão singular."),"Refer to her profession, not yours. "+(es?"Spanish normally omits the article after ser for a profession.":"Use a/an before a singular profession in English.")),
 "v-not-job":b("A frase nega a profissão. Não retire "+(es?"no antes de soy.":"not depois de am."),"The phrase denies the profession. Keep "+(es?"no before soy.":"not after am.")),
 "v-spell":b("Peça a grafia, não o significado nem a origem do nome.","Ask for spelling, not the name's meaning or origin."),
 "v-name-letters":b("Diga cada letra de Ana separadamente; não leia o nome como palavra.","Say each letter of Ana separately; don't read it as a word."),
 "v-code":b("Dite os dígitos na ordem, não o número inteiro como uma quantidade.","Say the digits in order, not the entire number as a quantity."),
 "v-father":b("A posse é dele; em inglês his e her distinguem o dono. Em espanhol, su depende do contexto.","The owner is male; English his and her distinguish the owner. Spanish su depends on context."),
 "v-mother":b("A posse é dela; não confunda com a sua própria mãe.","The owner is female; do not confuse this with your own mother."),
 "v-dog":b("Identifique o dono. "+(es?"Use de Ana.":"Use Ana's antes de dog."),"Identify the owner. "+(es?"Use de Ana.":"Use Ana's before dog.")),
 "v-old":b("Idade avançada: descreva com respeito; em inglês older também é uma escolha respeitosa.","Describe age respectfully; in English older is also a considerate choice."),
 "v-hair":b("Descreva o cabelo, não a altura. "+(es?"Tiene el pelo…":"She has…"),"Describe the hair, not height. "+(es?"Tiene el pelo…":"She has…")),
 "v-my-books":b("Plural próximo e posse de quem fala: "+(es?"estos… míos.":"these… mine."),"Nearby plural and speaker's ownership: "+(es?"estos… míos.":"these… mine.")),
 "v-yours":b("O objeto pertence ao interlocutor, não a quem fala.","The object belongs to the listener, not the speaker."),
 "v-whose":b("A pergunta procura o dono, não o nome do objeto.","The question asks who owns it, not what it is."),
 "v-table":b("Indique existência, não a posição de uma mesa já conhecida.","Indicate existence, not the position of an already-known table."),
 "v-on":b("O livro está sobre a mesa; não debaixo da cadeira.","The book is on the table, not under the chair."),
 "v-under":b("Debaixo da cadeira indica posição; não confunda com sobre a mesa.","Under the chair indicates location; don't confuse it with on the table."),
 "v-no-shops":b("Negue a existência de lojas, não a distância.","Deny that shops exist here, not their distance."),
 "v-cook":b("Pergunte habilidade: "+(es?"saber + infinitivo.":"can + verbo sem to."),"Ask about ability: "+(es?"saber + infinitive.":"can + verb without to.")),
 "v-drive":b("A pessoa não sabe dirigir; mantenha a negação.","The person cannot drive; keep the negative."),
 "v-can-help":b("Você oferece ajuda, não pede que ajudem você.","You offer help, rather than asking to be helped."),
 "v-where-live":b("Pergunte residência, não origem. Em inglês, do acompanha you.","Ask about residence, not origin. English do accompanies you."),
 "v-what-do":b("Pergunte profissão; does acompanha she, e do permanece na forma base.","Ask about occupation; does accompanies she, and do remains in the base form."),
 "v-ser-origin":b("Use ser para origem: soy de…","Use ser for origin: soy de…"),
 "v-estar-place":b("Use estar para localizar uma pessoa: estoy en…","Use estar to locate a person: estoy en…"),
 "v-formal":b("Tratamento formal: usted + verbo na terceira pessoa.","Formal address: usted + third-person verb."),
 "v-informal":b("Tratamento informal singular: tú + estás.","Informal singular address: tú + estás."),
 "v-group-address":b("Na Espanha, sois acompanha vosotros num grupo familiar.","In Spain, sois accompanies vosotros when addressing a familiar group."),
 "v-plural-q":b("Na Espanha, habláis é pergunta a um grupo familiar.","In Spain, habláis is used to ask a familiar group."),
 "v-formal-work":b("Usted usa a terceira pessoa, não a forma de tú.","Usted uses the third person, not the tú form."),
 "v-profile-language":b("Contraste idioma falado e não falado: mantenha a negação após "+(es?"pero.":"but."),"Contrast spoken and unspoken languages: keep the negative after "+(es?"pero.":"but.")),
 "v-profile-help":b("Contraste duas habilidades: cozinhar sim, dirigir não.","Contrast two abilities: cooking yes, driving no.")
 };
 const feedback=isLetter(c)?b("Escute o nome da letra, não um som da letra dentro de uma palavra.","Listen to the letter's name, not its sound inside a word."):isNumber(c)?b("Recupere o valor indicado, não o número vizinho.","Retrieve the indicated number, not its neighbour."):notes[c.id]??b("Observe quem fala e a intenção: "+c.context.pt,"Notice the speaker and intention: "+c.context.en);
 return {trigger:c.meaning,feedback,retry:b("Compare com o modelo e tente em outro contexto.","Compare with the model and try in another context.")};
}
