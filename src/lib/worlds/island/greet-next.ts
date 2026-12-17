// G03-2 staged greeting curriculum. Not imported by the learner route or server.
// Candidate content revision, NOT a new route_version or a migration.
import type {TargetLocale,SupportLocale,CoreChunk,EarlyActivity,StudyMode,Bilingual} from "../../study/core.ts";
import {support,gradeActivity,normaliseStudyAnswer,minorStudySpelling} from "../../study/core.ts";
import {earlyPhases} from "./content.ts";

export const greetingContentRevision="greet-core-candidate-1";
export const greetingReleaseEnabled=false;
const b=(pt:string,en:string):Bilingual=>({pt,en});
type Prompts={teach:Bilingual;transfer:Bilingual;retention:Bilingual};
type Unit={chunk:CoreChunk;prompts:Prompts;source:"core"|"supplemental"|"proposed";sourceId:string};
const p=(teachPt:string,teachEn:string,transferPt:string,transferEn:string,retentionPt:string,retentionEn:string):Prompts=>({teach:b(teachPt,teachEn),transfer:b(transferPt,transferEn),retention:b(retentionPt,retentionEn)});
const original=earlyPhases.find(x=>x.id==="island.greet")!.chunks;
const legacy=(id:string,prompts:Prompts):Unit=>{
 const c=original.find(x=>x.id===id)!;
 // Keep legacy source IDs; contextual alternatives here do not rewrite old receipts.
 const chunk=id==="bye"?{...c,meaning:b("Tchau / Adeus","Goodbye"),aliasesEn:["Goodbye","Bye","Good bye","Bye bye"],aliasesEs:["Adiós","Hasta luego","Chao","Chau"]}:c;
 return {chunk:{...chunk,context:prompts.teach},prompts,source:"core",sourceId:id};
};
const fresh=(id:string,source:Unit["source"],en:string,es:string,pt:string,meaningEn:string,prompts:Prompts,aliasesEn:string[]=[],aliasesEs:string[]=[]):Unit=>({
 source,sourceId:id,chunk:{id:"greet-"+id,en,es,meaning:b(pt,meaningEn),context:prompts.teach,aliasesEn:[en,...aliasesEn],aliasesEs:[es,...aliasesEs]},prompts
});
const hello=legacy("hello",p("Você encontra alguém e cumprimenta sem indicar horário.","You meet someone and give a greeting without referring to the time.","Uma visitante chega à recepção. Diga olá.","A visitor arrives at reception. Give a general greeting.","Um novo vizinho acena. Cumprimente sem mencionar a hora.","A new neighbour waves. Greet them without mentioning the time."));
const morning=legacy("morning",p("São 8h. Você entra numa loja.","It is 8 am. You enter a shop.","Você chega à padaria às 9h. Cumprimente.","You arrive at a bakery at 9 am. Greet the assistant for the morning.","Às 7h, você encontra um colega. Cumprimente de acordo com o horário.","At 7 am, greet a colleague for the time of day."));
const bye=legacy("bye",p("Você vai embora depois de conversar. Despeça-se.","You leave after a conversation. Say goodbye.","A visita terminou. Despeça-se sem desejar algo específico.","Your visit has ended. Give a general farewell.","Você sai de uma reunião. Diga tchau.","You leave a meeting. Give a general farewell."));
const afternoon=fresh("afternoon","supplemental","Good afternoon!","¡Buenas tardes!","Boa tarde","Good afternoon",p("São 14h. Você entra numa loja e cumprimenta.","At 2 pm, you enter a shop. Greet for the time of day.","Às 15h, cumprimente a recepcionista de acordo com o horário.","At 3 pm, greet the receptionist for the time of day.","Você chega a um museu às 16h. Cumprimente pelo horário.","You arrive at a museum at 4 pm. Give the appropriate time-specific greeting."));
const evening=fresh("evening","proposed","Good evening!","¡Buenas noches!","Boa noite (chegada)","Evening arrival greeting",p("Já anoiteceu. Você chega a um restaurante e cumprimenta.","It is evening. You arrive at a restaurant and greet someone for the time of day.","Você chega a uma recepção à noite, não está indo embora. Cumprimente pelo horário.","You arrive at an evening reception, rather than leaving. Give the time-specific greeting.","Você entra em um teatro depois de escurecer. Cumprimente pelo horário.","You enter a theatre after dark. Give the time-specific greeting."));
const nightEn=fresh("night","supplemental","Good night!","¡Buenas noches!","Boa noite (despedida)","Night-time farewell",p("Você se despede antes de dormir.","You say farewell before going to bed.","Um amigo vai dormir. Deseje uma boa noite.","A friend is going to bed. Give a night-time farewell.","Você encerra uma conversa antes de ir dormir. Despeça-se pelo horário.","You end a conversation before going to bed. Give the appropriate night-time farewell."));
const nightEs=fresh("night","supplemental","Good night!","¡Buenas noches!","Boa noite (chegada ou despedida)","Evening greeting or night-time farewell",p("Já anoiteceu. A mesma expressão pode cumprimentar na chegada ou despedir na saída.","It is dark. The same Spanish expression can greet on arrival or say farewell.","Você entra num restaurante à noite. Cumprimente pelo horário.","You enter a restaurant at night. Give the time-specific greeting.","Você se despede antes de dormir. Deseje uma boa noite.","You say farewell before going to bed. Give the night-time farewell."));
const day=fresh("day","supplemental","Have a good day.","Que tengas un buen día.","Tenha um bom dia (despedida)","Wish someone a good day",p("Você vai embora e deseja que a pessoa tenha um bom dia.","You leave and wish someone a good day.","Ao sair de uma loja, deseje um bom dia à pessoa que atendeu você.","As you leave a shop, wish the assistant a good day.","Você termina uma conversa de manhã e deseja que o dia da pessoa seja bom.","You finish a morning conversation and wish the other person a good day."),[],["Que tenga un buen día","Que tengas buen día","Que tenga buen día"]);
export function greetingSegments(locale:TargetLocale):readonly (readonly Unit[])[]{
 return [[hello,morning,afternoon],locale.startsWith("es")?[bye,nightEs,day]:[bye,evening,nightEn,day]];
}
export function greetingActivities(locale:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const make=(kind:EarlyActivity["kind"],u:Unit,options:readonly CoreChunk[]=[]):EarlyActivity=>({id:"island.greet."+greetingContentRevision+"."+mode+"."+kind+"."+u.chunk.id,kind,chunk:u.chunk,options});
 const segments=greetingSegments(locale);
 if(mode!=="practice"){
  const all=segments.flat();
  const order=mode==="transfer"?[...all].reverse():[...all.slice(1),all[0]];
  return order.map(u=>make("recall",u));
 }
 return segments.flatMap(segment=>{
  const options=segment.map(u=>u.chunk);
  return [...segment.flatMap(u=>[make("discover",u),make("repeat",u)]),...(["listen","choose"] as const).flatMap((kind,k)=>segment.map(u=>{const shift=(k+1)%options.length;return make(kind,u,[...options.slice(shift),...options.slice(0,shift)]);})),...segment.map(u=>make("recall",u))];
 });
}
export function greetingPrompt(locale:TargetLocale,mode:StudyMode,activity:EarlyActivity,ui:SupportLocale):string{
 const unit=greetingSegments(locale).flat().find(u=>u.chunk.id===activity.chunk.id);
 if(!unit)throw Error("unknown staged greeting unit");
 return support(mode==="practice"?unit.prompts.teach:unit.prompts[mode],ui);
}
export function gradeGreetingCandidate(activity:EarlyActivity,locale:TargetLocale,answer:string){
 return gradeActivity(activity,locale,answer);
}


