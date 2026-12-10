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
  if(row.phase==="island.greet"&&row.chunk==="hello")leads.unshift({id:"voa-welcome",title:"VOA · Lesson 1: Welcome!",url:"https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html",rightsUrl:voaRights,status:"research",notePt:"Diálogo contém Hi; verificar se o trecho e a variante alternativa servem ao objetivo.",noteEn:"Dialogue contains Hi; check whether the segment and alternative form fit the objective."});
  if(row.phase==="island.greet"&&row.chunk==="bye")leads.unshift({id:"voa-bye",title:"VOA · Lesson 2: Hello, I'm Anna!",url:"https://learningenglish.voanews.com/a/lets-learn-english-lesson-2-hello/3113733.html",rightsUrl:voaRights,status:"research",notePt:"Transcrição contém Bye; localizar trecho, confirmar áudio, imagem e direitos.",noteEn:"Transcript includes Bye; locate the segment and verify audio, picture and rights."});
  leads.push({id:"voa-course",title:"VOA · Let's Learn English 1",url:"https://learningenglish.voanews.com/p/5644.html",rightsUrl:voaRights,status:"research",notePt:"Acervo em inglês americano. Somente material original autorizado, com crédito.",noteEn:"American English collection. Original authorised material only, with attribution."});
 }
 if(row.variant.startsWith("es"))leads.push({id:"texas-spe",title:"UT Austin · Spanish Proficiency Exercises",url:"https://laits.utexas.edu/spe/",rightsUrl:texasRights,status:"research",notePt:"Acervo CC BY; verificar vídeo individual, expressão e origem do falante.",noteEn:"CC BY collection; verify individual video, phrase and speaker origin."});
 if(row.variant==="es-MX"&&row.phase==="island.greet")leads.push({id:"texas-int01",title:"UT Austin · Social introductions",url:"https://laits.utexas.edu/spe/int01.html",rightsUrl:texasRights,status:"research",notePt:"Inclui falante de Monterrey. Não comprova a expressão-alvo; revisar o vídeo.",noteEn:"Includes a speaker from Monterrey. Target phrase not verified; review the video."});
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
