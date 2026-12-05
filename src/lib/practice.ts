export const PHASE_ID="island.greet";
export const CONTENT_VERSION=1;
export type Support="pt"|"en"|"es";
type Target="en"|"es";
export type Modality="exposure"|"speaking-self-report"|"listening"|"reading"|"writing";
export type Step={id:string;kind:"discover"|"repeat"|"listen"|"choose"|"recall";chunk:number;options?:number[];situation?:"morning"|"leave"|"meet"};
export type Outcome={id:string;modality:Modality;result:"observed"|"self-reported"|"correct"|"incorrect"|"skipped";assisted:boolean};
export type Snapshot={cursor:number;outcomes:Outcome[]};
export const chunks=[
 {en:"Hello!",es:"¡Hola!",pt:"Olá!",aliases:{en:["hello","hi"],es:["hola"]}},
 {en:"Good morning!",es:"¡Buenos días!",pt:"Bom dia!",aliases:{en:["good morning"],es:["buenos días"]}},
 {en:"Goodbye!",es:"¡Adiós!",pt:"Até logo!",aliases:{en:["goodbye","good bye","bye","bye bye"],es:["adiós","hasta luego","chao","chau"]}}
] as const;
export const steps:readonly Step[]=[
 {id:"discover-hello",kind:"discover",chunk:0},
 {id:"repeat-hello",kind:"repeat",chunk:0},
 {id:"discover-morning",kind:"discover",chunk:1},
 {id:"repeat-morning",kind:"repeat",chunk:1},
 {id:"discover-bye",kind:"discover",chunk:2},
 {id:"repeat-bye",kind:"repeat",chunk:2},
 {id:"listen-morning",kind:"listen",chunk:1,options:[2,0,1]},
 {id:"choose-meet",kind:"choose",chunk:0,options:[1,0,2],situation:"meet"},
 {id:"recall-bye",kind:"recall",chunk:2,situation:"leave"},
 {id:"recall-morning",kind:"recall",chunk:1,situation:"morning"},
 {id:"recall-hello",kind:"recall",chunk:0,situation:"meet"}
];
export const emptySnapshot=():Snapshot=>({cursor:0,outcomes:[]});
export function supportLanguage(locale:string):Support {return locale.startsWith("en")?"en":locale.startsWith("es")?"es":"pt";}
export function targetLanguage(locale:string):Target {return locale.startsWith("es")?"es":"en";}
export function phrase(index:number,locale:string){return chunks[index][targetLanguage(locale)];}
export function meaning(index:number,locale:string,targetLocale?:string){if(locale.startsWith("en")&&targetLocale?.startsWith("en"))return ["A general greeting","A morning greeting","A farewell"][index];return chunks[index][supportLanguage(locale)];}
export function normalise(text:string){return text.normalize("NFC").toLocaleLowerCase().trim().replace(/[.!?¡¿,;:]+/g,"").replace(/\s+/g," ").trim();}
export function gradeRecall(index:number,locale:string,answer:string){
 const key=targetLanguage(locale),a=normalise(answer);
 const variants:readonly string[]=chunks[index].aliases[key];
 // Accents are meaningful orthography. Missing accent gets feedback, not a false exact pass.
 if(variants.some(v=>normalise(v)===a))return "correct" as const;
 return "incorrect" as const;
}
export function validSnapshot(value:unknown,phaseSteps:readonly Step[]=steps):value is Snapshot{
 if(!value||typeof value!=="object")return false;
 const s=value as Snapshot;
 if(!Number.isInteger(s.cursor)||s.cursor<0||s.cursor>phaseSteps.length||!Array.isArray(s.outcomes)||s.outcomes.length!==s.cursor)return false;
 return s.outcomes.every((o,i)=>{
  if(!o||o.id!==phaseSteps[i].id||typeof o.assisted!=="boolean")return false;
  const k=phaseSteps[i].kind;
  if(k==="discover")return o.modality==="exposure"&&o.result==="observed";
  if(k==="repeat")return o.modality==="speaking-self-report"&&["self-reported","skipped"].includes(o.result);
  if(k==="listen")return ["listening","reading"].includes(o.modality)&&["correct","incorrect"].includes(o.result);
  return o.modality===(k==="recall"?"writing":"reading")&&["correct","incorrect"].includes(o.result);
 });
}
export function advance(snapshot:Snapshot,outcome:Outcome,phaseSteps:readonly Step[]=steps):Snapshot{
 const next={cursor:snapshot.cursor+1,outcomes:[...snapshot.outcomes,outcome]};
 if(!validSnapshot(next,phaseSteps))throw Error("Invalid practice outcome");
 return next;
}
export const lessonText={
 pt:{title:"Primeiras palavras",discover:"Conheça a expressão",repeat:"Repita em voz alta",listen:"Escute e escolha o significado",read:"Leia e escolha o significado",choose:"Qual expressão você usaria?",recall:"Escreva no idioma que está aprendendo",meet:"Você encontra alguém e quer dizer olá, sem indicar o horário.",morning:"Você entra numa loja pela manhã.",leave:"Você está se despedindo.",noteHello:"Um cumprimento que funciona em diferentes horários.",noteMorning:"Use pela manhã.",noteBye:"Use ao se despedir.",correct:"Muito bem!",incorrect:"Veja a expressão:",listenUnavailable:"Áudio indisponível neste dispositivo. Vamos praticar leitura.",repeatNote:"Ouça e tente dizer a expressão. A pronúncia não é avaliada automaticamente.",finished:"Primeira fase praticada!",finishNote:"Você praticou três expressões. A retenção ainda será avaliada.",reviewNote:"Uma tentativa correta não confirma domínio."},
 en:{title:"First words",discover:"Discover the phrase",repeat:"Say it aloud",listen:"Listen and choose the meaning",read:"Read and choose the meaning",choose:"Which phrase would you use?",recall:"Write in the language you are learning",meet:"You meet someone and want to say hello without referring to the time.",morning:"You enter a shop in the morning.",leave:"You are saying goodbye.",noteHello:"A greeting you can use at different times of day.",noteMorning:"Use in the morning.",noteBye:"Use when leaving.",correct:"Well done!",incorrect:"Here is the phrase:",listenUnavailable:"Audio is unavailable on this device. Let's practise reading.",repeatNote:"Listen and try saying the phrase. Pronunciation is not automatically assessed.",finished:"First phase practised!",finishNote:"You practised three phrases. Retention will be assessed later.",reviewNote:"One correct answer does not establish mastery."},
 es:{title:"Primeras palabras",discover:"Descubre la expresión",repeat:"Repite en voz alta",listen:"Escucha y elige el significado",read:"Lee y elige el significado",choose:"¿Qué expresión usarías?",recall:"Escribe en el idioma que estás aprendiendo",meet:"Te encuentras con alguien y quieres saludar sin indicar la hora.",morning:"Entras en una tienda por la mañana.",leave:"Te estás despidiendo.",noteHello:"Un saludo que puedes usar a distintas horas.",noteMorning:"Úsalo por la mañana.",noteBye:"Úsalo al despedirte.",correct:"¡Muy bien!",incorrect:"Mira la expresión:",listenUnavailable:"El audio no está disponible. Practicaremos la lectura.",repeatNote:"Escucha e intenta decir la expresión. No se evalúa automáticamente la pronunciación.",finished:"¡Primera fase practicada!",finishNote:"Has practicado tres expresiones. Evaluaremos la retención más adelante.",reviewNote:"Una respuesta correcta no demuestra dominio."}
} as const;
