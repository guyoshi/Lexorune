import {researchQueries,nativeVariants} from "./native-examples.ts";
import type {ResearchQuery} from "./native-examples.ts";

export type SourceLead={id:string;title:string;url:string;rightsUrl:string;status:"research";notePt:string;noteEn:string};
// Source pages only, not approved clips. No invented timestamps, downloads or provider calls.
const voaRights="https://learningenglish.voanews.com/p/6861.html";
const texasRights="https://coerll.utexas.edu/coerll/oer/spanish-proficiency-exercises/";
export function sourceLeads(row:ResearchQuery):SourceLead[]{
 const leads:SourceLead[]=[
  {id:"commons-timedtext",title:"Wikimedia Commons · TimedText",url:"https://commons.wikimedia.org/w/index.php?"+new URLSearchParams({search:'"' + row.query + '"',title:"Special:Search",profile:"advanced",ns102:"1"}).toString(),rightsUrl:"https://commons.wikimedia.org/wiki/Commons:Timed_Text/en",status:"research",notePt:"Pesquisar a expressão exata nas legendas, não apenas no título. Confirmar idioma original, trecho, sotaque e licença da mídia.",noteEn:"Search exact spoken phrases in captions, not just titles. Verify original language, segment, accent and media rights."},
  {id:"filmot",title:"Filmot",url:"https://filmot.com/",rightsUrl:"https://apiv1.filmot.com/terms",status:"research",notePt:"Pesquisar a expressão nas legendas. API e direitos de cada vídeo ainda a verificar.",noteEn:"Search captions for the expression. API and individual video rights still need review."},
  {id:"youglish",title:"YouGlish",url:row.url,rightsUrl:"https://youglish.com/api/doc/js-api",status:"research",notePt:"Pesquisa editorial externa; integração comercial/mobile aguarda autorização.",noteEn:"External editorial research; commercial/mobile integration awaits permission."}
 ];
 if(row.variant.startsWith("en")&&row.phase==="island.greet"){
  if(row.chunk==="morning")leads.unshift({id:"commons-life-morning",title:"Life with Father (1947) · 02:29.504",url:"https://commons.wikimedia.org/wiki/TimedText:Life_with_Father_(1947)_by_Michael_Curtiz.webm.en.srt",rightsUrl:"https://commons.wikimedia.org/wiki/File:Life_with_Father_(1947)_by_Michael_Curtiz.webm",status:"research",notePt:"Duas pessoas trocam Good morning. Domínio público nos EUA; confirmar território e reprodução.",noteEn:"Two people exchange Good morning. US public domain; verify territory and playback."});
  if(row.chunk==="greet-afternoon")leads.unshift({id:"commons-star-afternoon",title:"A Star Is Born (1937) · 11:28.207",url:"https://commons.wikimedia.org/wiki/TimedText:A_Star_Is_Born_(1937).webm.en.srt",rightsUrl:"https://commons.wikimedia.org/wiki/File:A_Star_Is_Born_(1937).webm",status:"research",notePt:"Legenda contém Good afternoon. Direitos da restauração/território e trecho precisam de revisão.",noteEn:"Caption contains Good afternoon. Review restoration/territory rights and playback."});
 }
 if(row.variant==="en-US"){
  if(["island.help","island.location","island.courtesy"].includes(row.phase))leads.push({id:"voa-help",title:"VOA · Lesson 47: How Can I Help?",url:"https://learningenglish.voanews.com/a/lets-learn-english-lesson-47-how-can-i-help/3737352.html",rightsUrl:voaRights,status:"research",notePt:"Fonte de pesquisa, aula encenada. Verificar frase, fala, licença individual e adequação ao objetivo; não é fala nativa espontânea comprovada.",noteEn:"Research source, scripted lesson. Verify phrase, speech, individual rights and suitability; not verified spontaneous native speech."});
  if(row.phase==="island.greet"&&row.chunk==="hello")leads.unshift({id:"voa-welcome",title:"VOA · Lesson 1: Welcome!",url:"https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html",rightsUrl:voaRights,status:"research",notePt:"Diálogo contém Hi; verificar se o trecho e a variante alternativa servem ao objetivo.",noteEn:"Dialogue contains Hi; check whether the segment and alternative form fit the objective."});
  if(row.phase==="island.greet"&&row.chunk==="bye")leads.unshift({id:"voa-bye",title:"VOA · Lesson 2: Hello, I'm Anna!",url:"https://learningenglish.voanews.com/a/lets-learn-english-lesson-2-hello/3113733.html",rightsUrl:voaRights,status:"research",notePt:"Transcrição contém Bye; localizar trecho, confirmar áudio, imagem e direitos.",noteEn:"Transcript includes Bye; locate the segment and verify audio, picture and rights."});
  leads.push({id:"voa-course",title:"VOA · Let's Learn English 1",url:"https://learningenglish.voanews.com/p/5644.html",rightsUrl:voaRights,status:"research",notePt:"Acervo em inglês americano. Somente material original autorizado, com crédito.",noteEn:"American English collection. Original authorised material only, with attribution."});
 }
 if(row.variant.startsWith("es"))leads.push({id:"texas-spe",title:"UT Austin · Spanish Proficiency Exercises",url:"https://laits.utexas.edu/spe/",rightsUrl:texasRights,status:"research",notePt:"Acervo CC BY; verificar vídeo individual, expressão e origem do falante.",noteEn:"CC BY collection; verify individual video, phrase and speaker origin."});
 if(row.variant==="es-MX"&&row.phase==="island.greet")leads.push({id:"texas-int01",title:"UT Austin · Social introductions",url:"https://laits.utexas.edu/spe/int01.html",rightsUrl:texasRights,status:"research",notePt:"Inclui falante de Monterrey. Não comprova a expressão-alvo; revisar o vídeo.",noteEn:"Includes a speaker from Monterrey. Target phrase not verified; review the video."});
 // 10 Dec 2026: source/transcript evidence only. No new playable preview or
 // approval; regional provenance is not a substitute for listening.
 if(row.phase==="island.greet"){
  if(row.variant==="es-MX"&&["hello","greet-afternoon"].includes(row.chunk))leads.unshift({id:"texas-sol-p",title:"UT Austin · Sol P. (Mexicali)",url:"https://www.laits.utexas.edu/spe/beg09.html",rightsUrl:texasRights,status:"research",notePt:"Transcrição individual: Hola, buenas tardes. Falante de Mexicali; confirmar arquivo, tempos, áudio e direitos individuais.",noteEn:"Individual transcript: Hola, buenas tardes. Speaker from Mexicali; verify file, timings, audio and individual rights."});
  if(row.variant==="en-GB"&&row.chunk==="greet-evening")leads.unshift({id:"commons-cambridge-evening",title:"Cambridge Law Faculty · 00:05.330",url:"https://commons.wikimedia.org/wiki/TimedText:%27Principle_and_Pragmatism_in_Developing_Private_Law%27-_2019_Cambridge_Freshfields_Lecture.webm.en-gb.srt",rightsUrl:"https://commons.wikimedia.org/wiki/File:%27Principle_and_Pragmatism_in_Developing_Private_Law%27-_2019_Cambridge_Freshfields_Lecture.webm",status:"research",notePt:"CC BY 3.0; legenda de saudação formal 5.330–12.480. Confirmar sotaque, corte, áudio e direitos individuais.",noteEn:"CC BY 3.0; formal greeting caption 5.330–12.480. Verify accent, clip bounds, audio and individual rights."});
  if(row.variant==="en-GB"&&row.chunk==="bye")leads.push({id:"commons-glam-goodbye",title:"The GLAM-Wiki Revolution",url:"https://commons.wikimedia.org/wiki/TimedText:The_GLAM-Wiki_Revolution.webm.en-gb.srt",rightsUrl:"https://commons.wikimedia.org/wiki/File:The_GLAM-Wiki_Revolution.webm",status:"research",notePt:"Goodbye em fala citada; CC BY-SA 4.0, música/marcas de terceiros. Tempo, sotaque e contexto não confirmados.",noteEn:"Goodbye in quoted speech; CC BY-SA 4.0, third-party music/trademarks. Timing, accent and context unverified."});
  if(row.variant==="en-US"&&row.chunk==="greet-day")leads.push({id:"commons-earnest-day",title:"Josh Earnest Calling Kansas City",url:"https://commons.wikimedia.org/wiki/TimedText:Josh_Earnest_Calling_Kansas_City.webm.en.srt",rightsUrl:"https://commons.wikimedia.org/wiki/File:Josh_Earnest_Calling_Kansas_City.webm",status:"research",notePt:"Resultado indexado contém Have a good day; página completa indisponível na consulta. Sem tempo ou licença individual confirmados.",noteEn:"Indexed result contains Have a good day; full page unavailable during research. Timing and individual licence unverified."});
  if(row.variant.startsWith("es")&&row.chunk==="greet-night")leads.push({id:"texas-night-taxi",title:"UT Austin · Negotiate a taxi ride",url:"https://www.laits.utexas.edu/spe/int07.html",rightsUrl:texasRights,status:"research",notePt:"Exemplo simplificado contém Muy buenas noches. Falante, variante, tempo e direitos ainda a confirmar.",noteEn:"Simplified example contains Muy buenas noches. Speaker, variant, timing and rights still to verify."});
  if(row.variant.startsWith("es")&&["hello","morning","greet-afternoon","greet-night","bye"].includes(row.chunk))leads.push({id:"filmot-tu-escuela",title:"Tu escuela de español · saludos y despedidas (España)",url:"https://filmot.com/sidebyside/3juq0bWjxLA/es/auto.es/Spanish/Spanish%2B%28auto-generated%29/Aprender%2Bespa%C3%B1ol%3A%2BSaludos%2By%2Bdespedidas%2B%28nivel%2Bb%C3%A1sico%29",rightsUrl:"https://www.youtube.com/watch?v=3juq0bWjxLA",status:"research",notePt:"Legendas indexadas incluem cumprimentos. Sem autorização de recorte/uso comercial; conferir áudio, expressão e variante.",noteEn:"Indexed captions include greetings. No clipping/commercial permission; verify audio, expression and variety."});
  if(row.variant==="en-US"&&["bye","greet-day"].includes(row.chunk))leads.push({id:"voa-coworker-farewell",title:"VOA · How Do You Say Goodbye to a Coworker?",url:"https://learningenglish.voanews.com/a/how-do-you-say-goodbye-to-a-coworker-/4908017.html",rightsUrl:voaRights,status:"research",notePt:"Texto contém Have a good day; não confirma um trecho de vídeo. Conferir mídia original e direitos.",noteEn:"Text includes Have a good day; does not establish a video segment. Verify original media and rights."});
  if(row.variant.startsWith("es")&&row.chunk==="greet-day")leads.push({id:"ndla-day-permission",title:"NDLA · Preguntar e indicar direcciones",url:"https://ndla.no/r/spansk-2/preguntar-e-indicar-direcciones/65187dd2af",rightsUrl:"https://ndla.no/r/spansk-2/preguntar-e-indicar-direcciones/65187dd2af",status:"research",notePt:"Diálogos escritos incluem a expressão. Filmes CC BY-NC-ND 4.0: não recortar nem incorporar em produto comercial sem autorização específica. Confirmar fala e variante antes de solicitar licença.",noteEn:"Written dialogues include the expression. Films are CC BY-NC-ND 4.0: do not clip or include in a commercial product without specific permission. Confirm spoken form and variety before requesting rights."});
  if(row.variant.startsWith("es")&&row.chunk==="greet-day")leads.unshift({id:"educamadrid-day-protected",title:"EducaMadrid · Que tengas un buen día (04:15)",url:"https://mediateca.educa.madrid.org/video/lhggsjuuuv44c14d",rightsUrl:"https://mediateca.educa.madrid.org/aviso-legal",status:"research",notePt:"Legenda 04:15.620–04:20.199; vídeo com acesso protegido. Não contornar acesso; solicitar autorização e fonte pública.",noteEn:"Caption 04:15.620–04:20.199; access-protected video. Do not bypass access; request permission and a public source."});
  if(row.variant.startsWith("es")&&["greet-day","greet-night"].includes(row.chunk))leads.push({id:"straightfromspain-greetings",title:"Straight from Spain · Greetings and farewells",url:"https://www.straightfromspain.com/post/spanish-greetings-farewells",rightsUrl:"https://www.straightfromspain.com/post/spanish-greetings-farewells",status:"research",notePt:"Página apresenta vídeo de professores nativos; solicitar autorização e confirmar frase, sentido, sotaque e trecho. Direitos não verificados.",noteEn:"Page presents a native-teacher video; request permission and confirm phrase, sense, accent and segment. Rights unverified."});
  if(row.variant.startsWith("es")&&row.chunk==="greet-day")leads.unshift({id:"holamigo-day",title:"Holamigo · despedidas em espanhol",url:"https://www.youtube.com/watch?v=olA8ersW14U",rightsUrl:"https://www.youtube.com/t/terms",status:"research",notePt:"Descrição lista Que tengas un buen día. Pedir licença do autor; sem download ou recorte.",noteEn:"Description lists Que tengas un buen día. Ask the author for permission; no downloading or clipping."});
  if(row.variant.startsWith("es")&&row.chunk==="bye")leads.push({id:"texas-beg08-farewell",title:"UT Austin · Introduce yourself and a friend",url:"https://www.laits.utexas.edu/spe/beg08.html",rightsUrl:texasRights,status:"research",notePt:"Página contém Hasta luego; confirmar se é fala de vídeo ou apenas exercício escrito. Não atribuir sotaque.",noteEn:"Page contains Hasta luego; verify whether spoken in the video or only a written exercise. Do not assign accent."});
 }
 return leads;
}
export function greetingMediaQueue(){
 return nativeVariants.flatMap(variant=>researchQueries(variant,"island.greet","candidate").map(row=>({...row,priority:["hello","bye","morning","greet-afternoon"].includes(row.chunk)?"first":"later",leads:sourceLeads(row)})));
}
export type EditorialDraft={phase:string;chunk:string;variant:ResearchQuery["variant"];phrase:string;revision:string;sourceUrl:string;notes:string;status:"pending-review";approved:false};
export function createEditorialDraft(row:ResearchQuery,sourceUrl:string,notes:string):EditorialDraft|null{
 try{const u=new URL(sourceUrl.trim());if(u.protocol!=="https:"||u.username||u.password||u.href.length>2048||notes.length>500)return null;
 return {phase:row.phase,chunk:row.chunk,variant:row.variant,phrase:row.phrase,revision:row.revision,sourceUrl:u.href,notes:notes.trim(),status:"pending-review",approved:false};
 }catch{return null;}
}

