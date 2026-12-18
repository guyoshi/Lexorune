import {LexoLoading} from "./LexoTransition";
import {StandardLessonTemplate} from "./StandardLessonTemplate";
import {activityExerciseId} from "./lib/exercise-library";
import {ExpandedExercise} from "./ExpandedExercise";
import {eligibleExpandedTasks,observedPracticeChunks,expandedModelRevision} from "./lib/expanded-exercises";
import {SilentToggle,SilentPause,useSilent} from "./SilentMode";
import {deferSpeech,isSilent} from "./lib/silent-mode";
import {OfficialGuardian} from "./OfficialGuardian";
import {IslandRevisedLessons,revisedIslandLessons} from "./IslandRevisedLessons";
import {lessonOralBetaTask} from "./lib/lesson-oral-beta";
import {GuardianFeedback} from "./GuardianFeedback";
import {islandGuardian,guardianSteps,islandGuardianReviewItems} from "./lib/worlds/island/guardian";
import {ProductFeedback} from "./ProductFeedback";
import {LessonContextPhoto} from "./LessonContextPhoto";
import {contextualPracticeScene} from "./lib/scenario-templates";
import {BackButton,PageHeader} from "./PageHeader";
import {useBackLayer} from "./lib/use-back-history";
import {GreetingRevisionGate} from "./GreetingRevisionGate";
import {PhaseChecklist,StageCelebration,PhaseChallengeCard,PhaseLessonCount} from "./StageFlow";
import {IslandReferenceDialogue} from "./IslandReferenceDialogue";
import {IslandReferenceCreation} from "./IslandReferenceCreation";
import {OverheardDialogue} from "./OverheardDialogue";
import {requiresOverheard} from "./lib/worlds/island/overheard-dialogues";
import {dialogueTurns} from "./lib/worlds/island/reference-dialogues";
import {compositionFor} from "./lib/worlds/island/reference-compositions";
import {nextGuidedStep,phaseStepKey,readPhaseSteps,savePhaseSteps,emptyPhaseSteps,lessonSteps} from "./lib/phase-steps";
import type {GuidedStep,PhaseSteps} from "./lib/phase-steps";
import {oralApplication} from "./lib/oral-application";
import {loadLessonHistory} from "./lib/lesson-history";
import {blockVocabularySafe} from "./lib/block-practice";
import type {BlockExercise} from "./lib/block-practice";
import {discoveryLanguageNote} from "./lib/discovery-language-notes";
import {languageBridge} from "./lib/language-bridges";
import {LexicalPractice} from "./LexicalPractice";
import {lexicalSetsForLocale} from "./lib/island-lexical";
import type {LexicalSet} from "./lib/island-lexical";
import {useLearnerName} from "./LearnerVoice";
import {addressLearner,nameOnExercise} from "./lib/learner-voice";
import {frequencyScaffold} from "./lib/frequency-scaffolds";
import {OralApplication} from "./OralApplication";
import {BlockPractice} from "./BlockPractice";
import {grammarHint,grammarLabel} from "./lib/grammar-memory";
import {nextChartFocus} from "./lib/archipelago";
import {useActiveStudy} from "./lib/use-daily-journey";
import {playFeedback,playSfxOnce,playSfxSequence} from "./lib/sfx";
import {useEffect,useMemo,useRef,useState} from "react";
import {villageStudyPhases,villageActivities,villageAssessmentPrompt} from "./lib/village-study";
import {forestStudyPhases,forestActivities,forestAssessmentPrompt} from "./lib/forest-study";
import type {Adventure,Profile} from "./lib/onboarding";
import {supabase} from "./lib/supabase";
import {useUi} from "./lib/i18n";
import {RuneCompanion} from "./RuneCompanion";
import {useConfirmExit} from "./ConfirmExit";
import {LessonReview} from "./LessonReview";
import {LearningMemory} from "./LearningMemory";
import type {LessonMinutes} from "./lib/review";
import {NativeLessonAid} from "./NativeLessonAid";
import {useCommandEvidence} from "./CommandPractice";
import {knownCommands,canHideCommandHelp} from "./lib/study-session";
import {RuneIcon} from "./RuneIcon";
import {VillageStageScene} from "./VillageStageScene";
import {orderedActivities,stableChoices,feedbackState} from "./lib/adaptive-study";
import {comprehensionCue} from "./lib/learning-cues";
import type {FeedbackReceipt} from "./lib/adaptive-study";
import "./adaptive-feedback.css";
import {createCourseAudioPlayer} from "./lib/course-audio";
import {useAutoPlayback} from "./lib/use-auto-playback";
import {Tip} from "./Tip";
import {phasePlace,worldNumber} from "./lib/phase-scenes";
import {activeSeconds} from "./lib/phase-time";
import {earlyPhases,studyActivities as islandStudyActivities,studyPrompt,support,target,languageNote,contextualPracticePrompt,studyCommand,readingText,readingQuestion,skillLabel} from "./lib/early-island";
import type {TargetLocale,StudyMode,EarlyActivity,EarlyPhase} from "./lib/early-island";
import {contextLabel,parseRoute} from "./lib/locale-route";
import type {TeachingSlot} from "./lib/locale-route";
type Run={id:string;phase_id:string;mode:StudyMode;cursor:number;total:number;correct:number;completed_at:string|null;passed:boolean|null;target_locale:string;route_version:string;activity_policy:"fixed-v1"|"adaptive-v1";activity_order:number[]|null};
type Approval={transfer_at:string;retained_at:string|null};
const fields="id,phase_id,mode,cursor,total,correct,completed_at,passed,target_locale,route_version,activity_policy,activity_order";
function PhaseStudyAdapter({guardianPreparation=false,revisedTeachingCompleted=false,oralBetaAllowed=false,owner=false,adventure,phaseId,preferredAi,knownLanguages=[],onExit,onAdvance,onFinish,onReviewPhase,onFirstLesson,minutes=adventure.daily_minutes}:{guardianPreparation?:boolean;revisedTeachingCompleted?:boolean;oralBetaAllowed?:boolean;owner?:boolean;adventure:Adventure;phaseId:string;preferredAi:Profile["preferred_ai"];knownLanguages?:readonly string[];onExit:()=>void;onAdvance?:()=>void;onFinish?:(approvedNow:boolean)=>void;onReviewPhase?:(id:string)=>void;onFirstLesson?:()=>void;minutes?:LessonMinutes}){
 const silent=useSilent(adventure);
 const learner=useLearnerName();
 const {locale,t}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,variant=adventure.target_locale as TargetLocale,exit=useConfirmExit(onExit);
 const forest=phaseId.startsWith("forest."),village=phaseId.startsWith("village.")||forest,world=forest?"forest":village?"village":"island";
 const coursePhases=useMemo(()=>[...earlyPhases,...villageStudyPhases(variant),...forestStudyPhases(variant)],[variant]);
 const phase=coursePhases.find(p=>p.id===phaseId);
 const referenceGuided=village&&!guardianPreparation&&dialogueTurns(phaseId).length>0&&!!compositionFor(phaseId);
 const studyActivities=(p:EarlyPhase,mode:StudyMode)=>p.id.startsWith("forest.")?forestActivities(p,mode):p.id.startsWith("village.")?villageActivities(p,mode):islandStudyActivities(p,mode);
 const [runs,setRuns]=useState<Run[]>([]),[run,setRun]=useState<Run|null>(null),[slot,setSlot]=useState<TeachingSlot|null>(null),[approval,setApproval]=useState<Approval|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(""),[retry,setRetry]=useState(0),[approvedChunks,setApprovedChunks]=useState<string[]>([]);
 const [recordedStep,setRecordedStep]=useState<string|null>(null);
 useEffect(()=>{if(silent)setRecordedStep(null);},[silent]);
 const [answer,setAnswer]=useState(""),[feedback,setFeedback]=useState<{activity:EarlyActivity;receipt:FeedbackReceipt;entered:string}|null>(null),[audio,setAudio]=useState<"idle"|"playing"|"played"|"fallback">("idle");
 const [helpOpen,setHelpOpen]=useState(false),[blockOpen,setBlockOpen]=useState(false),[oralOpen,setOralOpen]=useState(false),[lexicalOpen,setLexicalOpen]=useState<LexicalSet|null>(null);
 const [pendingReview,setPendingReview]=useState<StudyMode|null>(null),[,setReviewDone]=useState(false);
 useBackLayer(pendingReview?1:0,()=>{setPendingReview(null);return true;},25);
 useBackLayer(run&&!run.completed_at&&!pendingReview&&!lexicalOpen&&!blockOpen&&!oralOpen?1:0,()=>{if(!busy){if(exit.open)exit.dismiss();else exit.ask();}return false;},50);
 const evidence=useCommandEvidence(adventure),known=knownCommands(evidence.rows);
 const [showSupport,setShowSupport]=useState(false);
 const [reviewSkills,setReviewSkills]=useState<string[]>([]),[summary,setSummary]=useState<FeedbackReceipt[]>([]),[summaryRun,setSummaryRun]=useState<string|null>(null),[guardianReview,setGuardianReview]=useState<string[]|null>(null);
 useEffect(()=>{let alive=true;setReviewSkills([]);setSummary([]);setSummaryRun(null);if(!run?.completed_at||!phase||!supabase)return;const client=supabase;void (async()=>{const r=await client.from("island_study_receipts") .select("step_id,result,feedback_note,corrected_form,grammar_error").eq("run_id",run.id).order("ordinal");if(!alive||r.error)return;setSummary(r.data as FeedbackReceipt[]);setSummaryRun(run.id);const wrong=new Set((r.data??[]).filter(x=>x.result==="incorrect").map(x=>x.step_id));setReviewSkills([...new Set(studyActivities(phase,run.mode).filter(a=>wrong.has(a.id)).map(a=>a.skill??phase.id))]);})();return()=>{alive=false;};},[run?.id,run?.completed_at,run?.passed,phase]);
 const [spent,setSpent]=useState<number|null>(null);
 const firstApproval=!!(run?.completed_at&&run.mode==="transfer"&&run.passed&&!approval);
 const [nextDestination,setNextDestination]=useState<string|null>(null);
 useEffect(()=>{let alive=true;setNextDestination(null);if(!firstApproval||!supabase)return;void supabase.rpc("lexorune_locale_route",{p_adventure_id:adventure.id}).then(r=>{if(!alive||r.error)return;try{const next=nextChartFocus(parseRoute(r.data),phaseId);if(next&&next.id!==phaseId&&next.state==="available")setNextDestination(next.id);}catch{}});return()=>{alive=false;};},[firstApproval,adventure.id,variant,phaseId]);
 useEffect(()=>{let alive=true;setSpent(null);if(!run?.completed_at||!supabase)return;const client=supabase;void (async()=>{const r=await client.from("island_study_receipts").select("created_at").eq("run_id",run.id).order("ordinal");if(!alive||r.error||!r.data?.length)return;setSpent(activeSeconds(r.data.map(x=>String((x as {created_at:string}).created_at))));})();return()=>{alive=false;};},[run?.id,run?.completed_at]);
 const lock=useRef(false),speech=useRef(createCourseAudioPlayer()),receipt=useRef<{id:string;run:string;ordinal:number;answer:string}|null>(null);
 const err=l("Não conseguimos salvar ou carregar. Recarregue o progresso.","We could not save or load. Reload your progress.");
 useEffect(()=>{let alive=true;const client=supabase;setBusy(true);setRun(null);setFeedback(null);setAnswer("");setError("");void (async()=>{try{if(!client||!phase)throw Error();const a=await client.rpc("lexorune_locale_route",{p_adventure_id:adventure.id});if(a.error||!parseRoute(a.data).some(p=>p.id===phaseId&&["available","approved"].includes(p.state)))throw Error("locked");const p=await client.from("world_teaching_packs").select("slots").eq("adventure_id",adventure.id).eq("target_locale",variant).eq("world_id",world).eq("curriculum_version","0.1.0").single();if(p.error||!p.data?.slots?.[phaseId])throw Error();const rs=await client.from("island_study_runs").select(fields).eq("adventure_id",adventure.id).eq("target_locale",variant).eq("phase_id",phaseId).eq("route_version","0.1.0").order("created_at",{ascending:false});const ap=await client.from("locale_phase_approvals").select("transfer_at,retained_at").eq("adventure_id",adventure.id).eq("phase_id",phaseId).eq("target_locale",variant).eq("route_version","0.1.0").maybeSingle();if(rs.error||ap.error)throw Error();if(alive){const approved=new Set(parseRoute(a.data).filter(x=>x.state==="approved").map(x=>x.id));setApprovedChunks(coursePhases.filter(x=>approved.has(x.id)).flatMap(x=>x.chunks.map(c=>c.id)));setSlot(p.data.slots[phaseId]);setRuns(rs.data as Run[]);setApproval(ap.data as Approval|null);}}catch{if(alive){setSlot(null);setError(err);}}finally{if(alive)setBusy(false);}})();return()=>{alive=false;speech.current.stop();};},[adventure.id,variant,phaseId,retry]);
 const practiced=revisedTeachingCompleted||runs.some(r=>r.mode==="practice"&&r.completed_at),vocabulary=lexicalSetsForLocale(variant).filter(s=>s.phase===phaseId);
 const due=!!approval&&!approval.retained_at&&Date.now()-Date.parse(approval.transfer_at)>=86400000;
 const practiceId=runs.find(r=>r.mode==="practice"&&r.completed_at)?.id??"";
 // Village pilot: only completed server practice receipts can make new practice eligible.
 // This optional activity cannot grant a phase approval or replace a challenge.
 const [expandedVillage,setExpandedVillage]=useState(false),[expandedKnown,setExpandedKnown]=useState<{runId:string;ids:ReadonlySet<string>}|null>(null);
 useEffect(()=>{let alive=true;setExpandedVillage(false);setExpandedKnown(null);if(!village||forest||!practiceId||!phase||!supabase)return;
  const completed=runs.find(r=>r.id===practiceId&&r.mode==="practice"&&r.completed_at&&r.target_locale===variant&&r.route_version==="0.1.0");if(!completed)return;
  const client=supabase;void(async()=>{try{
   const bank=orderedActivities(villageActivities(phase,"practice"),completed.activity_order,completed.total);
   const r=await client.from("island_study_receipts").select("step_id,result,ordinal").eq("run_id",completed.id).order("ordinal");
   if(r.error||!r.data||r.data.length!==completed.total||r.data.some((x,i)=>x.ordinal!==i||x.step_id!==bank[i]?.id))return;
   if(alive)setExpandedKnown({runId:completed.id,ids:observedPracticeChunks(bank,r.data)});
  }catch{/* preserve the existing route if the historical bank is not compatible */}})();return()=>{alive=false;};
 },[village,practiceId,phase,variant]);
 const villageCandidate=expandedKnown?.runId===practiceId?eligibleExpandedTasks(phaseId,variant,expandedKnown.ids,{pilot:owner,silent})[0]:undefined;
 const expandedVisitKey=practiceId+":"+phaseId+":"+variant+":"+expandedModelRevision;
 const [expandedVisited,setExpandedVisited]=useState("");
 const offerExpandedVillage=!!villageCandidate&&expandedVisited!==expandedVisitKey&&!approval&&!guardianPreparation;

 const guideKey=phaseStepKey(adventure.id,variant,phaseId,practiceId);
 const [checkpoint,setCheckpoint]=useState<{key:string;steps:PhaseSteps}>(()=>({key:guideKey,steps:readPhaseSteps(guideKey)}));
 const done=checkpoint.key===guideKey?checkpoint.steps:readPhaseSteps(guideKey);
 const [guide,setGuide]=useState<{key:string;known:string[];oral:boolean;create:boolean;failed:boolean}|null>(null),[guideRetry,setGuideRetry]=useState(0);
 useEffect(()=>{setCheckpoint({key:guideKey,steps:readPhaseSteps(guideKey)});},[guideKey]);
 useEffect(()=>{let alive=true;setGuide(null);if(!phase||!slot||!supabase)return;
 if(approval||village&&!referenceGuided){setGuide({key:guideKey,known:[],oral:false,create:false,failed:false});return;}
 if(referenceGuided){if(!practiceId){setGuide({key:guideKey,known:[],oral:true,create:true,failed:false});return;}void loadLessonHistory(adventure).then(history=>{if(alive)setGuide({key:guideKey,known:history.known,oral:true,create:true,failed:false});}).catch(()=>{if(alive)setGuide({key:guideKey,known:[],oral:true,create:true,failed:true});});return()=>{alive=false;};}
 const client=supabase;void(async()=>{try{
 const b=await client.from("island_block_exercises").select("id,phase_id,frame_id,required_chunks,target_locale,prompt_pt,prompt_en,model").eq("target_locale",variant).eq("route_version","0.1.0").eq("phase_id",phaseId);
 if(b.error)throw Error();
 const history=practiceId?await loadLessonHistory(adventure):null;
 const prospective=[...approvedChunks,...phase.chunks.map(c=>c.id)];
 const oralKnown=history?history.known:prospective,blockKnown=new Set(history?history.blockKnown:prospective);
 if(alive)setGuide({key:guideKey,known:oralKnown,oral:!!oralApplication(phaseId,variant,new Set(oralKnown)),create:(b.data as BlockExercise[]).some(e=>blockVocabularySafe(e,blockKnown)),failed:false});
 }catch{if(alive)setGuide({key:guideKey,known:[],oral:false,create:false,failed:true});}})();return()=>{alive=false;};
 },[guideKey,slot,phase,variant,approval?.transfer_at,approvedChunks,guideRetry]);
 const readyGuide=guide?.key===guideKey&&!guide.failed?guide:null;
 const existingChallenge=!approval&&runs.some(r=>r.mode==="transfer"&&!r.completed_at);
 const guided=existingChallenge?"challenge":nextGuidedStep({practiced,approved:!!approval,due,oral:!revisedTeachingCompleted&&!!readyGuide?.oral,create:!revisedTeachingCompleted&&!!readyGuide?.create,done});
 const nextAction=guided==="retention"?"retention":guided;
 const planned:readonly GuidedStep[]=referenceGuided&&!approval?lessonSteps:["lesson",...(!revisedTeachingCompleted&&(!approval&&readyGuide?.oral||done.oral)?["oral" as const]:[]),...(!revisedTeachingCompleted&&(!approval&&readyGuide?.create||done.create)?["create" as const]:[])];
 const finished:GuidedStep[]=[...(practiced?["lesson" as const]:[]),...(done.oral?["oral" as const]:[]),...(done.create?["create" as const]:[]),...(approval?["challenge" as const]:[]),...(approval?.retained_at?["retention" as const]:[])];
 function finishGuided(step:"oral"|"create"){const updated={...done,[step]:true};savePhaseSteps(guideKey,updated);setCheckpoint({key:guideKey,steps:updated});setOralOpen(false);setBlockOpen(false);}
 const waitingForGuide=practiced&&!revisedTeachingCompleted&&!approval&&!existingChallenge&&!readyGuide;
 const lessonComplete=practiced&&!waitingForGuide&&(guided==="challenge"||guided==="map"||guided==="retention");
 const challengeLocked=!approval&&!existingChallenge&&(!lessonComplete||busy);
 const guideError=guide?.key===guideKey&&guide.failed;
 function guidedAction(){if(guided==="oral")setOralOpen(true);else if(guided==="create")setBlockOpen(true);else if(guided==="challenge")void start("transfer");else if(guided==="retention")void start("retention");else if(guided==="map")onExit();else void start("practice");}
 const guidedLabel=guided==="oral"?l("Na vida real","Real life"):guided==="create"?l("Crie frases","Make phrases"):guided==="challenge"?guardianPreparation?l("Concluir preparação escrita","Complete written preparation"):l("Fazer desafio e avançar","Take challenge and progress"):guided==="retention"?l("Revisão de 24h","24-hour review"):guided==="map"?l("Continuar no mapa","Continue on the map"):runs.some(r=>r.mode==="practice"&&!r.completed_at)?l("Continuar aula","Resume lesson"):l("Iniciar aula","Start lesson");
 const practiceFinished=!!(run?.completed_at&&run.mode==="practice"&&!feedback&&!approval);
 const firstLessonId=practiceFinished&&phaseId==="island.greet"&&runs.filter(r=>r.mode==="practice"&&r.completed_at).length===1?run?.id:null;
 useEffect(()=>{if(firstLessonId&&!busy)onFirstLesson?.();},[firstLessonId,busy,onFirstLesson]);
 useEffect(()=>{if(!run?.completed_at||feedback)return;const k="run:"+run.id;if(firstApproval){if(guardianPreparation)playSfxOnce("complete",k);else playSfxSequence([phaseId==="island.boss"?"bossVictory":"victory","confetti"],k);return;}if(run.mode==="retention"&&run.passed){playSfxSequence(approval?.retained_at?["reviewComplete"]:["reward","applause"],k);return;}if(run.mode==="practice"&&!waitingForGuide&&["challenge","map","retention"].includes(guided))playSfxOnce("complete",k);},[run?.id,run?.completed_at,run?.mode,run?.passed,feedback,firstApproval,phaseId,guardianPreparation,approval?.retained_at,waitingForGuide,guided]);

 useActiveStudy(adventure,!!run&&!run.completed_at&&!pendingReview&&!helpOpen&&!busy&&!feedback);
 async function start(mode:StudyMode,_afterReview=false){if(!supabase||!slot||!phase||busy||lock.current)return;if(mode==="transfer"&&!approval&&(waitingForGuide||guided!=="challenge"))return;lock.current=true;setBusy(true);setError("");setFeedback(null);setAnswer("");setAudio("idle");try{let existing=runs.find(r=>r.mode===mode&&!r.completed_at);if(!existing){let r=await supabase.from("island_study_runs").insert({adventure_id:adventure.id,phase_id:phaseId,mode,activity_policy:village?"fixed-v1":"adaptive-v1"}).select(fields).single();if(r.error){r=await supabase.from("island_study_runs").select(fields).eq("adventure_id",adventure.id).eq("phase_id",phaseId).eq("target_locale",variant).eq("route_version","0.1.0").eq("mode",mode).is("completed_at",null).single();}if(r.error||!r.data)throw Error();existing=r.data as Run;if(!guardianPreparation&&phaseId==="island.boss"&&mode==="transfer"&&existing.cursor===0)playSfxOnce("bossLaugh",existing.id);}orderedActivities(studyActivities(phase,mode),existing.activity_order,existing.total);if(existing.cursor>=existing.total)throw Error();setRun(existing);setRuns(old=>[existing!,...old.filter(x=>x.id!==existing!.id)]);}catch{setError(err);}finally{lock.current=false;setBusy(false);}}
 function resetInput(){setHelpOpen(false);setShowSupport(false);speech.current.stop();setAnswer("");setAudio("idle");setFeedback(null);receipt.current=null;}
 let activities:EarlyActivity[]=[];if(phase&&run){try{activities=orderedActivities(studyActivities(phase,run.mode),run.activity_order,run.total);}catch{activities=[];}}
 const a=feedback?.activity??(run?activities[run.cursor]:undefined);
 const phrase=a?target(a.chunk,variant):"",bridge=a?languageBridge(a.chunk.id,variant,locale,knownLanguages):null;
 const taught=new Set([...approvedChunks,...activities.slice(0,run?.cursor??0).filter(x=>x.kind==="discover").map(x=>x.chunk.id),...(a?[a.chunk.id]:[])]);
 const diagnostic=!!(run?.activity_order&&run.mode==="practice"&&phase&&a?.kind==="recall"&&activities[0]?.kind==="recall"&&run.cursor<phase.chunks.length&&!feedback);
 const autoKey=run&&run.mode==="practice"&&!run.completed_at&&a&&["discover","listen"].includes(a.kind)?run.id+":"+run.cursor:null;
 const cancelAuto=useAutoPlayback(autoKey,!busy&&!feedback&&!pendingReview&&!helpOpen&&!blockOpen&&!lexicalOpen&&!exit.dialog,()=>speech.current.play(phrase,variant,state=>setAudio(state==="fallback"?"idle":state)),()=>{speech.current.stop();setAudio(state=>state==="playing"?"idle":state);});
 function speak(){if(!a||busy||feedback)return;cancelAuto();speech.current.play(phrase,variant,setAudio);}
 function pauseAudio(){cancelAuto();speech.current.stop();setAudio("idle");}
 function useText(){cancelAuto();speech.current.stop();setAudio("fallback");}
 const recordingStep=run?run.id+":"+run.cursor:null;
 const recordingReady=!!recordingStep&&recordedStep===recordingStep;
 async function submit(value:string){if(a?.kind==="repeat"&&isSilent(adventure)&&value!=="skip")return;if(!busy&&!lock.current&&!feedback&&a?.kind==="repeat"&&value==="skip"&&run?.mode==="practice"&&!deferSpeech(adventure,[a.chunk.id])){setError(l("Não conseguimos salvar a fala pendente.","Could not save deferred speaking."));return;}if(!supabase||!run||!a||busy||feedback||lock.current||a.kind==="repeat"&&value==="continue"&&!recordingReady)return;cancelAuto();speech.current.stop();if(audio==="playing")setAudio("idle");lock.current=true;setBusy(true);setError("");const old=run;const key=receipt.current?.run===run.id&&receipt.current.ordinal===run.cursor&&receipt.current.answer===value?receipt.current:{id:crypto.randomUUID(),run:run.id,ordinal:run.cursor,answer:value};receipt.current=key;
 try{let r=await supabase.from("island_study_receipts").insert({id:key.id,run_id:run.id,ordinal:run.cursor,step_id:a.id,answer:value}).select("id,run_id,ordinal,step_id,result,feedback_note,corrected_form,grammar_error").single();if(r.error)r=await supabase.from("island_study_receipts").select("id,run_id,ordinal,step_id,result,feedback_note,corrected_form,grammar_error").eq("id",key.id).single();if(r.error||!r.data||r.data.run_id!==old.id||r.data.ordinal!==old.cursor||r.data.step_id!==a.id||!["correct","incorrect","ungraded"].includes(r.data.result))throw Error();const latest=await supabase.from("island_study_runs").select(fields).eq("id",old.id).single();if(latest.error||!latest.data||latest.data.cursor<=old.cursor)throw Error();const next=latest.data as Run;if(old.mode==="practice"&&r.data.result!=="ungraded")playFeedback(r.data.result==="correct"&&r.data.feedback_note==="spelling"?"note":r.data.result as "correct"|"incorrect",key.id,a.kind==="recall"?"production":"recognition");setRun(next);setRuns(list=>[next,...list.filter(x=>x.id!==next.id)]);if(old.mode==="practice"&&r.data.result!=="ungraded")setFeedback({activity:a,receipt:r.data as FeedbackReceipt,entered:value});else resetInput();}catch{setError(err);}finally{lock.current=false;setBusy(false);}}
 function menu(){resetInput();setRun(null);setRetry(x=>x+1);}
 if(guardianReview)return <LessonReview key={run?.id+":guardian-review"} adventure={adventure} minutes={minutes} only={guardianReview} onExit={()=>setGuardianReview(null)} onDone={()=>setGuardianReview(null)}/>;
 if(pendingReview)return <LessonReview automatic adventure={adventure} minutes={minutes} onExit={()=>setPendingReview(null)} onDone={()=>{const mode=pendingReview;setPendingReview(null);setReviewDone(true);void start(mode,true);}}/>;

 if(!phase||!slot)return <><PageHeader title={l("Abrir fase","Open stage")} onBack={onExit}/>{busy?<LexoLoading/>:<p role="alert">{error||l("Fase bloqueada.","Stage locked.")}</p>}<button disabled={busy} onClick={()=>setRetry(x=>x+1)}>{t("Tentar novamente")}</button></>;
 if(lexicalOpen)return <LexicalPractice key={lexicalOpen.id} adventure={adventure} set={lexicalOpen} onExit={()=>setLexicalOpen(null)}/>;
 if(expandedVillage&&offerExpandedVillage&&villageCandidate)return <section className="practice guided-application"><ExpandedExercise key={villageCandidate.id+":"+expandedVisitKey} task={villageCandidate} variant={variant} onDone={()=>{setExpandedVisited(expandedVisitKey);setExpandedVillage(false);}}/><button className="text-button" onClick={()=>{setExpandedVisited(expandedVisitKey);setExpandedVillage(false);}}>{l("Pular reforço opcional","Skip optional practice")}</button><button className="secondary" onClick={()=>{setExpandedVillage(false);onExit();}}>{l("Voltar à aventura","Back to adventure")}</button></section>;
 if(practiceFinished&&waitingForGuide)return <div className="practice guided-application"><PhaseChecklist steps={planned} current="lesson" finished={finished}/><p role={guideError?"alert":"status"}>{guideError?l("Não conseguimos preparar a próxima etapa.","We could not prepare the next step."):l("Preparando a próxima etapa…","Preparing the next step…")}</p>{guideError&&<button onClick={()=>setGuideRetry(x=>x+1)}>{l("Tentar novamente","Try again")}</button>}<button className="secondary" onClick={onExit}>{l("Voltar à aventura","Back to adventure")}</button></div>;
 if(referenceGuided&&readyGuide&&(oralOpen||practiceFinished&&guided==="oral"))return <section className="practice guided-application"><PhaseChecklist steps={planned} current="oral" finished={finished}/>{!done.overheard&&requiresOverheard(phaseId,variant)?<OverheardDialogue key={guideKey+":overheard"} required variant={variant} lessonId={phaseId} known={new Set(readyGuide.known)} onDone={()=>{const updated={...done,overheard:true};savePhaseSteps(guideKey,updated);setCheckpoint({key:guideKey,steps:updated});}}/>:<IslandReferenceDialogue silentScope={adventure} key={guideKey+":dialogue"} lessonId={phaseId} variant={variant} knownItems={readyGuide.known} onDone={()=>finishGuided("oral")}/>}<button className="secondary" onClick={()=>{setOralOpen(false);menu();onExit();}}>{l("Retomar depois","Resume later")}</button></section>;
 if(referenceGuided&&readyGuide&&(blockOpen||practiceFinished&&guided==="create"))return <section className="practice guided-application"><PhaseChecklist steps={planned} current="create" finished={finished}/><IslandReferenceCreation key={guideKey+":create"} lessonId={phaseId} variant={variant} knownItems={readyGuide.known} onDone={()=>finishGuided("create")}/><button className="secondary" onClick={()=>{setBlockOpen(false);menu();onExit();}}>{l("Retomar depois","Resume later")}</button></section>;
 if(silent&&(oralOpen||practiceFinished&&guided==="oral")&&readyGuide?.oral)return <section className="practice">{<PhaseChecklist steps={planned} current="oral" finished={finished}/>}<SilentPause scope={adventure} onExit={onExit}/></section>;
 if((oralOpen||practiceFinished&&guided==="oral")&&readyGuide?.oral)return <div className="practice guided-application"><PhaseChecklist steps={planned} current="oral" finished={finished}/><h2 id="heading">{l("Na vida real","Real life")}</h2><p className="hint">{l("Tente responder em voz alta, mesmo sem microfone.","Try answering aloud, even without a microphone.")}</p><OralApplication owner={owner} guided oralBetaAllowed={oralBetaAllowed} key={guideKey} adventure={adventure} phase={phaseId} known={readyGuide.known}/><button onClick={()=>finishGuided("oral")}>{l("Já tentei","I've tried")}</button><button className="secondary" onClick={()=>{setOralOpen(false);menu();onExit();}}>{l("Voltar à aventura","Back to adventure")}</button></div>;
 if(blockOpen||practiceFinished&&guided==="create")return <div className="guided-application"><PhaseChecklist steps={planned} current="create" finished={finished}/><BlockPractice owner={owner} key={guideKey} adventure={adventure} phase={phaseId} onExit={()=>{setBlockOpen(false);menu();}} onComplete={hasExercises=>{if(hasExercises)finishGuided("create");else{setBlockOpen(false);setGuide(g=>g?{...g,create:false}:g);}}}/></div>;
 if(!run)return <div className="practice"><div className="page-heading tip-row"><BackButton onBack={onExit} label={l("Voltar ao mapa","Back to map")}/><h2 id="heading">{support(phase.title,locale)}{approval&&<span className="title-check" role="img" aria-label={l("Fase aprovada","Stage passed")}><RuneIcon name="check"/></span>}</h2><span className="tip-pair">{!village&&(phase.chunks.length===0||practiced||approval)&&<Tip kind={phase.chunks.length===0?"help":"note"} label={phase.chunks.length===0?l("Orientação da fase","Stage guidance"):l("Resumo gramatical","Grammar recap")}><p>{phase.chunks.length===0?languageNote(phaseId,variant,locale):phase.chunks.map(c=>discoveryLanguageNote(c.id,variant,locale)).filter(Boolean).join(" ")}</p></Tip>}{(practiced||approval)&&<Tip><p>{l("O desafio usa situações novas. Aprovação inicial não significa domínio do idioma.","The challenge uses new situations without a model. Initial approval does not mean language mastery.")}</p>{approval&&<p>{l("Revisão de 24h: um dia depois de aprovar, você reescreve as frases de memória para confirmar que ficaram.","24-hour review: a day after passing, you rewrite the phrases from memory to confirm they stuck.")}</p>}</Tip>}</span></div><small className="stage-name"><span className="world-dot" aria-hidden="true"/>{l("Mundo","World")} {worldNumber(phaseId)} · {phasePlace(phaseId,locale)??(l("Fase","Stage")+" "+(coursePhases.filter(p=>p.id.startsWith(world+".")).findIndex(p=>p.id===phase.id)+1))}</small>{village&&<VillageStageScene phaseId={phaseId}/>}<p className="phase-objective">{support(phase.objective,locale)}</p><PhaseLessonCount total={1} completed={busy?null:lessonComplete||approval?1:0}/><RuneCompanion type={{key:"phase:"+phaseId+(approval?":a":practiced?":p":":o"),speed:12}} say={approval?l("Fase aprovada! Siga pelo mapa ou revise.","Stage passed! Continue on the map or review."):practiced?l("Continue de onde parou.","Pick up where you left off."):addressLearner(l("Vamos começar?","Ready to begin?"),learner)}>{practiced&&guided==="challenge"&&<p className="hint">{l("Sem consultar o modelo.","Without looking at the model.")}</p>}</RuneCompanion>{waitingForGuide?<button disabled={!guideError} onClick={()=>setGuideRetry(x=>x+1)}>{guideError?l("Tentar novamente","Try again"):l("Preparando a próxima etapa…","Preparing the next step…")}</button>:!lessonComplete&&!approval&&<button disabled={busy} onClick={guidedAction}>{guidedLabel}</button>}<PhaseChallengeCard label={guardianPreparation?l("Preparação escrita do Guardião","Guardian written preparation"):undefined} locked={challengeLocked} passed={!!approval} resume={existingChallenge} loading={busy} onChallenge={()=>void start("transfer")} onContinue={approval?onAdvance??onExit:undefined}/>{approval&&due&&<button className="secondary" disabled={busy} onClick={()=>void start("retention")}>{l("Revisão de 24h","24-hour review")}</button>}{(practiced||approval)&&<details className="optional-box"><summary>{l("Mais opções","More options")}</summary>{approval&&vocabulary.length>0&&<details className="optional-box"><summary>{l("Vocabulário extra desta fase","Extra vocabulary for this stage")}</summary><p className="hint">{l("Opcional. Aprenda novas palavras com exemplos guiados, sem afetar a aprovação da fase.","Optional. Learn new words with guided examples; this does not affect stage approval.")}</p>{vocabulary.map(set=><button key={set.id} className="secondary icon-action" disabled={busy} onClick={()=>setLexicalOpen(set)}><RuneIcon name="book"/>{set.title[locale==="en-GB"?1:0]}</button>)}</details>}<div className="optional-pair" style={approval?undefined:{gridTemplateColumns:"1fr"}}><button disabled={busy} className="secondary" onClick={()=>start("practice")}>{l("Prática","Practice")}</button>{approval&&<button disabled={busy} className="secondary" onClick={()=>start("transfer")}>{l("Desafio","Challenge")}</button>}</div>{offerExpandedVillage&&<button className="secondary" disabled={busy} onClick={()=>setExpandedVillage(true)}>{l("Praticar em outra situação","Practise in another situation")}</button>}{nextAction!=="retention"&&approval&&<button className="secondary" disabled={busy||!due} onClick={()=>start("retention")}>{l("Revisão de 24h","24-hour review")}</button>}{!village&&practiced&&readyGuide?.create&&done.create&&<button className="secondary" onClick={()=>setBlockOpen(true)}><RuneIcon name="book"/> {l("Crie frases","Make phrases")}</button>}</details>}{error&&<p role="alert">{error}</p>}</div>;
 if(run.completed_at&&!feedback){
 const passed=run.mode!=="practice"&&run.passed===true,practice=run.mode==="practice",success=practice||passed;
 const items=[...new Map(studyActivities(phase,run.mode).filter(a=>summaryRun===run.id&&summary.some(x=>x.step_id===a.id&&x.result==="correct"&&!x.feedback_note)).map(a=>[a.chunk.id,a.chunk])).values()];
 const objective=passed?guardianPreparation?l("Preparação concluída. O resgate depende do desafio multimodal do Guardião.","Preparation complete. Rescue depends on the Guardian’s multimodal challenge."):support(phase.objective,locale):practice?support(phase.objective,locale):l("Vamos reforçar o que você aprendeu.","Let's strengthen what you've learnt.");
 return <div className="practice stage-sound-celebration">{practice&&<PhaseChecklist steps={planned} current={lessonComplete?null:guided} finished={finished}/>}<StageCelebration title={practice?addressLearner(lessonComplete?l("Aula concluída!","Lesson complete!"):l("Primeira etapa concluída!","First step complete!"),learner):passed?guardianPreparation?addressLearner(l("Preparação concluída!","Preparation complete!"),learner):addressLearner(l("Parabéns!","Congratulations!"),learner):l("Mais uma tentativa?","One more try?")} objective={objective} items={items} variant={variant} spelling={summary.some(x=>x.feedback_note==="spelling")} independent={passed&&!guardianPreparation} positive={success}>
 {practice?<><button disabled={busy||waitingForGuide&&!guideError} onClick={()=>waitingForGuide?setGuideRetry(x=>x+1):lessonComplete&&!guardianPreparation?menu():guidedAction()}>{waitingForGuide?(guideError?l("Tentar novamente","Try again"):l("Preparando…","Preparing…")):lessonComplete&&!guardianPreparation?l("Continuar aventura","Continue adventure"):guidedLabel}</button><button className="secondary" onClick={()=>onFinish?onFinish(false):onExit()}>{l("Voltar à aventura","Back to adventure")}</button></>:passed?<><button onClick={onAdvance??onExit}>{guardianPreparation?l("Voltar ao Guardião","Return to the Guardian"):run.mode==="transfer"&&nextDestination?l("Ir para a próxima fase","Go to the next stage"):l("Continuar aventura","Continue adventure")}</button><button className="secondary" onClick={()=>onFinish?onFinish(firstApproval):onExit()}>{l("Encerrar por hoje","Finish for today")}</button></>:<><button disabled={busy} onClick={()=>start("practice")}>{l("Reforçar a prática","Review practice")}</button><button className="secondary" disabled={busy} onClick={()=>start(run.mode)}>{l("Tentar novamente","Try again")}</button></>}
 {phaseId===islandGuardian.id&&!guardianPreparation&&!practice&&<GuardianFeedback definition={islandGuardian} steps={guardianSteps(studyActivities(phase,run.mode))} receipts={summaryRun===run.id?summary:[]} passed={passed} onReviewPhase={onReviewPhase} onTargetedReview={skills=>{const ids=islandGuardianReviewItems(skills);if(ids.length)setGuardianReview(ids);else if(skills.includes("reading"))onReviewPhase?.("island.book");}}/>}
 {!practice&&phaseId!==islandGuardian.id&&summary.length>0&&!passed&&<details className="achievement-note"><summary>{l("O que revisar","What to review")}</summary>{summary.filter(x=>x.result==="incorrect"||x.feedback_note).map(x=>{const item=studyActivities(phase,run.mode).find(a=>a.id===x.step_id);return item?<p key={x.step_id} lang={variant}>{x.corrected_form??target(item.chunk,variant)}</p>:null;})}</details>}
 </StageCelebration><ProductFeedback lesson phase={phaseId} variant={variant}/>{!village&&passed&&run.mode==="transfer"&&firstApproval&&practiceId&&<LearningMemory owner={owner} key={practiceId} adventure={adventure} runId={practiceId}/>}</div>;
 }
 if(!a)return <button onClick={menu}>{t("Recarregar progresso")}</button>;
 const mode=run.mode,study=mode==="practice",hideHelp=study&&canHideCommandHelp(a.kind,known,audio==="fallback"),ungraded=a.kind==="discover"||a.kind==="repeat",instruction=a.kind==="discover"?l("Conheça a expressão.","Discover the phrase."):a.kind==="repeat"?l("Ouça e repita.","Listen and say it aloud."):a.kind==="listen"?audio==="fallback"?l("Leia e escolha o significado.","Read and choose the meaning."):l("Ouça e escolha o significado.","Listen and choose the meaning."):a.kind==="choose"?l("Escolha o que diria.","Choose what you would say."):l("Escreva no idioma estudado.","Write in the target language.");
 const practiceContext=run.activity_order&&!diagnostic&&a.kind==="recall"?(slot.context==="community"?"daily_life":"community"):slot.context;
 const practiceSeed=run.id+":"+a.id;
 const contextScene=study&&!village&&!diagnostic&&!a.skill&&!a.passage&&a.kind==="choose"?contextualPracticeScene(practiceContext,practiceSeed):null;
 const discoveryNote=a.kind==="discover"?discoveryLanguageNote(a.chunk.id,variant,locale):null;
 const scaffold=a.kind==="discover"?frequencyScaffold(a.chunk,variant,locale):[];
 return <div className="practice mobile-lesson lesson-fit" data-exercise-template={activityExerciseId(a.kind,mode)??undefined} data-feedback={!!feedback} data-kind={a.kind}><PhaseChecklist steps={planned} current={run.mode==="practice"?"lesson":run.mode==="transfer"?"challenge":"retention"} finished={finished}/><div className="page-heading tip-row"><BackButton onBack={exit.ask} disabled={busy} label={t("Salvar e sair")}/><h2 id="heading">{support(phase.title,locale)}</h2>{diagnostic&&<Tip>{l("Já sabe? Responda direto. Se não souber, escolha a opção abaixo.","Already know it? Answer without a model. If not, choose the option below.")}</Tip>}{owner&&study&&!village&&!diagnostic&&run.cursor>0&&<NativeLessonAid key={run.id+":"+run.cursor} adventure={adventure} phaseId={phaseId} kind="lesson_help" runId={run.id} localNote={discoveryLanguageNote(a.chunk.id,variant,locale)||undefined} onOpenChange={v=>{setHelpOpen(v);if(v){cancelAuto();speech.current.stop();setAudio("idle");}}}/>}</div>{village&&<VillageStageScene phaseId={phaseId} compact/>}<progress value={run.cursor} max={run.total} aria-label={t("Progresso da prática")}/><StandardLessonTemplate kind={a.kind} mode={mode} variant={variant} itemId={a.chunk.id} stepKey={run.id+":"+run.cursor} phrase={phrase} meaning={comprehensionCue(a.chunk,variant,locale)} report={{phase:phaseId,lesson:phaseId,item:a.id,variant,phrase}} prompt={<>{study&&<p lang={variant}><strong>{studyCommand(a.kind,variant,audio==="fallback")}</strong></p>}{(!hideHelp||showSupport)&&<p>{addressLearner(instruction,learner,study&&nameOnExercise(feedback?run.cursor-1:run.cursor))}</p>}{hideHelp&&<button type="button" className="text-button" aria-expanded={showSupport} onClick={()=>setShowSupport(x=>!x)}>{showSupport?l("Ocultar ajuda","Hide help"):l("Preciso de ajuda","I need help")}</button>}{(a.kind==="choose"||a.kind==="recall")&&<>{a.passage&&<><p className="reading-note" lang={variant}>{readingText(a,variant)}</p><p lang={variant}><strong>{readingQuestion(a,variant)}</strong></p></>}<p>{village?(forest?forestAssessmentPrompt(phaseId,a.chunk.id,mode,locale):villageAssessmentPrompt(phaseId,a.chunk.id,variant,mode,locale)):a.skill?studyPrompt(a,mode,locale):study?contextualPracticePrompt(a,practiceContext,locale,practiceSeed):studyPrompt(a,mode,locale)}</p>{contextScene&&<LessonContextPhoto key={practiceSeed} scene={contextScene}/>}</>}</>} nativeExample={!diagnostic&&!village?{phase:phaseId,chunk:a.chunk.id,variant,phrase}:undefined} notes={discoveryNote||bridge||scaffold.length>0?<>{discoveryNote&&<p>{discoveryNote}</p>}{bridge&&<p>{bridge}</p>}{scaffold.length>0&&<div className="frequency-scaffold">{scaffold.map(x=><small key={x.form}><strong lang={variant}>{x.form==="i"&&variant.startsWith("en")?"I":x.form}</strong> · {x.gloss}</small>)}</div>}</>:undefined} known={taught}
 options={stableChoices(a.options,run.id+":"+(feedback?run.cursor-1:run.cursor)).map(o=>({id:o.id,lang:a.kind==="choose"?variant:locale,content:a.kind==="choose"?target(o,variant):comprehensionCue(o,variant,locale),feedback:feedback&&o.id===a.chunk.id?"correct":feedback&&answer===o.id?"incorrect":undefined}))}
 answer={answer} audio={audio} busy={busy} silent={silent} recordingReady={recordingReady} diagnostic={diagnostic} oralBetaTask={lessonOralBetaTask(phaseId,[a.chunk.id],variant,oralBetaAllowed&&!diagnostic)}
 onPlay={speak} onStop={pauseAudio} onText={useText} onAnswer={setAnswer} onRecordingReady={ready=>setRecordedStep(previous=>ready?recordingStep:previous===recordingStep?null:previous)} onSubmit={value=>void submit(value)} onContinue={resetInput}
 feedback={feedback?{kind:feedbackState(feedback.receipt)==="ungraded"?"unassessed":feedbackState(feedback.receipt) as "correct"|"incorrect"|"note",phrase:feedback.receipt.corrected_form??phrase,detail:<>{feedback.activity.kind==="recall"&&feedback.entered!=="__unknown__"&&<p>{l("Sua resposta:","Your answer:")} <span lang={variant}>{feedback.entered}</span></p>}{feedbackState(feedback.receipt)==="note"?<p>{l("O significado está correto. Você pode continuar; observe a grafia.","The meaning is correct. You can continue; note the spelling.")}</p>:feedback.receipt.result==="incorrect"?<p>{support(feedback.activity.chunk.meaning,locale)}</p>:null}{feedback.receipt.grammar_error&&<p><strong>{grammarLabel(feedback.receipt.grammar_error,locale)}</strong> · {grammarHint(feedback.receipt.grammar_error,locale)}</p>}</>}:undefined}/>
 {error&&<><p role="alert" className="notice">{error}</p><button className="secondary" disabled={busy} onClick={menu}>{t("Recarregar progresso")}</button></>}{exit.dialog}</div>;
}

