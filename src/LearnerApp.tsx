import {CapsuleInvite} from "./CapsuleInvite";
import {deleteUserCapsules} from "./lib/time-capsules";
import {BackButton} from "./PageHeader";
import {BackHistoryContext,useScreenHistory,useBackLayer} from "./lib/use-back-history";
import {adultMemoryEligible} from "./lib/personal-memory";
import {MemoryConsent} from "./MemoryConsent";
import {Tip} from "./Tip";
import {writePendingTarget} from "./lib/auth-flow";
import {LearnerVoiceProvider} from "./LearnerVoice";
import {goalSubs,goalSubCode,goalSubLabel,encodeGoalSub,goalFreeText,goalLexoLine} from "./lib/goal-context";
import {addressLearner} from "./lib/learner-voice";
import {clearResetStorage,RESET_CONFIRMATION} from "./lib/reset-data";
import {DailyGoal} from "./DailyGoal";
import {useDailyState,useJourneySync} from "./lib/use-daily-journey";
import {claimDailyCelebration} from "./lib/journey-sync";
import {dailyGoalReached,changeDaily,claimDailyGuide} from "./lib/daily-journey";
import {setSfxEnabled,setAudioScene,finishOnboardingMusic,ONBOARDING_FADE_MS} from "./lib/sfx";
import {usePageSwipe} from "./lib/use-page-swipe";
import {Suspense,lazy,useEffect,useLayoutEffect,useRef,useState} from "react";
import type {ReactNode,CSSProperties} from "react";
import {supabase} from "./lib/supabase";
import {TargetDisplay} from "./TargetDisplay";
import {CountrySelect} from "./CountrySelect";
import {AdventureHome,Nav} from "./AdventureView";
import {RuneCompanion} from "./RuneCompanion";
import {Intro,introSeen,markIntroSeen} from "./Intro";
import {markArrivalSeen} from "./WorldArrival";
import {rememberWorldFocus} from "./lib/world-focus";
import {AccountMenu} from "./AccountMenu";
import {sanctuaryAccess,sanctuaryName,hasVerifiedFirstRescue} from "./lib/sanctuary/access";
import {ShopUnlockNotice} from "./ShopUnlockNotice";
import {readShopInvitations} from "./lib/sanctuary/shop-invitations-account";
import type {ShopId} from "./lib/sanctuary/shop-unlock";
import {validSnapshot,steps} from "./lib/practice";
import {resolveAccountLocale} from "./lib/locale";
import {countryCode} from "./lib/countries";
import {phaseScenes} from "./lib/phase-scenes";
import {SceneStage} from "./SceneIntro";
import {StudioEntry} from "./StudioEntry";
import {DeferredScreen} from "./DeferredScreen";
import {LexoLoading} from "./LexoTransition";
import {checkStudioAccess} from "./lib/studio-access";
import {ReleaseNotice} from "./ReleaseNotice";
import {SettingsView,SettingsSubpage} from "./SettingsView";
import type {SettingsSection} from "./SettingsView";
import {ProfileEditor} from "./ProfileEditor";
import {KnownLanguages,NativeAsk} from "./KnownLanguages";
import {DailyStudy} from "./DailyStudy";
import {CommandPractice} from "./CommandPractice";
import {projectInstructions} from "./lib/flp";
import {useUi,normaliseUi} from "./lib/i18n";
import type {UiLocale} from "./lib/i18n";
import {languages,goals,levels,targets,selectableTargets,uiFlag,nativeChoices,defaultProfile,defaultAdventure,langLabel,chooseTarget,validAdventure,validProfile,validBirthDate,readDraft,saveDraft,clearDraft,prepareFirstProfileDraft,profileWizardOrder,readFirstTarget,saveFirstTarget,clearFirstTarget,markFirstTargetReset,initialTargetAfterReset,validFirstTarget,adventureWizardOrder,prepareAdventureDraft,suggestNativeLanguage,editableProfile,preferencePatch} from "./lib/onboarding";
import type {Profile,Adventure,AdventureInput,FirstProfileDraft,AdventureDraft} from "./lib/onboarding";
import {reducedMotion} from "./lib/performance";
// Admin-only screens load only when selected, not by normal lessons or account menus.
const Studio=lazy(()=>import("./Studio").then(m=>({default:m.Studio})));
const GuardianAudioBeta=lazy(()=>import("./GuardianAudioBeta").then(m=>({default:m.GuardianAudioBeta})));
function clearRescuePending(key:string){try{localStorage.removeItem("lexorune.rescue-pending:"+key);}catch{}}
const RescueCinematic=lazy(()=>import("./IslandGuardianCinematic").then(m=>({default:m.IslandGuardianCinematic})));
const SanctuaryLearner=lazy(()=>import("./SanctuaryLearner").then(m=>({default:m.SanctuaryLearner})));
const WhatsLexo=lazy(()=>import("./WhatsLexo").then(m=>({default:m.WhatsLexo})));
const AudioAdmin=lazy(()=>import("./AudioAdmin").then(m=>({default:m.AudioAdmin})));
// Lesson, bag and pack screens load on demand so the first screen keeps only the shell and the home view.
const AdventureMap=lazy(()=>import("./AdventureMap").then(m=>({default:m.AdventureMap})));
const IslandStudy=lazy(()=>import("./IslandStudy").then(m=>({default:m.IslandStudy})));
const Review=lazy(()=>import("./Review").then(m=>({default:m.Review})));
const LessonReview=lazy(()=>import("./LessonReview").then(m=>({default:m.LessonReview})));
const Practice=lazy(()=>import("./Practice").then(m=>({default:m.Practice})));
const TeachingPack=lazy(()=>import("./TeachingPack").then(m=>({default:m.TeachingPack})));
const LearningMemory=lazy(()=>import("./LearningMemory").then(m=>({default:m.LearningMemory})));
const ExchangePreferences=lazy(()=>import("./ExchangePreferences").then(m=>({default:m.ExchangePreferences})));
type Pair=readonly [string,string];
function Choices({items,value,onChange}:{items:readonly Pair[];value:string;onChange:(value:string)=>void}){
 const {t}=useUi();
 return <div className="choices" role="group">{items.map(([v,label])=><button type="button" className={'choice '+(v===value?'selected':'')} aria-pressed={v===value} key={v} onClick={()=>onChange(v)}>{t(label)}</button>)}</div>;
}
function Wizard({step,total,title,lexo,lexoKey,face,children,canNext,busy,lastLabel,onNext,onBack,notice}:{step:number;total:number;title:string;lexo?:string;lexoKey?:string;face?:string;children:ReactNode;canNext:boolean;busy:boolean;lastLabel:string;onNext:()=>void;onBack:()=>void;notice:string}){
 const {t}=useUi();
 const [leaving,setLeaving]=useState(false);
 const locked=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null),heading=useRef<HTMLHeadingElement>(null),previous=useRef(step);
 // Only a deliberate change of step triggers a transition.
 useEffect(()=>()=>{if(timer.current!==null)clearTimeout(timer.current);locked.current=false;},[]);
 useLayoutEffect(()=>{if(previous.current!==step){previous.current=step;heading.current?.focus({preventScroll:true});window.scrollTo({top:0,behavior:"instant"});}},[step]);
 function navigate(action:()=>void,animate=true){
  if(busy||locked.current)return false;
  if(!animate||reducedMotion()){action();return true;}
  locked.current=true;setLeaving(true);
  timer.current=setTimeout(()=>{timer.current=null;setLeaving(false);locked.current=false;action();},160);
  return false;
 }
 // Native Back restores its current entry until the delayed step actually commits.
 useBackLayer(step,()=>step>0?navigate(onBack):false,30);
 return <div className="wizard"><div className="wizard-progress-heading">{step>0&&<BackButton disabled={busy||leaving} onBack={()=>navigate(onBack)}/>}<div className="progress-label"><span>{t("Passo")} {step+1} {t("de")} {total}</span><progress max={total} value={step+1}/></div></div>
 <div key={lexoKey??step} className="wizard-question" data-transition={leaving?"leaving":"entering"} inert={leaving}>
 {lexo&&<RuneCompanion key={lexoKey} face={face} say={lexo} type={{key:lexoKey,speed:30}}/>}<h2 ref={heading} tabIndex={-1} id="heading" className={lexo?"wizard-accessible-heading":undefined}>{title}</h2><div className="step-body">{children}</div>{notice&&<p role="alert" className="notice">{notice}</p>}<button className="wizard-next" disabled={!canNext||busy||leaving} onClick={()=>{if(canNext)navigate(onNext,step<total-1);}}>{busy?t("Salvando…"):step===total-1?lastLabel:t("Continuar")}</button></div></div>;
}
function ProfileWizard({initial,initialTarget,onSave,onCancel}:{initial:Profile;initialTarget?:string;onSave:(p:Profile,firstTarget:string)=>Promise<void>;onCancel?:()=>void}){
 const {t,locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const key='lexorune:profile-draft:'+initial.user_id;
 const [seed]=useState(()=>validFirstTarget(initialTarget)?initialTarget:"");
 const [draft,setDraft]=useState(()=>prepareFirstProfileDraft(readDraft<FirstProfileDraft>(key,{profile:initial,step:0}),initial,seed));
 const p={...initial,...draft.profile,user_id:initial.user_id,theme:initial.theme,interface_locale:initial.interface_locale};
 const order=profileWizardOrder(seed),step=order.includes(draft.step)?draft.step:order[0],index=order.indexOf(step);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{saveDraft(key,{...draft,profile:p,step});},[key,draft]);
 const set=(change:Partial<Profile>)=>setDraft({...draft,profile:{...p,...change},step});
 const titles:Record<number,string>={0:t("Como podemos chamar você?"),2:t("De onde você vem?"),3:t("Qual idioma quer aprender?"),4:l("Conhece outros idiomas? (opcional)","Do you know any other languages? (optional)")};
 const countryOK=Boolean(p.origin_country.trim()||p.residence_country.trim())&&!(nativeChoices(countryCode(p.origin_country)).length>1&&p.native_language==="other");
 const can=step===0?Boolean(p.display_name.trim())&&validBirthDate(p.birth_date):step===2?countryOK:step===3?validFirstTarget(draft.firstTarget):validProfile(p)&&countryOK&&validFirstTarget(draft.firstTarget);
 async function next(){if(!can||busy)return;if(index<order.length-1){setDraft({...draft,profile:p,step:order[index+1]});return;}if(!validProfile(p)||!validFirstTarget(draft.firstTarget))return;setBusy(true);setNotice('');try{await onSave({...p,display_name:p.display_name.trim(),origin_country:p.origin_country.trim(),residence_country:p.residence_country.trim(),onboarding_complete:true},draft.firstTarget);clearDraft(key);}catch{setNotice(t("Não conseguimos salvar. Tente novamente."));}finally{setBusy(false);}}
 return <><Wizard step={index} total={order.length} title={titles[step]} lexo={addressLearner(titles[step],p.display_name,step===2)} lexoKey={"wiz-profile-v5:"+step} face={step===0?"excited":step===4?"thinking":undefined} canNext={can} busy={busy} lastLabel={step===4&&p.known_languages.length===0?l("Pular","Skip"):t("Continuar")} onNext={next} onBack={()=>setDraft({...draft,profile:p,step:order[index-1]??order[0]})} notice={notice}>
 {step===0&&<><input aria-label={t("Seu nome")} maxLength={80} autoComplete="nickname" value={p.display_name} onChange={e=>set({display_name:e.target.value})} placeholder={t("Seu nome ou apelido")}/><label htmlFor="birth-date">{p.interface_locale==="en-GB"?"Date of birth (optional)":"Data de nascimento (opcional)"}</label><input id="birth-date" type="date" autoComplete="bday" min="1900-01-01" value={p.birth_date??""} onChange={e=>set({birth_date:e.target.value||null})}/><div className="wizard-help"><Tip kind="note">{p.interface_locale==="en-GB"?"Birthday wishes and eligibility for optional adult memory. Not shared with external AI.":"Parabéns do Lexo e elegibilidade para memória opcional de adultos. Não é enviada à IA externa."}</Tip></div></>}
 {step===2&&<div className="fields"><label htmlFor="origin">{t("País de origem")}</label><CountrySelect id="origin" value={p.origin_country} onChange={v=>{set({origin_country:v,native_language:suggestNativeLanguage(countryCode(v))});}}/><NativeAsk origin={p.origin_country} native={p.native_language} onChange={v=>set({native_language:v})}/><label htmlFor="residence">{t("Onde mora hoje?")}</label><CountrySelect id="residence" value={p.residence_country} onChange={v=>set({residence_country:v})}/>{!countryOK&&<p className="hint">{t("Informe pelo menos um país.")}</p>}</div>}
 {step===3&&<div className="choices" role="group" aria-label={t("Qual idioma quer aprender?")}>{targets.map(([v])=><button type="button" className={"choice target-choice "+(v===draft.firstTarget?"selected":"")} aria-pressed={v===draft.firstTarget} disabled={!validFirstTarget(v)} key={v} onClick={()=>setDraft({...draft,profile:p,firstTarget:v,step})}><TargetDisplay code={v}/>{!validFirstTarget(v)&&<small> · {t("Em breve")}</small>}</button>)}</div>}
 {step===4&&<><div className="wizard-help"><Tip>{t("Selecione os idiomas que já consegue usar e o nível. Pode pular.")}</Tip></div><KnownLanguages value={p.known_languages} native={p.native_language} exclude={draft.firstTarget?.split("-")[0]} onChange={v=>set({known_languages:v})}/></>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);onCancel();}}>{t("Cancelar")}</button>}</>;
}
function AdventureWizard({userId,profile,existing,initial,firstTarget,onSave,onCancel}:{userId:string;profile:Profile;existing:Adventure[];initial?:Adventure;firstTarget?:string;onSave:(a:AdventureInput)=>Promise<void>;onCancel?:()=>void}){
 const {t,locale}=useUi();
 const key='lexorune:adventure-draft-v2:'+userId+':'+(initial?.id??'new');
 const seed=!initial&&existing.length===0&&validFirstTarget(firstTarget)?firstTarget:undefined;
 const [draft,setDraft]=useState(()=>prepareAdventureDraft(readDraft<AdventureDraft>(key,{input:initial??defaultAdventure(),step:0}),seed));
 const order=adventureWizardOrder(!!initial,seed); // ao editar, o nível informado não muda
 const a={...draft.input,instruction_locale:profile.interface_locale},step=Math.max(0,Math.min(order.length-1,Number(draft.step)||0)),sp=order[step];
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{saveDraft(key,{input:a,step,firstTarget:seed});},[key,draft]);
 const set=(change:Partial<AdventureInput>)=>setDraft({input:{...a,...change},step,firstTarget:seed});
 const available=targets.filter(t=>initial?t[0].startsWith(initial.target_language+'-'):!existing.some(x=>x.target_language===t[0].split('-')[0]));
 const usable=(v:string)=>selectableTargets.includes(v)||v===initial?.target_locale;
 const can=[available.some(t=>t[0]===a.target_locale&&usable(t[0])),goals.some(t=>t[0]===a.goal),levels.some(t=>t[0]===a.self_reported_level),[15,30].includes(a.daily_minutes),validAdventure(a)][sp];
 const titles=[initial?t("Idioma e sotaque"):t("Qual idioma quer aprender?"),t("Por que quer aprender?"),t("O que você já sabe?"),t("Quanto tempo por dia?"),t("Sua aventura está pronta")];
 async function next(){if(!can)return;if(step<order.length-1){setDraft({input:a,step:step+1,firstTarget:seed});return;}setBusy(true);setNotice('');try{await onSave(a);clearDraft(key);}catch{setNotice(t("Não conseguimos salvar a aventura. Confira sua conexão e tente novamente."));}finally{setBusy(false);}}
 const lines=titles;
 return <><Wizard step={step} total={order.length} title={titles[sp]} lexo={initial?undefined:sp===1?addressLearner(goalLexoLine(a.goal,a.goal_detail,locale)??lines[sp],profile.display_name):lines[sp]} lexoKey={"wiz-adv:"+sp} face={sp===2?"thinking":sp===4?"excited":undefined} canNext={can} busy={busy} lastLabel={initial?t("Salvar alterações"):t("Criar aventura")} onNext={next} onBack={()=>setDraft({input:a,step:step-1,firstTarget:seed})} notice={notice}>
 {sp===0&&<><div className="choices" role="group" aria-label={t("Qual idioma quer aprender?")}>{available.map(([v])=><button type="button" className={"choice target-choice "+(v===a.target_locale?"selected":"")} aria-pressed={v===a.target_locale} disabled={!usable(v)} key={v} onClick={()=>setDraft({input:chooseTarget(a,v),step})}><TargetDisplay code={v}/>{!usable(v)&&<small> · {t("Em breve")}</small>}</button>)}</div></>}
 {sp===1&&<><Choices items={goals} value={a.goal} onChange={v=>set({goal:v,goal_detail:v===a.goal?a.goal_detail:""})}/>{goalSubs[a.goal]&&<div className="choices goal-subs" role="group" aria-label={t("Mais especificamente? (opcional)")}>{goalSubs[a.goal].map(x=><button type="button" className={"choice "+(goalSubCode(a.goal,a.goal_detail)===x.code?"selected":"")} aria-pressed={goalSubCode(a.goal,a.goal_detail)===x.code} key={x.code} onClick={()=>set({goal_detail:goalSubCode(a.goal,a.goal_detail)===x.code?"":encodeGoalSub(x.code)})}>{locale==="en-GB"?x.en:x.pt}</button>)}</div>}<details className="wizard-personalisation"><summary>{locale==="en-GB"?"Personalise (optional)":"Personalizar (opcional)"}</summary><label htmlFor="goal-detail">{t("Algo específico? (opcional)")}</label><textarea id="goal-detail" maxLength={240} placeholder={t("Ex.: trabalhar em um hotel")} value={goalFreeText(a.goal_detail)} onChange={e=>set({goal_detail:e.target.value})}/></details></>}
 {sp===2&&(initial?<><p>{t(levels.find(x=>x[0]===a.self_reported_level)?.[1]??'')}</p><p className="hint">{t("Seu nível será ajustado pelas avaliações, não por este formulário.")}</p></>:<><Choices items={levels} value={a.self_reported_level} onChange={v=>set({self_reported_level:v})}/><div className="wizard-help"><Tip kind="note">{t("Esta resposta não desbloqueia fases automaticamente.")}</Tip></div></>)}
 {sp===3&&<><Choices items={[['15',t("15 minutos")],['30',t("30 minutos")]]} value={String(a.daily_minutes)} onChange={v=>set({daily_minutes:v==='30'?30:15})}/><div className="wizard-help"><Tip>{t("Quando tiver pouco tempo, haverá a missão de 5 minutos.")}</Tip></div></>}
 {sp===4&&<dl className="summary"><dt>{t("Idioma que você vai aprender")}</dt><dd><TargetDisplay code={a.target_locale}/></dd><dt>{t("Interface e explicações")}</dt><dd><span aria-hidden="true">{uiFlag(a.instruction_locale)}</span> {t(langLabel(a.instruction_locale))}</dd><dt>{t("Objetivo")}</dt><dd>{t(goals.find(x=>x[0]===a.goal)?.[1]??'')}{(goalSubLabel(a.goal,goalSubCode(a.goal,a.goal_detail),locale)||goalFreeText(a.goal_detail))&&' · '+(goalSubLabel(a.goal,goalSubCode(a.goal,a.goal_detail),locale)||goalFreeText(a.goal_detail))}</dd><dt>{t("Estudo diário")}</dt><dd>{a.daily_minutes} min</dd></dl>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);onCancel();}}>{t("Cancelar")}</button>}</>;
}
export function LearnerApp({userId,onLogout,requestedLocale,onLocaleApplied,initialTarget}:{userId:string;initialTarget?:string;onLogout:()=>Promise<void>;requestedLocale:UiLocale|null;onLocaleApplied:()=>void}){
 const {locale,setLocale,t}=useUi();
 const [view,setView,backHistory]=useScreenHistory<'home'|'profile'|'new'|'edit'|'settings'|'practice'|'conversation'|'whatslexo'|'personalise'|'worldpack'|'study'|'review'|'map'|'integration'|'memory'|'daily'|'daily-review'|'daily-extra'|'quick'|'commands'|'audioadmin'|'guardian-beta'|'studio'|'sanctuary'|'sanctuary-preview'|'sanctuary-live'|'intro'|'memory-consent'>(()=>new URLSearchParams(window.location.search).has('studio')?'studio':new URLSearchParams(window.location.search).has('drive_return')?'integration':'home',"home",["intro","memory-consent"]);
 const [profile,setProfile]=useState<Profile|null>(null),[adventures,setAdventures]=useState<Adventure[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[retry,setRetry]=useState(0),[saving,setSaving]=useState(false),[password,setPassword]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{const u=new URL(window.location.href);if(u.searchParams.has("drive_return")||u.searchParams.has("studio")){u.searchParams.delete("drive_return");u.searchParams.delete("studio");window.history.replaceState(window.history.state,"",u.href);}},[]);
 const [firstTarget,setFirstTarget]=useState(()=>readFirstTarget(userId));
 const [studioAccess,setStudioAccess]=useState<"checking"|"allowed"|"ordinary"|"unavailable">("checking");
 const [studioRetry,setStudioRetry]=useState(0),[allowLearnerFallback,setAllowLearnerFallback]=useState(false);
 useEffect(()=>{let alive=true;setStudioAccess("checking");const timeout=setTimeout(()=>{if(alive)setStudioAccess(x=>x==="checking"?"unavailable":x);},8000);void checkStudioAccess().then(access=>{if(!alive)return;clearTimeout(timeout);setStudioAccess(access);if(access==="allowed")setView(v=>v==="home"?"studio":v);});return()=>{alive=false;clearTimeout(timeout);};},[userId,studioRetry]);
 const [packWorld,setPackWorld]=useState<"island"|"village"|"forest">("island");
 const [studyPhase,setStudyPhase]=useState("island.greet"),[studyMinutes,setStudyMinutes]=useState<5|15|30|null>(null);
 const [mapMemory,setMapMemory]=useState<{key:string;id:string;advance?:boolean}|null>(null),introMap=useRef(false); // depois da abertura, o mapa começa em Lexoland, onde a câmera parou
 const [selected,setSelected]=useState(()=>readDraft('lexorune:active:'+userId,{id:''}).id);
 const active=adventures.find(a=>a.id===selected)??adventures[0];
 const daily=useDailyState(active),[goalOpen,setGoalOpen]=useState(false),goalScope=useRef(""),claiming=useRef(false);
 useJourneySync(active,view);
 const activeKey=active?active.id+":"+active.target_locale:"";
 const [rescueStatus,setRescueStatus]=useState<{key:string;verified:boolean}|null>(null);
 const [rescueScene,setRescueScene]=useState<string|null>(null),[capsuleEnd,setCapsuleEnd]=useState<string|null>(null);
 const rescueClaim=useRef(new Set<string>());
 // Shop owners announced once: the server route (approved phases) is the only source; never a click or visit.
 const [shopAvailable,setShopAvailable]=useState<{key:string;ids:ShopId[]}|null>(null);
 useEffect(()=>{let alive=true;setShopAvailable(null);if(!active||!supabase||view!=="home"||rescueStatus?.key!==activeKey||!rescueStatus.verified)return;void readShopInvitations(active).then(x=>{if(alive)setShopAvailable({key:activeKey,ids:x.available});}).catch(()=>{});return()=>{alive=false;};},[activeKey,view,rescueStatus?.key,rescueStatus?.verified]);
 useEffect(()=>{let alive=true;if(!active||!supabase||!["home","map","sanctuary","review"].includes(view))return;const key=activeKey,client=supabase,pendingKey="lexorune.rescue-pending:"+key;void (async()=>{try{const r=await client.rpc("lexorune_guardian_rescues",{p_adventure_id:active.id});if(!alive)return;const verified=!r.error&&hasVerifiedFirstRescue(r.data,active.target_locale);setRescueStatus({key,verified});if(view==="review"||!verified||rescueClaim.current.has(key))return;rescueClaim.current.add(key);const claim=await client.from("guardian_rescue_presentations").insert({adventure_id:active.id,target_locale:active.target_locale,world_id:"island"}).select("world_id").maybeSingle();if(!claim.error&&claim.data){try{localStorage.setItem(pendingKey,"1");}catch{}if(alive)setRescueScene(key);}else if(claim.error?.code==="23505"){let pending=false;try{pending=localStorage.getItem(pendingKey)==="1";}catch{}if(pending&&alive)setRescueScene(key);}else rescueClaim.current.delete(key);}catch{if(alive)setRescueStatus({key,verified:false});rescueClaim.current.delete(key);}})();return()=>{alive=false;};},[activeKey,view]);
 const [dailyGuideScope,setDailyGuideScope]=useState("");const dailyReviewOrigin=useRef<"home"|"map">("home");
 const guideVisible=view==="home"&&dailyGuideScope===activeKey&&!!activeKey;
 useEffect(()=>{if(view!=="home"&&view!=="study")setDailyGuideScope("");},[view]);
 function introduceDailyGoal(){if(!active||!claimDailyGuide(active))return;setDailyGuideScope(activeKey);setGoalOpen(false);setMapMemory({key:activeKey,id:studyPhase});setView("home");}
 useEffect(()=>{if(goalScope.current!==activeKey){goalScope.current=activeKey;setGoalOpen(false);}},[activeKey]);
 useEffect(()=>{if(!active||!profile?.onboarding_complete||loading||error||!["home","map"].includes(view)||guideVisible||daily.celebrated||!dailyGoalReached(daily,active.daily_minutes))return;if(claiming.current)return;claiming.current=true;const scope=activeKey;void claimDailyCelebration(active,active.daily_minutes).then(ok=>{if(ok&&goalScope.current===scope)setGoalOpen(true);}).catch(()=>{}).finally(()=>{claiming.current=false;});},[activeKey,active?.daily_minutes,daily,view,loading,error,profile?.onboarding_complete,guideVisible]);
 const [progress,setProgress]=useState<number|null>(null),[progressError,setProgressError]=useState(false);
 useEffect(()=>{let cancelled=false;setProgress(null);setProgressError(false);if(!active||!supabase||!(view==="home"||view==="map"))return;const client=supabase;void (async()=>{try{const r=await client.from("practice_checkpoints").select("snapshot").eq("adventure_id",active.id).eq("phase_id","island.greet").maybeSingle();if(r.error||r.data&&!validSnapshot(r.data.snapshot))throw Error();if(!cancelled)setProgress(r.data?.snapshot?.cursor??0);}catch{if(!cancelled)setProgressError(true);}})();return()=>{cancelled=true;};},[active?.id,view]);
 useEffect(()=>{let cancelled=false;async function load(){setLoading(true);setError('');try{
 if(!supabase)throw Error();
 const [p,a]=await Promise.all([supabase.from('profiles').select('*').eq('user_id',userId).maybeSingle(),supabase.from('adventures').select('*').eq('user_id',userId).order('created_at')]);if(p.error||a.error)throw Error();
 const chosen=resolveAccountLocale(p.data?.interface_locale,requestedLocale,locale);
 let data=p.data;
 if(cancelled)return;
 if(data&&requestedLocale&&data.interface_locale!==chosen){const r=await supabase.from('profiles').update({interface_locale:chosen}).eq('user_id',userId).select().single();if(r.error||!r.data)throw Error();data=r.data;}
 if(cancelled)return;
 setLocale(chosen);
 setProfile(data?{...defaultProfile(userId),...data,interface_locale:chosen,origin_country:data.origin_country??'',residence_country:data.residence_country??'',display_name:data.display_name??'',native_language:data.native_language??'other'}:{...defaultProfile(userId),interface_locale:chosen});
 setAdventures(a.data??[]);onLocaleApplied();
 }catch{if(!cancelled)setError(t("Não conseguimos abrir sua conta."));}finally{if(!cancelled)setLoading(false);}}void load();return()=>{cancelled=true;};},[userId,retry]);
 useEffect(()=>{
  const root=document.documentElement,meta=document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const theme=profile?.theme??"light";
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  const apply=()=>{root.dataset.theme=theme;const background=getComputedStyle(root).getPropertyValue("--bg").trim();if(background)meta?.setAttribute("content",background);};
  apply();if(theme==="auto")media.addEventListener("change",apply);
  return()=>{if(theme==="auto")media.removeEventListener("change",apply);root.dataset.theme="light";meta?.setAttribute("content","#E8F6FF");};
 },[profile?.theme]);
 useEffect(()=>{if(profile)setSfxEnabled(profile.sound_enabled);},[profile?.sound_enabled]);
 const [onboardingFade,setOnboardingFade]=useState(false);
 const firstJourneyMusic=!!profile&&!loading&&!error&&(studioAccess==="ordinary"||studioAccess==="allowed"||studioAccess==="unavailable"&&allowLearnerFallback)&&view!=="studio"&&view!=="audioadmin"&&!introSeen(userId)&&(adventures.length===0||adventures.length===1&&view==="memory-consent");
 useEffect(()=>{if(firstJourneyMusic){if(!onboardingFade)setAudioScene("onboarding");return;}if(view!=="map")setAudioScene(view==="intro"?"world":"silent");},[view,firstJourneyMusic,onboardingFade]);
 useEffect(()=>{
  if(!onboardingFade)return;
  if(view!=="memory-consent"){setOnboardingFade(false);return;}
  const duration=reducedMotion()?0:ONBOARDING_FADE_MS;
  finishOnboardingMusic(duration/1000);
  const timer=setTimeout(()=>{finishOnboardingMusic(0);setAudioScene("world");setView("intro");setOnboardingFade(false);},duration);
  return()=>{clearTimeout(timer);finishOnboardingMusic(0);};
 },[onboardingFade,view]);
 useEffect(()=>()=>{finishOnboardingMusic(0);setAudioScene("silent");},[]);
 usePageSwipe(view,!!active&&!!profile?.onboarding_complete&&!loading&&!error&&!goalOpen,setView);
 async function saveProfile(p:Profile){
  if(!supabase||p.user_id!==userId)throw Error();
  // INSERT or UPDATE explicitly: user_id is immutable on UPDATE.
  const user_id=p.user_id,fields=editableProfile(p);
  const check=await supabase.from('profiles').select('user_id').eq('user_id',userId).maybeSingle();
  if(check.error)throw check.error;
  const result=check.data?await supabase.from('profiles').update(fields).eq('user_id',userId).select().single():await supabase.from('profiles').insert({user_id,...fields}).select().single();
  if(result.error||!result.data)throw result.error??Error();const saved={...p,...result.data,interface_locale:normaliseUi(result.data.interface_locale)} as Profile;setProfile(saved);setLocale(saved.interface_locale);
 }
 async function saveAdventure(a:AdventureInput,edit?:Adventure){
  a={...a,instruction_locale:profile?.interface_locale??locale};
  if(!supabase||!validAdventure(a))throw Error();
  let result;
  if(edit){const {target_locale,instruction_locale,goal,goal_detail,daily_minutes}=a;result=await supabase.from('adventures').update({target_locale,instruction_locale,goal,goal_detail,daily_minutes}).eq('id',edit.id).eq('user_id',userId).select().single();}
  else result=await supabase.from('adventures').insert({target_language:a.target_language,target_locale:a.target_locale,instruction_locale:a.instruction_locale,goal:a.goal,goal_detail:a.goal_detail,self_reported_level:a.self_reported_level,daily_minutes:a.daily_minutes}).select().single();
  if(result.error||!result.data)throw result.error??Error();
  const saved=result.data as Adventure;setAdventures(prev=>edit?prev.map(x=>x.id===saved.id?saved:x):[...prev,saved]);select(saved.id);setView(!edit?'memory-consent':'home');
 }
 function select(id:string){setSelected(id);saveDraft('lexorune:active:'+userId,{id});}
 async function leave(){finishOnboardingMusic(0);clearDraft('lexorune:profile-draft:'+userId);clearDraft('lexorune:adventure-draft:'+userId+':new');clearDraft('lexorune:adventure-draft-v2:'+userId+':new');for(const a of adventures){clearDraft('lexorune:adventure-draft:'+userId+':'+a.id);clearDraft('lexorune:adventure-draft-v2:'+userId+':'+a.id);}clearDraft('lexorune:active:'+userId);await onLogout();}
 async function preference(change:Partial<Profile>){if(!profile||!supabase||saving)return;const patch=preferencePatch(change);if(!Object.keys(patch).length)return;if(patch.sound_enabled!==undefined)setSfxEnabled(patch.sound_enabled);setSaving(true);setNotice('');try{const result=await supabase.from('profiles').update(patch).eq('user_id',userId).select().single();if(result.error||!result.data)throw result.error??Error();const saved={...profile,...result.data,interface_locale:normaliseUi(result.data.interface_locale)} as Profile;setProfile(saved);setLocale(saved.interface_locale);}catch{if(patch.sound_enabled!==undefined)setSfxEnabled(profile.sound_enabled);setNotice(t("Não conseguimos salvar a configuração."));}finally{setSaving(false);}}
 async function resetAllData():Promise<boolean>{
  if(!supabase||saving)return false;setSaving(true);setNotice("");
  try{if(typeof indexedDB!=="undefined")await deleteUserCapsules(userId);const r=await supabase.rpc("lexorune_reset_my_data",{p_confirmation:RESET_CONFIRMATION});if(r.error||!Array.isArray(r.data))throw Error();
   const ids=[...new Set([...adventures.map(a=>a.id),...r.data.filter((x:unknown):x is string=>typeof x==="string")])];
   clearResetStorage(userId,ids);markFirstTargetReset(userId);writePendingTarget("");try{localStorage.setItem("lexorune:ui-locale",locale);}catch{}setFirstTarget("");setAdventures([]);setProfile(defaultProfile(userId));setSelected("");setMapMemory(null);setGoalOpen(false);setView("home");
   // Old registration metadata must not preselect a target after reset.
   try{await supabase.auth.updateUser({data:{lexorune_first_target:null}});}catch{}
   // Full reload discards all in-memory review state and stops old sync hooks.
   window.location.replace(window.location.origin+window.location.pathname);return true;
  }catch{setNotice(locale==="en-GB"?"Could not reset your data. Please check your connection and try again.":"Não foi possível zerar os dados. Confira sua conexão e tente novamente.");return false;}finally{setSaving(false);}
 }
 async function updatePassword(password:string):Promise<boolean>{if(!supabase||password.length<12||saving)return false;setSaving(true);setNotice('');try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setNotice(t("Senha atualizada."));return true;}catch{setNotice(t("Não foi possível alterar a senha. Pode ser necessário entrar novamente."));return false;}finally{setSaving(false);}}
 const [settingsSection,setSettingsSection]=useState<SettingsSection>("appearance");
 const ownerSanctuary=sanctuaryAccess({ownerStudio:studioAccess==="allowed",mode:"studio-preview",verifiedFirstRescue:false})==="preview";
 const realSanctuary=sanctuaryAccess({ownerStudio:false,mode:"learner",verifiedFirstRescue:rescueStatus?.key===activeKey&&rescueStatus.verified===true})==="available";
 const sanctuaryNav={onSanctuary:()=>setView("sanctuary"),sanctuaryLocked:!realSanctuary&&!ownerSanctuary};
 const settingsNav=<Nav {...sanctuaryNav} target={active?.target_locale} current="settings" onHome={()=>setView("home")} onMap={()=>setView("map")} onBag={()=>setView("review")} onSettings={()=>setView("settings")}/>;
 const settingsPage=(current:"profile"|"edit"|"integration"|"memory"|"audioadmin",content:ReactNode,mobileNav=false)=><><SettingsSubpage current={current} hasAdventure={!!active} go={v=>setView(v)} onSection={section=>{setSettingsSection(section);setView("settings");}}>{content}</SettingsSubpage>{mobileNav?settingsNav:<div className="desktop-only settings-desktop-nav">{settingsNav}</div>}</>;
 const page=(()=>{
 if(view==="studio")return <DeferredScreen key="studio"><Studio onExit={()=>setView("home")} onLogout={leave} oralBetaAllowed={!!active&&!!profile&&profile.onboarding_complete&&adultMemoryEligible(profile.birth_date)} oralVariant={active?.target_locale}/></DeferredScreen>;
 if(loading||studioAccess==="checking")return <LexoLoading/>;
 if(studioAccess==="unavailable"&&!allowLearnerFallback)return <><h2 id="heading">{locale==="en-GB"?"Could not verify Studio access":"Não foi possível verificar o acesso ao Studio"}</h2><p role="alert">{locale==="en-GB"?"Your sign-in succeeded, but the access check did not. Try again or explicitly continue to the game.":"O login foi concluído, mas a verificação de acesso falhou. Tente novamente ou escolha continuar no jogo."}</p><button onClick={()=>{setStudioAccess("checking");setStudioRetry(x=>x+1);}}>{t("Tentar novamente")}</button><button className="secondary" onClick={()=>setAllowLearnerFallback(true)}>{locale==="en-GB"?"Continue to game":"Continuar para o jogo"}</button><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(error||!profile)return <><h2 id="heading">{t("Não foi possível abrir sua conta")}</h2><p role="alert">{error}</p><button onClick={()=>setRetry(x=>x+1)}>{t("Tentar novamente")}</button><button className="secondary" onClick={leave}>{t("Sair")}</button></>;
 if(!profile.onboarding_complete)return <><StudioEntry allowed={studioAccess==="allowed"} onOpen={()=>setView("studio")}/><ProfileWizard initial={profile} initialTarget={firstTarget||initialTargetAfterReset(userId,initialTarget)} onSave={async (p,target)=>{saveFirstTarget(userId,target);setFirstTarget(target);await saveProfile(p);writePendingTarget("");setView('home');}}/><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(view==='memory-consent'&&active)return <><MemoryConsent eligible={adultMemoryEligible(profile.birth_date)} adventure={active} onDone={()=>{if(introSeen(userId)){setView("map");return;}setOnboardingFade(true);}}/>{onboardingFade&&<div className="onboarding-white-out" aria-hidden="true" style={{animationDuration:ONBOARDING_FADE_MS+"ms"}}/>}</>;
 if(view==='intro'&&active)return <Intro scope={active.id+":"+active.target_locale} variant={active.target_locale as import("./lib/early-island").TargetLocale} onDone={()=>{markIntroSeen(userId);markArrivalSeen(active.id+":"+active.target_locale+":island");introMap.current=false;setMapMemory({key:active.id+":"+active.target_locale,id:"island.greet"});setView('map');}}/>;
 if(view==='profile')return settingsPage("profile",<ProfileEditor initial={profile} onSave={saveProfile} onBack={()=>setView('settings')}/>,true);
 if(view==='new'||adventures.length===0)return <>{studioAccess==="allowed"?<button className="secondary settings-item" onClick={()=>setView("studio")}>Lexorune Studio</button>:null}{notice&&<p role="alert" className="notice">{notice}</p>}<AdventureWizard userId={userId} profile={profile} existing={adventures} firstTarget={firstTarget} onSave={async a=>{await saveAdventure(a);clearFirstTarget(userId);setFirstTarget("");}} onCancel={adventures.length?()=>setView('home'):undefined}/><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(view==='edit'&&active)return settingsPage("edit",<AdventureWizard key={active.id} userId={userId} profile={profile} existing={adventures} initial={active} onSave={a=>saveAdventure(a,active)} onCancel={()=>setView('home')}/>);
 if(active&&capsuleEnd)return <CapsuleInvite adventure={active} profile={profile} slotId={capsuleEnd} onClose={()=>setCapsuleEnd(null)}/>;
 if(active&&realSanctuary&&rescueScene===activeKey&&["home","map","sanctuary"].includes(view))return <DeferredScreen key="official-rescue"><RescueCinematic key={activeKey} variant={active.target_locale as import("./lib/study/core").TargetLocale} kind="rescue" verifiedRescue onDone={()=>{clearRescuePending(activeKey);setRescueScene(null);setCapsuleEnd("island-end");setView("map");}} onVisit={()=>{clearRescuePending(activeKey);setRescueScene(null);setView("sanctuary-live");}}/></DeferredScreen>;
 if(view==='map'&&active)return <AdventureMap profile={profile} {...sanctuaryNav} key={active.id+":"+active.target_locale} startScope="local" onScopeStarted={()=>{introMap.current=false;}} initialFocus={mapMemory?.key===active.id+":"+active.target_locale?mapMemory.id:undefined} advanceFrom={mapMemory?.key===active.id+":"+active.target_locale&&mapMemory.advance?mapMemory.id:undefined} onFocus={id=>setMapMemory({key:active.id+":"+active.target_locale,id})} adventure={active} progress={progress} total={steps.length} progressError={progressError} onContinue={()=>setView('practice')} onPrepare={world=>{setPackWorld(world??"island");setView('worldpack');}} onStudy={id=>{rememberWorldFocus(active.id+":"+active.target_locale,id);setMapMemory({key:active.id+":"+active.target_locale,id});setStudyMinutes(null);setStudyPhase(id);setView('study');}} onHome={()=>setView('home')} onBag={()=>setView('review')} onSettings={()=>setView('settings')} onQuick={()=>setView('quick')} onReview={extra=>{dailyReviewOrigin.current='map';setView(extra?'daily-extra':'daily-review');}}/>;
 if(view==="sanctuary-live"&&active&&realSanctuary)return <DeferredScreen key="sanctuary-live"><SanctuaryLearner key={activeKey} adventure={active} onExit={()=>setView("sanctuary")}/></DeferredScreen>;
 if(view==="sanctuary-preview"&&active&&ownerSanctuary)return <DeferredScreen key="sanctuary-preview"><Studio initialSanctuary initialSanctuaryLocale={active.target_locale} onExit={()=>setView("sanctuary")}/></DeferredScreen>;
 if((view==="sanctuary"||view==="sanctuary-preview"||view==="sanctuary-live")&&active)return <><section className={"sanctuary-entry dashboard-body"+(!realSanctuary&&!ownerSanctuary?" sanctuary-locked-entry":"")}>{!realSanctuary&&!ownerSanctuary&&<div className="sanctuary-blur-bg" aria-hidden="true"/>}<RuneCompanion><h2 id="heading">{sanctuaryName(active.target_locale)}</h2>{realSanctuary?<><p>{locale==="en-GB"?"Your rescued friend is waiting for you.":"Seu amigo resgatado está esperando por você."}</p><button onClick={()=>setView("sanctuary-live")}>{locale==="en-GB"?"Enter":"Entrar"}</button><button type="button" className="text-button" onClick={()=>setRescueScene(activeKey)}>{locale==="en-GB"?"Watch rescue again":"Rever resgate"}</button></>:ownerSanctuary?<><p>{locale==="en-GB"?"Administrator preview. Your real progress will not change.":"Prévia de administrador. Seu progresso real não será alterado."}</p><button onClick={()=>setView("sanctuary-preview")}>{locale==="en-GB"?"Enter":"Entrar"}</button></>:<><p>{locale==="en-GB"?"I've got a surprise for you! The village isn't open yet.":"Tenho uma surpresa para você! A vila ainda não está aberta."}</p><button className="secondary" onClick={()=>setView("home")}>{locale==="en-GB"?"Back to adventure":"Voltar à aventura"}</button></>}</RuneCompanion></section><Nav {...sanctuaryNav} target={active.target_locale} current="sanctuary" onHome={()=>setView("home")} onMap={()=>setView("map")} onBag={()=>setView("review")} onSettings={()=>setView("settings")}/></>;
 if(view==='review'&&active)return <><div className="bag-screen"><Review key={active.id+":"+active.target_locale} adventure={active} profile={profile} onMap={()=>setView("map")} onSanctuary={()=>setView("sanctuary")} verifiedRescue={rescueStatus?.key===activeKey?rescueStatus.verified:null}/></div><Nav {...sanctuaryNav} target={active.target_locale} current="bag" onHome={()=>setView('home')} onMap={()=>setView('map')} onBag={()=>{}} onSettings={()=>setView('settings')}/></>;
 if(view==='whatslexo'&&active&&studioAccess==="allowed")return <DeferredScreen key="whatslexo"><WhatsLexo key={active.id+":"+active.target_locale} adventure={active} onExit={()=>setView('home')}/></DeferredScreen>;
 if(view==='conversation'&&active&&studioAccess==="allowed")return <DeferredScreen key="whatslexo"><WhatsLexo adventure={active} onExit={()=>setView('home')}/></DeferredScreen>;
 if(view==='worldpack'&&active)return <TeachingPack key={active.id+":"+active.target_locale+":"+packWorld} world={packWorld} adventure={active} owner={studioAccess==="allowed"} onExit={()=>setView('home')} onEnter={()=>setView('map')}/>;
 if(view==='study'&&active){const study=<IslandStudy oralBetaAllowed={adultMemoryEligible(profile.birth_date)} owner={studioAccess==="allowed"} key={active.id+":"+active.target_locale+":"+studyPhase} adventure={active} phaseId={studyPhase} onFirstLesson={introduceDailyGoal} onReviewPhase={id=>{setStudyPhase(id);}} minutes={studyMinutes??active.daily_minutes} preferredAi={profile.preferred_ai} knownLanguages={profile.known_languages} onExit={()=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase});setView('map');}} onAdvance={()=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase,advance:true});setView('map');}} onFinish={approvedNow=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase,advance:approvedNow});setView('home');}}/>;const scene=phaseScenes[studyPhase];return scene?<div className="phase-scene" style={{"--scene-light":`url(${scene.light})`,"--scene-dark":`url(${scene.dark})`,"--scene-light-base":scene.lightBase,"--scene-dark-base":scene.darkBase} as CSSProperties}><SceneStage key={studyPhase} phaseId={studyPhase}>{study}</SceneStage></div>:study;}
 if(view==='personalise'&&active)return <TeachingPack adventure={active} owner={studioAccess==="allowed"} onExit={()=>setView('home')} onEnter={()=>setView('map')}/>;
 if(view==='practice'&&active)return <Practice key={active.id} adventure={active} onMission={studioAccess==="allowed"?()=>setView('whatslexo'):undefined} onPersonalise={()=>{setPackWorld("island");setView('worldpack');}} onExit={()=>setView('home')}/>;
 if((view==='quick'||view==='daily-review'||view==='daily-extra')&&active)return <LessonReview key={active.id+":"+active.target_locale+":"+view} adventure={active} minutes={view==='quick'?5:active.daily_minutes} quick={view==='quick'} automatic={view==='daily-review'} onDone={()=>setView(view==='quick'?'map':dailyReviewOrigin.current)} onExit={()=>setView(view==='quick'?'home':dailyReviewOrigin.current)}/>;
 if(view==='daily'&&active)return <DailyStudy key={active.id} adventure={active} onStudy={(id,minutes)=>{rememberWorldFocus(active.id+":"+active.target_locale,id);setStudyMinutes(minutes);setStudyPhase(id);setView('study');}} onPack={()=>{setPackWorld("island");setView('worldpack');}} onExit={()=>setView('home')}/>;
 if(view==='guardian-beta'&&active&&adultMemoryEligible(profile.birth_date))return <DeferredScreen key="guardian-beta"><GuardianAudioBeta initialVariant={active.target_locale} owner={studioAccess==="allowed"} onExit={()=>setView('settings')}/></DeferredScreen>;
 if(view==='commands'&&active)return <CommandPractice key={active.id} adventure={active} onExit={()=>setView('settings')}/>;
 if(view==='memory'&&active)return settingsPage("memory",<LearningMemory eligible={adultMemoryEligible(profile.birth_date)} key={active.id} adventure={active} onExit={()=>setView('settings')}/>);
 if(view==='integration'&&active&&studioAccess==="allowed")return settingsPage("integration",<ExchangePreferences key={active.id} adventure={active} onExit={()=>setView('settings')}/>);
 if(view==='audioadmin')return settingsPage("audioadmin",<DeferredScreen key="audioadmin"><AudioAdmin onExit={()=>{setSettingsSection("audio");setView('settings');}} onVoices={()=>setView("studio")}/></DeferredScreen>);
 if(view==='settings')return <><SettingsView guardianBetaAllowed={!!active&&adultMemoryEligible(profile.birth_date)} studioAllowed={studioAccess==="allowed"} initialSection={settingsSection} profile={profile} hasAdventure={!!active} saving={saving} notice={notice} go={v=>setView(v)} onPreference={c=>{void preference(c);}} onPassword={updatePassword} onReset={resetAllData}/><Nav {...sanctuaryNav} target={active?.target_locale} current="settings" onHome={()=>setView('home')} onMap={()=>setView('map')} onBag={()=>setView('review')} onSettings={()=>{}}/></>;
 return active?<AdventureHome {...sanctuaryNav} dailyGuide={guideVisible} owner={studioAccess==="allowed"} onChat={()=>setView("whatslexo")} openingSound={studioAccess==="ordinary"&&!loading&&!error} key={active.id+":"+active.target_locale} profile={profile} adventure={active} progress={progress} total={steps.length} progressError={progressError} onContinue={()=>{if(guideVisible){setDailyGuideScope('');setStudyMinutes(null);setView('study');return;}if(!mapMemory?.advance)setMapMemory(null);setView('map');}} onQuick={()=>setView('quick')} onReview={extra=>{dailyReviewOrigin.current='home';setDailyGuideScope('');setView(extra?'daily-extra':'daily-review');}} onLegacy={()=>setView('practice')} onMap={()=>setView('map')} onBag={()=>setView('review')} onSettings={()=>setView('settings')}/>:null;
 })();
 return <BackHistoryContext.Provider value={backHistory}><LearnerVoiceProvider name={profile?.display_name}>{profile?.onboarding_complete&&!loading&&!error&&studioAccess!=="checking"&&(studioAccess!=="unavailable"||allowLearnerFallback)&&<AccountMenu showSilent={["home","map","sanctuary","review"].includes(view)} adventures={adventures} activeId={active?.id} onSelect={id=>{select(id);setView('home');}} onNew={()=>setView('new')} onStudio={studioAccess==="allowed"?()=>setView('studio'):undefined} onSettings={active&&["home","map","review","sanctuary","settings","profile","edit","memory","integration","audioadmin","studio"].includes(view)?()=>setView("settings"):undefined} settingsCurrent={["settings","profile","edit","memory","integration","audioadmin"].includes(view)} onLogout={()=>{void leave();}}/>}<Suspense fallback={<LexoLoading/>}>{page}</Suspense>{view==='home'&&profile?.onboarding_complete&&active&&!loading&&!error&&!goalOpen&&!guideVisible&&<ReleaseNotice key={userId} userId={userId}/>} {view==='home'&&profile?.onboarding_complete&&active&&!loading&&!error&&!goalOpen&&!guideVisible&&<ShopUnlockNotice key={activeKey} adventureId={active.id} locale={active.target_locale} unlocked={shopAvailable?.ids??[]} ready={shopAvailable?.key===activeKey&&realSanctuary} onGoSanctuary={realSanctuary?()=>setView("sanctuary"):undefined}/>} {goalOpen&&active&&<DailyGoal adventure={active} state={daily} onContinue={()=>{setGoalOpen(false);setView("map");}} onStop={()=>{setGoalOpen(false);setView("home");}}/>}</LearnerVoiceProvider></BackHistoryContext.Provider>;
}
