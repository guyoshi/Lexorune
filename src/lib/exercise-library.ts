import {expandedModelRefs} from "./expanded-models.ts";
import type {TargetLocale,SupportLocale,Bilingual} from "./study/core.ts";
export const exerciseVariants=["en-GB","en-US","es-ES","es-MX"] as const;
export const exerciseModalities=["listening","speaking","reading","writing"] as const;
export type ExerciseModality=typeof exerciseModalities[number];
type Template={id:string;version:number;title:Bilingual;purpose:Bilingual;rubric:Bilingual;modalities:readonly ExerciseModality[];demo:"discovery"|"imitation"|"recall"|"dialogue"|"composition"|"micro"|"retell";lessonId:string;chunk?:string};
const b=(pt:string,en:string):Bilingual=>({pt,en});
// Canonical exercise catalogue. Approval applies to exact template versions, not lesson release or mastery.
export const exerciseTemplates=[
 {id:"native-discovery",version:1,title:b("Descoberta audiovisual","Audiovisual discovery"),purpose:b("Associar expressão a significado e contexto.","Connect phrase, meaning and context."),rubric:b("Modelo compreensível; mídia opcional; exposição não é domínio.","Comprehensible model; optional media; exposure is not mastery."),modalities:["listening","reading"],demo:"discovery",lessonId:"island.greet",chunk:"morning"},
 {id:"listen-imitate",version:1,title:b("Ouvir e imitar","Listen and imitate"),purpose:b("Praticar os sons de uma expressão conhecida.","Practise the sounds of a familiar phrase."),rubric:b("Pronúncia por referência, não compreensão ou intenção independente.","Reference pronunciation, not independent comprehension or intent."),modalities:["listening","speaking"],demo:"imitation",lessonId:"island.greet",chunk:"morning"},
 {id:"oral-recall",version:1,title:b("Recuperar oralmente","Recall aloud"),purpose:b("Recuperar um cumprimento sem modelo.","Recall a greeting without a model."),rubric:b("Reconhecimento da expressão não mede pronúncia; ausência de reconhecimento é inconclusiva.","Phrase recognition is not pronunciation; lack of recognition is inconclusive."),modalities:["speaking"],demo:"recall",lessonId:"island.greet",chunk:"morning"},
 {id:"situational-conversation",version:1,title:b("Conversa situacional","Situational conversation"),purpose:b("Ouvir e responder a um interlocutor em contexto.","Listen and reply to a speaker in context."),rubric:b("Distinguir resposta reconhecida, leitura alternativa e interação não avaliada.","Distinguish recognised replies, reading alternatives and unassessed interaction."),modalities:["listening","speaking"],demo:"dialogue",lessonId:"island.greet"},
 {id:"combine-chunks",version:1,title:b("Combinar blocos","Combine chunks"),purpose:b("Produzir duas falas funcionais de repertório ensinado.","Produce two functional utterances from taught material."),rubric:b("Aceitar formas autoradas válidas; não confirmação não prova erro semântico.","Accept authored valid forms; non-confirmation does not establish semantic error."),modalities:["writing"],demo:"composition",lessonId:"island.greet"},
 {id:"listen-act",version:2,title:b("Ouvir e executar instrução","Listen and follow instructions"),purpose:b("Executar uma rota curta a partir de instruções ouvidas.","Follow a short route from spoken instructions."),rubric:b("Ações na ordem correta; distinguir alternativa em leitura.","Actions in the correct order; distinguish reading alternatives."),modalities:["listening"],demo:"micro",lessonId:"island.location.2"},
 {id:"repair-conversation",version:1,title:b("Reparar incompreensão","Repair misunderstanding"),purpose:b("Pedir esclarecimento ou repetição durante uma conversa.","Ask for clarification or repetition in a conversation."),rubric:b("Resposta adequada sem modelo; não confundir reconhecimento com pronúncia.","Appropriate reply without a model; do not confuse recognition with pronunciation."),modalities:["listening","speaking"],demo:"dialogue",lessonId:"island.repair.1"}
,
 {id:"listen-identify",version:1,title:b("Escutar e identificar","Listen and identify"),purpose:b("Identificar uma expressão ouvida sem revelar o texto.","Identify a heard phrase without revealing its text."),rubric:b("Escolha o sentido após áudio; fallback é leitura.","Choose meaning after audio; fallback is reading."),modalities:["listening"],demo:"micro",lessonId:"island.greet"},
 {id:"functional-contrast",version:1,title:b("Contraste de significados","Functional contrast"),purpose:b("Distinguir funções parecidas em situações reais.","Distinguish similar functions in real situations."),rubric:b("Escolher a expressão adequada ao contexto, não pela semelhança gráfica.","Choose the phrase that fits the context, not its visual similarity."),modalities:["reading"],demo:"micro",lessonId:"island.greet"},
 {id:"chunk-transformation",version:1,title:b("Transformar blocos","Transform chunks"),purpose:b("Modificar um bloco conhecido para comunicar outra necessidade.","Modify a familiar chunk to express another need."),rubric:b("A forma deve preservar a estrutura e expressar o novo sentido; variantes autoradas aceitas.","The form must preserve the structure and express the new meaning; accept authored variants."),modalities:["writing"],demo:"micro",lessonId:"island.need.1"},
 {id:"read-act",version:1,title:b("Ler e resolver","Read and act"),purpose:b("Usar uma instrução escrita para executar uma ação.","Use a written instruction to carry out an action."),rubric:b("Executar a instrução sem tradução; ajuda não é evidência independente.","Follow the instruction without translation; help is not independent evidence."),modalities:["reading"],demo:"micro",lessonId:"island.location.2"},
 {id:"information-gap",version:1,title:b("Lacuna de informação","Information gap"),purpose:b("Perguntar e descobrir informação que ainda não conhece.","Ask for and discover information you do not yet know."),rubric:b("Pergunta adequada, compreensão da resposta e identificação do preço; fallback não prova escuta.","Appropriate question, understanding the reply and identifying the price; fallback does not establish listening."),modalities:["listening","speaking"],demo:"dialogue",lessonId:"island.need.3"},
 {id:"cumulative-recall",version:1,title:b("Recuperação cumulativa","Cumulative recall"),purpose:b("Recuperar uma expressão de uma aula anterior em nova situação.","Retrieve a phrase from an earlier lesson in a new situation."),rubric:b("Usar apenas repertório anterior; nenhuma prova de retenção temporal pela prévia.","Use only earlier material; preview does not demonstrate delayed retention."),modalities:["writing"],demo:"micro",lessonId:"island.need.1"},
 {id:"retell-experience",version:1,title:b("Recontar uma experiência","Retell an experience"),purpose:b("Recontar uma situação curta usando blocos já ensinados.","Retell a short situation using taught chunks."),rubric:b("Avaliação humana de sentido e coerência; texto livre não recebe nota automática.","Human review of meaning and coherence; free text is not automatically graded."),modalities:["writing"],demo:"retell",lessonId:"island.help.1"},
 {id:"contextual-listen-identify",version:1,title:b("Identificação auditiva contextual","Contextual listening recognition"),purpose:b("Reconhecer uma expressão conhecida dentro de uma frase natural e recuperar vocabulário de aulas anteriores.","Recognise a familiar expression in a natural sentence and revisit earlier vocabulary."),rubric:b("Escolher a expressão realmente ouvida; transcrição só após resposta ou alternativa explícita de leitura. Não mede ortografia nem domínio de toda a frase.","Choose the phrase actually heard; transcript only after answering or explicit reading fallback. Does not assess spelling or mastery of the whole sentence."),modalities:["listening"],demo:"micro",lessonId:"island.location.1"}
] as const satisfies readonly Template[];
export type ExerciseTemplate=typeof exerciseTemplates[number];
// Central source of truth for the 15 approved modes. Name the shared
// presentation owner, not the Studio transport or demo data. The type requires
// every catalogue ID to have a binding before a new mode can compile.
export const exerciseComponentBindings={
 "native-discovery":"StandardLessonTemplate",
 "listen-imitate":"PronunciationPractice",
 "oral-recall":"SpeechRecallCheck",
 "situational-conversation":"ReferenceDialogue",
 "combine-chunks":"ReferenceCreation",
 "listen-act":"ExerciseMicroTask",
 "repair-conversation":"ReferenceDialogue",
 "listen-identify":"StandardLessonTemplate",
 "functional-contrast":"StandardLessonTemplate",
 "chunk-transformation":"StandardLessonTemplate",
 "read-act":"ExerciseMicroTask",
 "information-gap":"ReferenceDialogue",
 "cumulative-recall":"StandardLessonTemplate",
 "retell-experience":"RetellExercise",
 "contextual-listen-identify":"StandardLessonTemplate"
} as const satisfies Record<ExerciseTemplate["id"],string>;
export function exerciseUsesStandardFrame(id:ExerciseTemplate["id"]){
 const owner=exerciseComponentBindings[id];
 return owner==="StandardLessonTemplate"||owner==="PronunciationPractice"||owner==="SpeechRecallCheck";
}
export const exerciseReviewStates=["pending","approved","revise","rejected"] as const;
export type ExerciseReviewState=typeof exerciseReviewStates[number];
export type ExerciseReviews=Record<string,ExerciseReviewState>;
export const exerciseReviewStorageKey="lexorune:studio:exercise-review-drafts:v1";
export function exerciseReviewKey(t:ExerciseTemplate,variant:TargetLocale,ui:SupportLocale){return t.id+":v"+t.version+":"+variant+":"+ui;}
export function parseExerciseReviews(raw:string|null):ExerciseReviews{
 try{const parsed=JSON.parse(raw??"{}");if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return {};
 const valid=new Set(exerciseTemplates.flatMap(t=>exerciseVariants.flatMap(v=>(["pt-BR","en-GB"] as const).map(ui=>exerciseReviewKey(t,v,ui)))));
 return Object.fromEntries(Object.entries(parsed).filter(([k,v])=>valid.has(k)&&exerciseReviewStates.includes(v as ExerciseReviewState))) as ExerciseReviews;
 }catch{return {};}
}
export function filterExerciseTemplates(modality:ExerciseModality|"all"){return exerciseTemplates.filter(t=>modality==="all"||(t.modalities as readonly ExerciseModality[]).includes(modality));}

