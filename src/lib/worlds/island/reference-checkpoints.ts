// Final reading and independent Guardian preview: never writes account evidence.
import type {CoreChunk,TargetLocale,Bilingual} from "../../study/core.ts";
import {referencePhaseChunks} from "./reference-lessons.ts";
const b=(pt:string,en:string):Bilingual=>({pt,en});
type CheckTask={id:string;phase:string;modality:"reading"|"listening"|"speaking"|"writing";chunk:CoreChunk;prompt:Bilingual;passage?:{en:string;es:string};question?:{en:string;es:string};interaction?:{audio:{en:string;es:string};cue:Bilingual};options?:readonly CoreChunk[];visualChoices?:Record<string,string>;audioSequence?:{en:string;es:string}[];scene:string};
const forms=[
 {name:"Lia",en:"Hello. My name is Lia. I have a map. I need water.",es:"Hola. Me llamo Lia. Tengo un mapa. Necesito agua.",item:["a map","un mapa"],need:["water","agua"]},
 {name:"Eva",en:"Good morning! My name is Eva. I have a ticket. I need water.",es:"¡Buenos días! Me llamo Eva. Tengo un billete. Necesito agua.",item:["a ticket","un billete"],need:["water","agua"]},
 {name:"Ana",en:"Good afternoon! My name is Ana. I have water. I need a map.",es:"¡Buenas tardes! Me llamo Ana. Tengo agua. Necesito un mapa.",item:["water","agua"],need:["a map","un mapa"]}
] as const;
const answer=(id:string,en:string,es:string,pt:string,aliasesEn:readonly string[]=[],aliasesEs:readonly string[]=[]):CoreChunk=>({id,en,es,meaning:b(pt,en),context:b(pt,en),aliasesEn:[en,...aliasesEn],aliasesEs:[es,...aliasesEs]});
function functionalReading(form:number,locale:TargetLocale):CheckTask[]{
 const task=(key:string,passage:{en:string;es:string},scene:string,pt:string,en:string,chunk:CoreChunk):CheckTask=>({id:"read."+form+"."+key,phase:"island.book",modality:"reading",chunk,prompt:b(pt,en),passage,scene});
 const f=form%5;
 if(f===2){
  const passage={en:"Coffee · €2\nBread · €5\nWater · €1",es:"Café · €2\nPan · €5\nAgua · €1"};
  return [
   task("coffee",passage,"cafe","Quanto custa o café?","How much is the coffee?",answer("read-coffee","2","2","2",["two euros","2 euros","€2"],["dos euros","2 euros","€2"])),
   task("bread",passage,"cafe","Qual item custa €5?","Which item costs €5?",answer("read-bread","bread","pan","Pão",["some bread"],["el pan"])),
   task("water",passage,"cafe","Quanto custa a água?","How much is the water?",answer("read-water","1","1","1",["one euro","1 euro","€1"],["un euro","1 euro","€1"]))
  ];
 }
 if(f===3){
  const toilet=locale==="en-US"?"Restroom":"Toilet",passage={en:"Station · ↑\nHotel · ←\n"+toilet+" · →",es:"Estación · ↑\nHotel · ←\nBaño · →"};
  return [
   task("station",passage,"street","Qual é a direção da estação?","Which direction is the station?",answer("read-straight","straight","recto","Em frente",["go straight","up","↑","straight ahead"],["siga recto","derecho","siga derecho","↑"])),
   task("hotel",passage,"street","Qual serviço fica à esquerda?","Which service is on the left?",answer("read-hotel","hotel","hotel","Hotel",["the hotel"],["el hotel"])),
   task("toilet",passage,"street","Qual serviço fica à direita?","Which service is on the right?",answer("read-toilet",toilet,"baño","Banheiro",["the toilet","toilet","restroom","the restroom","bathroom"],["el baño","aseo"]))
  ];
 }
 const passage={en:"Hello. I'm looking for the station. I don't have a ticket. I need help.",es:"Hola. Busco la estación. No tengo "+(locale==="es-MX"?"boleto":"billete")+". Necesito ayuda."};
 return [
  task("destination",passage,"note","Qual lugar a pessoa procura?","Which place is the person looking for?",answer("read-destination","station","estación","Estação",["the station","train station"],["la estación"])),
  task("missing",passage,"note","Qual objeto está faltando?","Which object is missing?",answer("read-missing","ticket",locale==="es-MX"?"boleto":"billete","Passagem",["a ticket"],["billete","boleto","un billete","un boleto"])),
  task("request",passage,"note","Do que a pessoa precisa?","What does the person need?",answer("read-request","help","ayuda","Ajuda",["some help"],["la ayuda"]))
 ];
}
export function readingReference(form:number,locale:TargetLocale):CheckTask[]{
 if(form%5>=2)return functionalReading(form,locale);
 const f=forms[form%forms.length],item=locale==="es-MX"&&f.item[1]==="un billete"?"un boleto":f.item[1];
 const text={en:f.en,es:locale==="es-MX"?f.es.replace("un billete","un boleto"):f.es};
 return [
 {id:"read."+form+".name",phase:"island.book",modality:"reading",chunk:answer("read-name",f.name,f.name,f.name),prompt:b("Qual é o nome dela?","What's her name?"),passage:text,question:{en:"What's her name?",es:"¿Cómo se llama ella?"},scene:"note"},
 {id:"read."+form+".have",phase:"island.book",modality:"reading",chunk:answer("read-have",f.item[0],item,"Objeto",[f.item[0].replace(/^a /,"")],[item.replace(/^un /,""),"billete","boleto"].filter(a=>item.includes(a)||item==="un boleto"&&a==="billete")),prompt:b("O que ela tem?","What does she have?"),passage:text,question:{en:"What does she have?",es:"¿Qué tiene ella?"},scene:"note"},
 {id:"read."+form+".need",phase:"island.book",modality:"reading",chunk:answer("read-need",f.need[0],f.need[1],"Necessidade",[f.need[0].replace(/^a /,"")],[f.need[1].replace(/^un /,"")]),prompt:b("Do que ela precisa?","What does she need?"),passage:text,question:{en:"What does she need?",es:"¿Qué necesita ella?"},scene:"note"}
 ];
}
const chosen=(locale:TargetLocale,phase:string,id:string)=>{const c=referencePhaseChunks(phase,locale).find(x=>x.id===id);if(!c)throw Error("missing taught checkpoint unit "+phase+":"+id);return c;};
export function guardianReference(form:number,locale:TargetLocale):CheckTask[]{
 const formIndex=form%4,f=formIndex%2,optionSlot=formIndex%3,task=(phase:string,id:string,modality:CheckTask["modality"],pt:string,en:string,scene:string):CheckTask=>{const p="island."+phase,chunk=chosen(locale,p,id);const options=modality==="listening"?referencePhaseChunks(p,locale).filter(c=>c.id!==id&&c.meaning.pt!==chunk.meaning.pt).slice(0,2):undefined;return {id:"guardian."+formIndex+"."+phase,phase:p,chunk,modality,prompt:b(pt,en),scene,options:options?[...options.slice(0,optionSlot),chunk,...options.slice(optionSlot)]:undefined};};
 const exchange=(phase:string,id:string,promptId:string,promptPhase:string,pt:string,en:string,scene:string,extraEn:readonly string[]=[],extraEs:readonly string[]=[]):CheckTask=>{
  const t=task(phase,id,"speaking",pt,en,scene),q=chosen(locale,"island."+promptPhase,promptId);
  return {...t,chunk:{...t.chunk,aliasesEn:[...t.chunk.aliasesEn,...extraEn],aliasesEs:[...t.chunk.aliasesEs,...extraEs]},interaction:{audio:{en:q.en,es:q.es},cue:b(pt,en)}};
 };
 const base:CheckTask[]=[
 exchange("greet",f?"greet-afternoon":"morning","hello","greet",f?"15h · Responda à saudação.":"9h · Responda à saudação.",f?"3 pm · Reply to the greeting.":"9 am · Reply to the greeting.","information",["Hello","Hi"],["Hola"]),
 task("courtesy",f?"island-ref-welcome":"thanks","listening","Ouça a expressão e escolha o significado.","Listen and choose the meaning.","street"),
 exchange("name",f?"island-ref-yes-ana":"my-name",f?"island-ref-are-ana":"your-name","name","Você é Ana.","You are Ana.","meetup"),
 exchange("repair",f?"meaning":"repeat",f?"island-ref-price":"where-station",f?"need":"location",f?"Imagine que não entendeu uma expressão.":"Imagine que não ouviu bem.",f?"Imagine you did not understand a phrase.":"Imagine you did not hear clearly.","station",["I don’t understand","Can you repeat that please","More slowly please"],["No entiendo","Puedes repetirlo por favor","Más despacio por favor"]),
 task("state",f?"island-ref-hungry":"island-ref-thirsty","listening","Ouça como a pessoa se sente.","Listen to how the person feels.","walk"),
 task("identify",f?"island-ref-key":"ticket","listening","Identifique o objeto mencionado.","Identify the object mentioned.","map"),
 task("have",f?"island-ref-no-ticket":"have-map","writing",f?"Explique que não tem passagem.":"Explique que tem um mapa.",f?"Explain that you have no ticket.":"Explain that you have a map.","station"),
 exchange("need",f?"want-map":"like-water","need-help-question","need",f?"Você quer um mapa.":"Você quer água.",f?"You want a map.":"You want water.",f?"map":"cafe",f?["I need a map","A map please"]:["I need water","Water please"],f?["Necesito un mapa","Un mapa por favor"]:["Necesito agua","Agua por favor"]),
 task("location",f?"island-ref-left":"island-ref-right","listening","Ouça a direção e escolha o significado.","Listen to the direction and choose the meaning.","map"),
 exchange("help",f?"island-ref-doctor":"lost","need-help-question","need",f?"Você precisa de um médico.":"Você está perdido.",f?"You need a doctor.":"You are lost.","help"),
 ...readingReference(formIndex+1,locale).map(x=>({...x,id:"guardian."+x.id}))
 ];
 const visual=(phase:string,key:string,options:readonly [string,string][],pt:string,en:string,scene:string):CheckTask=>{
  const t=task(phase,key,"listening",pt,en,scene),ordered=options.map(([id])=>chosen(locale,"island."+phase,id));
  // Keep the stimulus and answer key stable; distribute correct-option positions
  // across parallel forms instead of exposing a predictable first choice.
  const correct=ordered.find(c=>c.id===key);
  if(!correct)throw Error("missing visual answer "+key);
  const distractors=ordered.filter(c=>c.id!==key);
  const shift=phase==="identify"?1:phase==="location"?2:0;
  const slot=(formIndex+shift)%ordered.length;
  distractors.splice(slot,0,correct);
  return {...t,options:distractors,visualChoices:Object.fromEntries(options.map(([id,label])=>[id,label]))};
 };
 base[4]=formIndex===0?visual("state","island-ref-thirsty",[["island-ref-hungry","🍽️"],["island-ref-thirsty","💧"],["island-ref-cold","🥶"]],"Escolha a imagem correspondente.","Choose the matching image.","walk"):formIndex===1?visual("state","island-ref-hungry",[["island-ref-hungry","🍽️"],["island-ref-thirsty","💧"],["island-ref-hot","🥵"]],"Escolha a imagem correspondente.","Choose the matching image.","walk"):formIndex===2?visual("state","island-ref-cold",[["island-ref-hot","🥵"],["island-ref-cold","🥶"],["island-ref-hungry","🍽️"]],"Escolha a imagem correspondente.","Choose the matching image.","walk"):visual("state","island-ref-hot",[["island-ref-cold","🥶"],["island-ref-thirsty","💧"],["island-ref-hot","🥵"]],"Escolha a imagem correspondente.","Choose the matching image.","walk");
 const objects:readonly [string,string][]=[["ticket","🎫"],["island-ref-key","🔑"],["island-ref-phone","📱"],["island-ref-bag","👜"]];
 base[5]=visual("identify",objects[formIndex][0],[objects[formIndex],objects[(formIndex+1)%4],objects[(formIndex+2)%4]],"Escolha o objeto que ouviu.","Choose the object you heard.","map");
 const dirs:readonly [string,string][]=[["island-ref-left","←"],["island-ref-right","→"],["island-ref-straight","↑"]];
 const first=dirs[formIndex%3],second=dirs[(formIndex+1)%3],third=dirs[(formIndex+2)%3];
 const dir=visual("location",first[0],[[second[0],second[1]+" "+first[1]],[first[0],first[1]+" "+second[1]],[third[0],first[1]+" "+third[1]]],"Escolha a sequência ouvida.","Choose the sequence you heard.","street");
 base[8]={...dir,audioSequence:[chosen(locale,"island.location",first[0]),chosen(locale,"island.location",second[0])].map(c=>({en:c.en,es:c.es}))};
 if(formIndex===2){
  base[2]=exchange("name","island-ref-from","island-ref-where-from","name","🇧🇷","🇧🇷","meetup");
  base[6]=task("have","island-ref-seven","writing","Número do assento: 7. Escreva por extenso.","Seat number: 7. Write it in words.","station");
  base[7]=exchange("need","island-ref-two-coffees","morning","greet","Você e seu amigo querem café.","You and your friend want coffee.","cafe");
  base[9]=exchange("help","island-ref-ambulance","need-help-question","need","Emergência médica. Peça transporte de emergência.","Medical emergency. Ask for emergency transport.","street");
 }
 if(formIndex===3){
  base[6]=task("have","island-ref-ten","writing","Quantidade: 10. Escreva por extenso.","Quantity: 10. Write it in words.","station");
  base[7]=exchange("need","island-ref-card","island-ref-five-euros","need","Você só tem cartão.","You only have a card.","cafe");
  base[9]=exchange("help","island-ref-police","can-help","help","Você precisa de assistência policial.","You need police assistance.","street");
 }
 return base;
}
export type {CheckTask};