export const editorialDraftLimit=1000;
export function editorialDraftKey(d:EditorialDraft){return JSON.stringify([d.phase,d.chunk,d.variant,d.revision,d.sourceUrl]);}
// Reconstruct from the authoritative curriculum; imported data can never grant approval.
export function importEditorialDrafts(raw:string):EditorialDraft[]|null{
 if(raw.length>2000000)return null;
 try{
  const data=JSON.parse(raw);
  if(!data||data.schema!=="lexorune-native-editorial-v1"||data.status!=="research-only"||!Array.isArray(data.drafts)||data.drafts.length>editorialDraftLimit)return null;
  const result=new Map<string,EditorialDraft>();
  for(const d of data.drafts){
   if(!d||typeof d!=="object"||d.approved!==false||d.status!=="pending-review"||!nativeVariants.includes(d.variant)||typeof d.phase!=="string"||typeof d.sourceUrl!=="string"||typeof d.notes!=="string")return null;
   const mode=d.revision==="legacy"?"legacy":"candidate";
   const row=researchQueries(d.variant,d.phase,mode).find(r=>r.chunk===d.chunk&&r.revision===d.revision&&r.phrase===d.phrase);
   if(!row)return null;
   const draft=createEditorialDraft(row,d.sourceUrl,d.notes);
   if(!draft)return null;
   result.set(editorialDraftKey(draft),draft);
  }
  return [...result.values()];
 }catch{return null;}
}
