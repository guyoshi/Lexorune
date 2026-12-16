import {islandReferenceLessons,referenceChunks} from "./worlds/island/reference-lessons";
import {revisedIslandHistory} from "./study/revised-island-transport";
import {greetingReleaseEnabled,greetingContentRevision,greetingActivities,greetingSegments} from "./worlds/island/greet-next";
import type {TargetLocale} from "./study/core";
import {catalogueAdmission,coreKnowledgeIds} from "./world-knowledge";
import {lexicalCatalogue} from "./island-lexical";
import {extraCatalogue,extraLocales,completedExtraStages,studiedExtraStages} from "./expression-extras";
import type {CoreChunk} from "./early-island";
import {supabase} from "./supabase";
import type {Adventure} from "./onboarding";
import {earlyPhases,studyActivities} from "./early-island";
import type {StudyMode} from "./early-island";
import {legacySeed,discovered} from "./review";
import type {LessonEvent,ReviewRow,LegacySeed,GrammarError} from "./review";
import {validSnapshot} from "./practice";
import {villageStudyPhases} from "./village-study";
import {forestStudyPhases} from "./forest-study";
export const reviewVersion="0.1.0";
export const reviewCatalogue=new Map<string,CoreChunk>(earlyPhases.flatMap(p=>p.chunks.map(c=>[c.id,c] as const)));
for(const locale of extraLocales)for(const {id,entry} of extraCatalogue(locale))reviewCatalogue.set(id,{id,en:entry.phrase,es:entry.phrase,meaning:{pt:entry.meaning[0],en:entry.meaning[1]},context:{pt:entry.context[0],en:entry.context[1]},aliasesEn:[entry.phrase],aliasesEs:[entry.phrase]});
for(const locale of extraLocales)for(const e of lexicalCatalogue(locale))reviewCatalogue.set(e.id,{id:e.id,en:e.phrase,es:e.phrase,note:e.meaning[1],meaning:{pt:e.meaning[0],en:e.meaning[1]},context:{pt:e.cloze?e.cloze+" · "+e.meaning[0]:e.meaning[0],en:e.cloze?e.cloze+" · "+e.meaning[1]:e.meaning[1]},aliasesEn:e.aliases,aliasesEs:e.aliases});
const activities=new Map(earlyPhases.flatMap(p=>(["practice","transfer","retention"] as const).flatMap(mode=>studyActivities(p,mode).map(a=>[p.id+":"+mode+":"+a.id,a] as const))));
export function reviewCatalogueFor(variant:TargetLocale){
 const map=new Map(reviewCatalogue);
 for(const chunk of [...greetingSegments(variant).flat().map(x=>x.chunk),...islandReferenceLessons.flatMap(l=>referenceChunks(l.id,variant))]){
  const old=map.get(chunk.id);map.set(chunk.id,old?{...chunk,aliasesEn:[...new Set([...old.aliasesEn,...chunk.aliasesEn])],aliasesEs:[...new Set([...old.aliasesEs,...chunk.aliasesEs])]}:chunk);
 }
 // ADR-0022: every taught Village and Forest chunk can hold a review schedule (ids are prefixed v-, f-, f3-, f-r-).
 for(const chunk of [...villageStudyPhases(variant).flatMap(p=>p.chunks),...forestStudyPhases(variant).flatMap(p=>p.chunks)])if(!map.has(chunk.id))map.set(chunk.id,chunk);
 return map;
}
type History={id:string;phase_id:string;mode:StudyMode;step_id:string;result:"correct"|"incorrect"|"ungraded";feedback_note:string|null;grammar_error:GrammarError|null;created_at:string;content_revision?:string};
type Page<T>={data:T[]|null;error:unknown};
async function pages<T>(get:(from:number,to:number)=>PromiseLike<Page<T>>):Promise<T[]>{const all:T[]=[];for(let from=0;;from+=500){const r=await get(from,from+499);if(r.error||!r.data)throw Error("review history");all.push(...r.data);if(r.data.length<500)return all;}}
export type ReviewHistory={known:string[];blockKnown:string[];events:LessonEvent[];seeds:LegacySeed[];lastActivity:number|null;reviewAttempts:LessonEvent[];extraCompleted:string[];extraStudied:string[];pendingLearning?:string[];revisedHistoryUnavailable?:boolean;practiceCompletions?:Array<{lessonId:string;runId:string;completedAt:string}>};
export async function loadLessonHistory(adventure:Pick<Adventure,"id"|"target_locale">):Promise<ReviewHistory>{
 const client=supabase;if(!client)throw Error("offline");const variant=adventure.target_locale;
 const [history,attempts,legacy,checkpoint,blocks,revised,contextual]=await Promise.all([
 pages<History>((from,to)=>client.rpc("lexorune_lesson_review_history_v2",{p_adventure_id:adventure.id,p_target_locale:variant,p_route_version:reviewVersion}).order("created_at").order("id").range(from,to)),
 pages<LessonEvent>((from,to)=>client.from("lesson_review_attempts").select("id,item_id,modality,result,created_at,elapsed_ms,timing_policy,error_kind").eq("adventure_id",adventure.id).eq("target_locale",variant).eq("route_version",reviewVersion).order("created_at").order("id").range(from,to)),
 client.from("review_cards").select("item_id,modality,revision,card,last_result,consecutive_delayed,due_at,reviewed_at").eq("adventure_id",adventure.id),
 client.from("practice_checkpoints").select("snapshot").eq("adventure_id",adventure.id).eq("phase_id","island.greet").maybeSingle(),
 pages<{id:string;exercise_id:string;mode:string;result:"correct"|"incorrect"|"ungraded";grammar_error:GrammarError|null;feedback_note:"spelling"|null;created_at:string}>((from,to)=>client.from("island_block_attempts").select("id,exercise_id,mode,result,grammar_error,feedback_note,created_at").eq("adventure_id",adventure.id).eq("target_locale",variant).eq("route_version",reviewVersion).order("created_at").order("id").range(from,to))
,
 greetingReleaseEnabled?pages<History>((from,to)=>client.rpc("lexorune_greeting_history_v1",{p_adventure_id:adventure.id,p_target_locale:variant,p_contract:"greeting-revision-v1"}).order("created_at").order("id").range(from,to)):Promise.resolve([] as History[]),
 revisedIslandHistory({adventure:adventure.id,locale:variant as TargetLocale}).catch(()=>null)
 ]);
 if(legacy.error||checkpoint.error)throw Error("legacy history");
 const known=new Set<string>(),blockKnown=new Set<string>(),events:LessonEvent[]=[],seeds:LegacySeed[]=[];
 const catalogue=reviewCatalogueFor(variant as TargetLocale),revisionActivities=new Map(greetingReleaseEnabled?(["practice","transfer","retention"] as const).flatMap(mode=>greetingActivities(variant as TargetLocale,mode).map(a=>[mode+":"+a.id,a] as const)):[]);
 const allHistory=[...history,...revised];
 for(const h of allHistory){const candidate=h.content_revision===greetingContentRevision;const a=candidate?revisionActivities.get(h.mode+":"+h.step_id):activities.get(h.phase_id+":"+h.mode+":"+h.step_id);if(!a||!catalogue.has(a.chunk.id)||a.passage)continue;
 if(a.kind==="discover"||a.kind==="repeat"||h.result==="correct")known.add(a.chunk.id);
 // Same scope as the authoritative block trigger: current-variant ordinary practice receipts only.
 if(!candidate&&h.mode==="practice"&&h.phase_id!=="island.book"&&h.phase_id!=="island.boss"&&(a.kind==="discover"||h.result==="correct"))blockKnown.add(a.chunk.id);
 if(h.result!=="ungraded"&&(a.kind==="recall"||a.kind==="choose"))events.push({id:h.id,item_id:a.chunk.id,modality:a.kind==="recall"?"writing":"recognition",result:h.feedback_note==="spelling"?"incorrect":h.result,error_kind:h.feedback_note==="spelling"?"spelling":h.result==="incorrect"?"unclassified":undefined,grammar_error:h.grammar_error,created_at:h.created_at});
 }
 if(contextual){for(const id of contextual.known)if(catalogue.has(id))known.add(id);for(const event of contextual.events)if(catalogue.has(event.item_id))events.push(event);}
 // Old greetings share written/recognition forms across variants of the same language.
 // Legacy audio never proves the selected accent; keep original records intact.
 if(validSnapshot(checkpoint.data?.snapshot))for(const id of discovered(checkpoint.data.snapshot.cursor))known.add(id==="goodbye"?"bye":id);
 for(const row of (legacy.data??[]) as ReviewRow[]){const id=row.item_id==="goodbye"?"bye":row.item_id;if(catalogue.has(id))known.add(id);const seed=legacySeed(row);if(seed)seeds.push(seed);}
 // A saved, correct recognition receipt is the first actual observation of an optional expression.
 const eligible=new Set([...coreKnowledgeIds(),...extraCatalogue(variant).map(x=>x.id),...lexicalCatalogue(variant).map(x=>x.id),...known]);catalogueAdmission(known,attempts,eligible);
 const pendingLearning=[...new Set([...events,...attempts].filter(e=>e.result==="incorrect"&&eligible.has(e.item_id)&&!known.has(e.item_id)).map(e=>e.item_id))];
 const reviewAttempts=attempts.filter(x=>known.has(x.item_id));const dates=[...allHistory,...reviewAttempts,...blocks].map(x=>Date.parse(x.created_at)).filter(Number.isFinite);
 if(contextual?.lastActivity!==null&&contextual?.lastActivity!==undefined)dates.push(contextual.lastActivity);
 const blockEvidence:LessonEvent[]=blocks.filter(x=>x.mode==="production"&&x.result!=="ungraded").map(x=>({id:x.id,item_id:"block:"+x.exercise_id,modality:"writing",result:x.result as "correct"|"incorrect",grammar_error:x.grammar_error,error_kind:x.feedback_note==="spelling"?"spelling":x.result==="incorrect"?"unclassified":undefined,created_at:x.created_at}));
 return {known:[...known],blockKnown:[...blockKnown],events:[...events,...reviewAttempts,...blockEvidence],seeds,lastActivity:dates.length?Math.max(...dates):null,reviewAttempts,pendingLearning,revisedHistoryUnavailable:contextual===null,practiceCompletions:contextual?.practiceCompletions,extraCompleted:completedExtraStages([...known],variant),extraStudied:studiedExtraStages([...known],variant)};
}
