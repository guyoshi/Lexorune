// Shared reference lesson bank. Studio-only; real server gates are unchanged.
import type {EarlyActivity,CoreChunk,TargetLocale,StudyMode,SupportLocale,ActivityKind,Bilingual} from "../../study/core.ts";
import {normaliseStudyAnswer,support} from "../../study/core.ts";
import {referenceUnit,regionalUnit} from "./reference-units.ts";
import {villageReferenceScene} from "../village/reference-activities.ts";
import {greetingSegments} from "./greet-next.ts";
import {productionCue} from "../../learning-cues.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type Lesson={id:string;phase:string;title:Bilingual;objective:Bilingual;scenes:readonly [string,string,string];units:ReturnType<typeof referenceUnit>[];oralId:string;createIds:readonly [string,string]};
const L=(phase:string,part:number,pt:string,en:string,objPt:string,objEn:string,scenes:Lesson["scenes"],ids:string[],oral:string,create:string[]):Lesson=>({id:"island."+phase+"."+part,phase:"island."+phase,title:b(pt,en),objective:b(objPt,objEn),scenes,units:ids.map(referenceUnit),oralId:referenceUnit(oral).chunk.id,createIds:[referenceUnit(create[0]).chunk.id,referenceUnit(create[1]).chunk.id]});
export const islandReferenceLessons:readonly Lesson[]=[
 L("courtesy",1,"Cortesia no dia a dia","Everyday courtesy","Agradecer, chamar atenção e pedir desculpas.","Thank, get attention and apologise.",["street","station","bakery"],["thanks","please","excuse","sorry","welcome","water-please"],"excuse",["welcome","thanks"]),
 L("courtesy",2,"Pedir licença e esperar","Permission and waiting","Fazer pedidos curtos e respeitosos.","Make short polite requests.",["station","information","street"],["favour","moment","wait","okay","pass","no-problem"],"pass",["moment","wait"]),
 L("name",1,"Conhecer alguém","Meeting someone","Dizer e perguntar nomes; devolver a pergunta.","Give and ask names; return a question.",["meetup","information","cafe"],["my-name","your-name","meet","and-you","are-ana","yes-ana"],"your-name",["yes-ana","meet"]),
 L("name",2,"De onde você é?","Where are you from?","Perguntar origem e identificar outra pessoa.","Ask about origins and identify another person.",["meetup","information","station"],["where-from","from","who-name","are-ana","yes-ana"],"where-from",["from","who-name"]),
 L("repair",1,"Não entendi","I didn't understand","Pedir repetição e explicação durante uma conversa.","Ask for repetition and clarification.",["information","station","street"],["understand","repeat","slowly","meaning","again","help-please"],"repeat",["slowly","again"]),
 L("repair",2,"Palavras para conversar","Words for conversation","Identificar palavras, frases, perguntas e respostas.","Identify words, sentences, questions and answers.",["information","meetup","note"],["word","sentence","question","answer"],"question",["answer","sentence"]),
 L("repair",3,"Falar e ouvir","Speaking and listening","Dizer que não fala bem e solicitar atenção.","Say you don't speak well and request attention.",["meetup","information","station"],["speak","listen","speak-question","say","slow-down","speak-up"],"speak",["speak-question","say"]),
 L("state",1,"Como você está?","How are you?","Conversar sobre bem-estar.","Talk about how you feel.",["walk","meetup","cafe"],["how","fine","tired","not-well","happy","sad"],"how",["happy","tired"]),
 L("state",2,"Fome, sede e temperatura","Hunger, thirst and temperature","Expressar necessidades físicas imediatas.","Express immediate physical needs.",["trail","cafe","station"],["hungry","thirsty","cold","hot","very-tired","are-tired"],"thirsty",["very-tired","are-tired"]),
 L("identify",1,"O que é isto?","What's this?","Identificar itens úteis numa viagem.","Identify useful travel objects.",["map","information","station"],["what-this","water","map","ticket","phone"],"what-this",["phone","ticket"]),
 L("identify",2,"Objetos que levamos","Things we carry","Identificar bolsa, livro, chave e dono.","Identify a bag, book, key and owner.",["trail","information","map"],["bag","book","key","this-mine","whose"],"whose",["this-mine","key"]),
 L("have",1,"O que você tem?","What have you got?","Perguntar e responder sobre posse.","Ask and answer about possession.",["trail","station","information"],["have-map","have-water","yes-have","no-have","no-ticket","what-have"],"have-water",["no-ticket","have-map"]),
 L("have",2,"Números de 1 a 5","Numbers 1 to 5","Reconhecer e dizer pequenas quantidades.","Recognise and say small quantities.",["cafe","station","information"],["one","two","three","four","five"],"three",["two","five"]),
 L("have",3,"Números de 6 a 10","Numbers 6 to 10","Reconhecer e dizer quantidades e números de referência.","Recognise and say quantities and reference numbers.",["station","cafe","information"],["six","seven","eight","nine","ten"],"eight",["six","ten"]),
 L("need",1,"Preciso de água","I need water","Pedir água e dizer o que precisa ou quer.","Ask for water and say what you need or want.",["cafe","bakery","trail"],["need-water","like-water","want-map","need-help-question","coffee","what-need"],"like-water",["coffee","need-water"]),
 L("need",2,"Pedir comida","Ordering food","Pedir alimentos e quantidades com cortesia.","Order food and quantities politely.",["bakery","cafe","information"],["bread","food","only-water","more-water","two-coffees"],"two-coffees",["more-water","bread"]),
 L("need",4,"Cozinha e mercado","Kitchen and market","Pedir ingredientes e entender ordens simples de cozinha.","Order ingredients and follow simple kitchen instructions.",["bakery","cafe","information"],["apple-please","carrot-please","egg-please","milk-please","chop","fry","fridge"],"egg-please",["milk-please","fry"]),
 L("need",3,"Comprar e pagar","Buying and paying","Perguntar preço, pedir conta e pagar.","Ask the price, request the bill and pay.",["bakery","cafe","station"],["price","buy","bill","card","takeaway","two-euros","five-euros"],"price",["card","bill"]),
 L("location",1,"Onde fica?","Where is it?","Perguntar onde ficam serviços essenciais.","Ask where essential places are.",["station","street","information"],["where-station","here","there","where-water","hotel","toilet"],"toilet",["hotel","where-station"]),
 L("location",2,"Seguir direções","Following directions","Compreender instruções curtas e distância.","Understand short directions and distance.",["street","station","map"],["left","right","straight","near","far","street","go-back"],"straight",["left","right"]),
 L("location",3,"Procurar o caminho","Finding your way","Dizer o que procura e entender instruções.","Say what you are looking for and understand directions.",["map","information","street"],["look-for","where-station","here","there","straight"],"look-for",["where-station","straight"]),
 L("help",1,"Pedir ajuda","Asking for help","Pedir ajuda e explicar que está perdido.","Ask for help and say you are lost.",["help","information","station"],["can-help","need-help","lost","help-thanks","help-please"],"can-help",["need-help","lost"]),
 L("help",2,"Quando algo dá errado","When something goes wrong","Solicitar ajuda imediata e identificar uma emergência.","Request immediate help and identify an emergency.",["information","help","street"],["doctor","police","emergency","call-now","ambulance"],"doctor",["call-now","ambulance"]),
 L("help",3,"Instruções rápidas","Quick instructions","Compreender comandos e avisos cotidianos.","Understand everyday instructions and warnings.",["information","street","station"],["come-in","come-on","look-out","sit-down","stand-up"],"look-out",["come-in","sit-down"])
];
export const islandReferenceRevision="island-reference-preview-1";
export const referenceRevisionFor=(lesson:string)=>islandReferenceRevision+":"+lesson;
export function referenceLesson(id:string){return islandReferenceLessons.find(l=>l.id===id);}
export function referenceLessonFromRevision(revision:unknown){return typeof revision==="string"&&revision.startsWith(islandReferenceRevision+":")?referenceLesson(revision.slice(islandReferenceRevision.length+1)):undefined;}
export function referenceChunks(id:string,locale:TargetLocale){return referenceLesson(id)?.units.map(u=>regionalUnit(u,locale))??[];}
export function referencePhaseChunks(phase:string,locale:TargetLocale){return phase==="island.greet"?greetingSegments(locale).flat().map(x=>x.chunk):[...new Map(islandReferenceLessons.filter(l=>l.phase===phase).flatMap(l=>referenceChunks(l.id,locale)).map(c=>[c.id,c])).values()];}
// Dialogue-stage scene per lesson when it differs from the transfer scene.
export const referenceDialogueScenes:Record<string,string>={"island.greet":"information","island.need.3":"bakery"};
export function referenceDialogueScene(id:string){return Object.hasOwn(referenceDialogueScenes,id)?referenceDialogueScenes[id]:referenceScene(id,"transfer");}
export function referenceScene(id:string,mode:StudyMode){if(id.startsWith("village."))return villageReferenceScene(id);const l=referenceLesson(id);return l?.scenes[mode==="practice"?0:mode==="transfer"?1:2]??"information";}
export function referencePrompt(id:string,a:EarlyActivity,mode:StudyMode,ui:SupportLocale,variant:TargetLocale){const current=referenceLesson(id),earlier=islandReferenceLessons.slice(0,islandReferenceLessons.findIndex(l=>l.id===id));const u=current?.units.find(u=>u.chunk.id===a.chunk.id)??(mode==="retention"?earlier.flatMap(l=>l.units).find(u=>u.chunk.id===a.chunk.id):undefined);const greeting=mode==="retention"?greetingSegments("en-GB").flat().find(u=>u.chunk.id===a.chunk.id):undefined;const context=support(u?mode==="practice"?u.chunk.context:mode==="transfer"?u.transfer:u.retention:greeting?.prompts.retention??a.chunk.context,ui);return a.kind==="recall"?productionCue(a.chunk,variant,ui,context):context;}
export function referenceActivities(id:string,locale:TargetLocale,mode:StudyMode):EarlyActivity[]{
 const l=referenceLesson(id);if(!l)throw Error("unknown reference lesson");
 const chunks=referenceChunks(id,locale),isEs=locale.startsWith("es"),norm=normaliseStudyAnswer;
 const build=(c:CoreChunk,kind:ActivityKind,i:number,pool:readonly CoreChunk[]=chunks):EarlyActivity=>{
  const aliases=new Set((isEs?c.aliasesEs:c.aliasesEn).map(norm)),alternatives=pool.filter(o=>o.id!==c.id&&norm(o.meaning.pt)!==norm(c.meaning.pt)&&!(isEs?o.aliasesEs:o.aliasesEn).some(x=>aliases.has(norm(x))));
  const offset=i%Math.max(1,alternatives.length),options=alternatives.slice(offset).concat(alternatives.slice(0,offset)).slice(0,2);
  if(kind==="listen"||kind==="choose")options.splice((i+(mode==="retention"?1:0))%(options.length+1),0,c);
  return {id:id+"."+mode+"."+kind+"."+c.id,kind,chunk:c,options:kind==="listen"||kind==="choose"?options:[]};
 };
 if(mode==="practice")return [...chunks.flatMap((c,i)=>[build(c,"discover",i),build(c,"repeat",i)]),...chunks.map((c,i)=>build(c,"listen",i)),...chunks.map((c,i)=>build(c,"recall",i))];
 const kinds:ActivityKind[]=["repeat","listen","choose","recall"],ordered=mode==="transfer"?chunks.slice(1).concat(chunks.slice(0,1)):[...chunks].reverse();
 const result=ordered.map((c,i)=>build(c,kinds[(i+(mode==="retention"?2:0))%4],i));
 if(mode==="retention"){
  // Studio ordered curriculum: the isolated preview assumes earlier lessons have been taught.
  const index=islandReferenceLessons.findIndex(x=>x.id===id),current=new Set(chunks.map(c=>c.id));
  const previous=[...new Map([...greetingSegments(locale).flat().map(x=>x.chunk),...islandReferenceLessons.slice(0,index).flatMap(x=>referenceChunks(x.id,locale))].map(c=>[c.id,c])).values()].filter(c=>!current.has(c.id));
  if(previous.length>=2){const a=previous[(index*7)%previous.length],recent=previous.filter(c=>c.id!==a.id),b=recent[recent.length-1-(index%Math.min(3,recent.length))];
   result.push(build(a,"listen",index,[...previous,...chunks]),build(b,"repeat",index+1,[...previous,...chunks]));
  }
 }
 return result;
}
export function referenceApplications(id:string,locale:TargetLocale){const l=referenceLesson(id);if(!l)throw Error("unknown reference lesson");const get=(key:string)=>{const unit=l.units.find(u=>u.chunk.id===key);if(!unit)throw Error("unknown application "+key);return {chunk:regionalUnit(unit,locale),pt:unit.transfer.pt,en:unit.transfer.en};};return {oral:get(l.oralId),create:l.createIds.map(get)};}