export function IslandStudy(props:Parameters<typeof PhaseStudyAdapter>[0]){return <><div className="silent-lesson-controls"><SilentToggle scope={props.adventure}/></div><IslandStudyContent {...props}/></>;}
function IslandStudyContent(props:Parameters<typeof PhaseStudyAdapter>[0]){
 const fallback=<PhaseStudyAdapter {...props}/>;
 if(props.phaseId==="forest.boss"&&["en-GB","en-US","es-ES"].includes(props.adventure.target_locale))return <OfficialGuardian world="forest" adventure={props.adventure} onExit={props.onExit} onRescue={props.onAdvance??props.onExit} onReviewPhase={props.onReviewPhase}/>;
 if(props.phaseId==="island.boss"&&["en-GB","en-US","es-ES","es-MX"].includes(props.adventure.target_locale))return <OfficialGuardian adventure={props.adventure} onExit={props.onExit} onRescue={props.onAdvance??props.onExit} onReviewPhase={props.onReviewPhase}/>;
 const legacy=props.phaseId==="island.greet"?<GreetingRevisionGate oralBetaAllowed={props.oralBetaAllowed} adventure={props.adventure} minutes={props.minutes??props.adventure.daily_minutes} onExit={props.onExit} onFinish={props.onFinish} onFirstLesson={props.onFirstLesson} fallback={fallback}/>:fallback;
 return revisedIslandLessons(props.phaseId).length>0&&["en-GB","en-US","es-ES","es-MX"].includes(props.adventure.target_locale)?<IslandRevisedLessons expandedPilot={props.owner===true} adventure={props.adventure} phase={props.phaseId} onAdvance={props.onAdvance} onExit={props.onExit} onFirstLesson={props.onFirstLesson} minutes={props.minutes??props.adventure.daily_minutes} oralBetaAllowed={props.oralBetaAllowed}/>:legacy;
}
