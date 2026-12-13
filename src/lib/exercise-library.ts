import type {TargetLocale,SupportLocale,Bilingual} from "./study/core.ts";
export const exerciseVariants=["en-GB","en-US","es-ES","es-MX"] as const;
export const exerciseModalities=["listening","speaking","reading","writing"] as const;
export type ExerciseModality=typeof exerciseModalities[number];
type Template={id:string;version:number;title:Bilingual;purpose:Bilingual;rubric:Bilingual;modalities:readonly ExerciseModality[];demo:"discovery"|"imitation"|"recall"|"dialogue"|"composition"|"micro"|"retell";lessonId:string;chunk?:string};
const b=(pt:string,en:string):Bilingual=>({pt,en});
// Candidate templates only: neither a successful preview nor a local review authorises curriculum use.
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
 {id:"retell-experience",version:1,title:b("Recontar uma experiência","Retell an experience"),purpose:b("Recontar uma situação curta usando blocos já ensinados.","Retell a short situation using taught chunks."),rubric:b("Avaliação humana de sentido e coerência; texto livre não recebe nota automática.","Human review of meaning and coherence; free text is not automatically graded."),modalities:["writing"],demo:"retell",lessonId:"island.help.1"}
] as const satisfies readonly Template[];
export type ExerciseTemplate=typeof exerciseTemplates[number];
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
  if(!r||!exerciseTemplates.some(t=>t.id===r.template_id&&t.version===r.template_version)||!exerciseReviewStates.includes(r.status)||!exerciseVariants.includes(r.reviewed_variant)||!["pt-BR","en-GB"].includes(r.reviewed_interface)||typeof r.updated_at!=="string")continue;
  result[centralExerciseKey(r.template_id,r.template_version)]=r;
 }
 return result;
}