export type CentralExerciseReview={template_id:string;template_version:number;status:ExerciseReviewState;reviewed_variant:TargetLocale;reviewed_interface:SupportLocale;updated_at:string};
export const centralExerciseKey=(id:string,version:number)=>id+":v"+version;
export function parseCentralExerciseReviews(raw:unknown):Record<string,CentralExerciseReview>{
 if(!Array.isArray(raw))throw Error("Invalid reviews");
 const result:Record<string,CentralExerciseReview>={};
 for(const r of raw){
  if(!r||![...exerciseTemplates,...expandedModelRefs].some(t=>t.id===r.template_id&&t.version===r.template_version)||!exerciseReviewStates.includes(r.status)||!exerciseVariants.includes(r.reviewed_variant)||!["pt-BR","en-GB"].includes(r.reviewed_interface)||typeof r.updated_at!=="string")continue;
  result[centralExerciseKey(r.template_id,r.template_version)]=r;
 }
 return result;
}

// Explicit creator decisions, 13 December 2026: the original 14 models and
// contextual listening recognition v1 are approved for pedagogically appropriate reuse. Do not infer
// individual locale/device testing or approve any future version automatically.
export const creatorExerciseApproval={date:"2026-12-13",source:"creator-conversation",scope:"template-reuse",keys:[
 "native-discovery:v1","listen-imitate:v1","oral-recall:v1","situational-conversation:v1","combine-chunks:v1","listen-act:v2","repair-conversation:v1","listen-identify:v1","functional-contrast:v1","chunk-transformation:v1","read-act:v1","information-gap:v1","cumulative-recall:v1","retell-experience:v1","contextual-listen-identify:v1"
]} as const;
export type EffectiveExerciseReview={status:ExerciseReviewState;source:"creator-conversation"|"studio"};
export function effectiveExerciseReviews(central:Readonly<Record<string,{status:ExerciseReviewState}>>={}):Record<string,EffectiveExerciseReview>{
 const result:Record<string,EffectiveExerciseReview>={};
 for(const t of [...exerciseTemplates,...expandedModelRefs]){const key=centralExerciseKey(t.id,t.version);
  if((creatorExerciseApproval.keys as readonly string[]).includes(key))result[key]={status:"approved",source:"creator-conversation"};
  // An explicit central decision can request revision/revoke approval. A missing row is not a decision.
  if(central[key]&&!(t.id==="shadowing"&&central[key].status==="approved"))result[key]={status:central[key].status,source:"studio"};
 }
 return result;
}
// Visual binding for existing activity bank. Written recall is NOT automatically
// cumulative recall: that requires a previously taught lesson, not just this unit.
export function activityExerciseId(kind:string,mode:string){
 return kind==="discover"?"native-discovery":kind==="repeat"?mode==="practice"?"listen-imitate":"oral-recall":kind==="listen"?"listen-identify":kind==="choose"?"functional-contrast":null;
}

 // Authoring families group mechanics; original template IDs and version-specific evidence remain immutable.
 export const exerciseFamilies=[
 {id:"discovery",title:b("Descoberta audiovisual","Audiovisual discovery"),modes:["native-discovery"]},
 {id:"imitation",title:b("Ouvir e imitar","Listen and imitate"),modes:["listen-imitate"]},
 {id:"oral-recall",title:b("Recuperação oral","Oral recall"),modes:["oral-recall"]},
 {id:"dialogue",title:b("Conversa contextual","Contextual conversation"),modes:["situational-conversation","repair-conversation","information-gap"]},
 {id:"composition",title:b("Construção e transformação de frases","Sentence construction and transformation"),modes:["combine-chunks","chunk-transformation"]},
 {id:"directions",title:b("Seguir instruções","Follow instructions"),modes:["listen-act","read-act"]},
 {id:"listening",title:b("Identificação auditiva","Listening recognition"),modes:["listen-identify","contextual-listen-identify"]},
 {id:"contrast",title:b("Contraste de significados","Functional contrast"),modes:["functional-contrast"]},
 {id:"cumulative",title:b("Recuperação cumulativa","Cumulative recall"),modes:["cumulative-recall"]},
 {id:"retell",title:b("Recontar experiência","Retell an experience"),modes:["retell-experience"]}
 ] as const;
 export function exerciseFamilyId(templateId:string){return exerciseFamilies.find(f=>(f.modes as readonly string[]).includes(templateId))?.id;}