// Editorial preview v2 only. Never compile this revision into server keys without
// a separately reviewed migration. The existing candidate and legacy stay intact.
export const compactGreetingPreviewRevision="greet-reference-preview-2";
export function compactGreetingActivities(locale:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const old=greetingActivities(locale,mode),segments=greetingSegments(locale);
 const chosen=new Set<string>();
 if(mode==="practice")for(const segment of segments)for(const [i,u] of segment.entries()){
  // Complement listening with contextual choice rather than duplicating both for every item.
  chosen.add((i%2===0?"listen":"choose")+":"+u.chunk.id);
 }
 return old.filter(a=>mode!=="practice"||!["listen","choose"].includes(a.kind)||chosen.has(a.kind+":"+a.chunk.id)).map(a=>({...a,id:a.id.replace(greetingContentRevision,compactGreetingPreviewRevision),chunk:a.chunk.id==="bye"?{...a.chunk,aliasesEn:[...a.chunk.aliasesEn,"See you","See you later"]}:a.chunk}));
}
export function compactGreetingPrompt(locale:TargetLocale,mode:StudyMode,a:EarlyActivity,ui:SupportLocale){
 if(mode==="practice"&&a.chunk.id==="morning")return ui==="en-GB"?"At 8 am, greet someone using the time of day.":"Às 8h, cumprimente alguém de acordo com o horário.";
 if(mode==="practice"&&a.chunk.id==="bye")return ui==="en-GB"?"You are leaving. Give a general farewell.":"Você está indo embora. Despeça-se sem desejar algo específico.";
 return greetingPrompt(locale,mode,a,ui);
}
export function greetingNaturalVariants(locale:TargetLocale,chunk:string):readonly string[]{
 if(chunk==="hello"&&locale.startsWith("en"))return ["Hi!"];
 if(chunk==="bye")return locale.startsWith("es")?["¡Hasta luego!"]:["Bye!","See you!"];
 return [];
}

 // Restricted spelling feedback for already authored greeting aliases only.
 export function gradeCompactGreeting(a:EarlyActivity,locale:TargetLocale,answer:string){
  const result=gradeActivity(a,locale,answer);
  if(result!=="incorrect"||a.kind!=="recall"||!locale.startsWith("es"))return {result};
  const spelling=minorStudySpelling(a,locale,answer);
  if(spelling)return {result:"correct" as const,feedback_note:"spelling",corrected_form:spelling};
  const normal=normaliseStudyAnswer(answer);
  // Only omitted acute accents in these specific greeting phrases; no ñ or other transformations.
  const allowed=a.chunk.aliasesEs.find(x=>{const n=normaliseStudyAnswer(x);return /[áéíóú]/.test(n)&&n.replace(/[áéíóú]/g,ch=>({"á":"a","é":"e","í":"i","ó":"o","ú":"u"}[ch]!))===normal;});
  return allowed?{result:"correct" as const,feedback_note:"spelling",corrected_form:allowed}:{result};
 }
