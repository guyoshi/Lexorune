import type {TargetLocale,SupportLocale,Bilingual} from "./study/core.ts";
export const exerciseVariants=["en-GB","en-US","es-ES","es-MX"] as const;
export const exerciseModalities=["listening","speaking","reading","writing"] as const;
export type ExerciseModality=typeof exerciseModalities[number];
type Template={id:string;version:number;title:Bilingual;purpose:Bilingual;rubric:Bilingual;modalities:readonly ExerciseModality[];demo:"discovery"|"imitation"|"recall"|"dialogue"|"composition";lessonId:string;chunk?:string};
const b=(pt:string,en:string):Bilingual=>({pt,en});
// Candidate templates only: neither a successful preview nor a local review authorises curriculum use.
export const exerciseTemplates=[
 {id:"native-discovery",version:1,title:b("Descoberta audiovisual","Audiovisual discovery"),purpose:b("Associar expressão a significado e contexto.","Connect phrase, meaning and context."),rubric:b("Modelo compreensível; mídia opcional; exposição não é domínio.","Comprehensible model; optional media; exposure is not mastery."),modalities:["listening","reading"],demo:"discovery",lessonId:"island.greet",chunk:"morning"},
 {id:"listen-imitate",version:1,title:b("Ouvir e imitar","Listen and imitate"),purpose:b("Praticar os sons de uma expressão conhecida.","Practise the sounds of a familiar phrase."),rubric:b("Pronúncia por referência, não compreensão ou intenção independente.","Reference pronunciation, not independent comprehension or intent."),modalities:["listening","speaking"],demo:"imitation",lessonId:"island.greet",chunk:"morning"},
 {id:"oral-recall",version:1,title:b("Recuperar oralmente","Recall aloud"),purpose:b("Recuperar um cumprimento sem modelo.","Recall a greeting without a model."),rubric:b("Reconhecimento da expressão não mede pronúncia; ausência de reconhecimento é inconclusiva.","Phrase recognition is not pronunciation; lack of recognition is inconclusive."),modalities:["speaking"],demo:"recall",lessonId:"island.greet",chunk:"morning"},
 {id:"situational-conversation",version:1,title:b("Conversa situacional","Situational conversation"),purpose:b("Ouvir e responder a um interlocutor em contexto.","Listen and reply to a speaker in context."),rubric:b("Distinguir resposta reconhecida, leitura alternativa e interação não avaliada.","Distinguish recognised replies, reading alternatives and unassessed interaction."),modalities:["listening","speaking"],demo:"dialogue",lessonId:"island.greet"},
 {id:"combine-chunks",version:1,title:b("Combinar blocos","Combine chunks"),purpose:b("Produzir duas falas funcionais de repertório ensinado.","Produce two functional utterances from taught material."),rubric:b("Aceitar formas autoradas válidas; não confirmação não prova erro semântico.","Accept authored valid forms; non-confirmation does not establish semantic error."),modalities:["writing"],demo:"composition",lessonId:"island.greet"},
 {id:"listen-act",version:1,title:b("Ouvir e executar instrução","Listen and follow instructions"),purpose:b("Identificar a ordem de ações em instruções ouvidas.","Identify the sequence of actions in spoken instructions."),rubric:b("Diferenciar escuta de leitura; esta versão seleciona a sequência, não executa movimento real.","Separate listening from reading; this version selects a sequence rather than executing movement."),modalities:["listening"],demo:"dialogue",lessonId:"island.location.2"},
 {id:"repair-conversation",version:1,title:b("Reparar incompreensão","Repair misunderstanding"),purpose:b("Pedir esclarecimento ou repetição durante uma conversa.","Ask for clarification or repetition in a conversation."),rubric:b("Resposta adequada sem modelo; não confundir reconhecimento com pronúncia.","Appropriate reply without a model; do not confuse recognition with pronunciation."),modalities:["listening","speaking"],demo:"dialogue",lessonId:"island.repair.1"}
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
