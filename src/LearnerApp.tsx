import {adultMemoryEligible} from "./lib/personal-memory";
import {MemoryConsent} from "./MemoryConsent";
import {useLearnerOpening} from "./lib/use-learner-opening";
import {LearnerVoiceProvider} from "./LearnerVoice";
import {addressLearner} from "./lib/learner-voice";
import {clearResetStorage,RESET_CONFIRMATION} from "./lib/reset-data";
import {DailyGoal} from "./DailyGoal";
import {LessonReview} from "./LessonReview";
import {useDailyState,useJourneySync} from "./lib/use-daily-journey";
import {claimDailyCelebration} from "./lib/journey-sync";
import {dailyGoalReached,changeDaily} from "./lib/daily-journey";
import {setSfxEnabled,setAudioScene,finishOnboardingMusic,ONBOARDING_FADE_MS} from "./lib/sfx";
import {usePageSwipe} from "./lib/use-page-swipe";
import {lazy,useEffect,useRef,useState} from "react";
import type {ReactNode,CSSProperties} from "react";
import {supabase} from "./lib/supabase";
import {Practice} from "./Practice";
import {TargetDisplay} from "./TargetDisplay";
import {CountrySelect} from "./CountrySelect";
import {AdventureHome,AdventureMap,Nav} from "./AdventureView";
import {RuneCompanion} from "./RuneCompanion";
import {Intro,introSeen,markIntroSeen} from "./Intro";
import {markArrivalSeen} from "./WorldArrival";
import {rememberWorldFocus} from "./lib/world-focus";
import {AccountMenu} from "./AccountMenu";
import {validSnapshot,steps} from "./lib/practice";
import {resolveAccountLocale} from "./lib/locale";
import {countryCode} from "./lib/countries";
import {Review} from "./Review";
import {Mission} from "./Mission";
import {TeachingPack} from "./TeachingPack";
import {IslandStudy} from "./IslandStudy";
import {phaseScenes} from "./lib/phase-scenes";
import {SceneStage} from "./SceneIntro";
import {ExchangePreferences} from "./ExchangePreferences";
import {LearningMemory} from "./LearningMemory";
import {StudioEntry} from "./StudioEntry";
import {DeferredScreen} from "./DeferredScreen";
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
import {languages,goals,levels,targets,selectableTargets,uiFlag,nativeChoices,defaultProfile,defaultAdventure,langLabel,chooseTarget,validAdventure,validProfile,validBirthDate,readDraft,saveDraft,clearDraft,upgradeFirstProfileDraft,firstTargetKey,validFirstTarget,adventureWizardOrder,prepareAdventureDraft,suggestNativeLanguage,editableProfile,preferencePatch} from "./lib/onboarding";
import type {Profile,Adventure,AdventureInput,FirstProfileDraft,AdventureDraft} from "./lib/onboarding";
// Admin-only screens load only when selected, not by normal lessons or account menus.
const Studio=lazy(()=>import("./Studio").then(m=>({default:m.Studio})));
const AudioAdmin=lazy(()=>import("./AudioAdmin").then(m=>({default:m.AudioAdmin})));
type Pair=readonly [string,string];
function Choices({items,value,onChange}:{items:readonly Pair[];value:string;onChange:(value:string)=>void}){
 const {t}=useUi();
 return <div className="choices" role="group">{items.map(([v,label])=><button type="button" className={'choice '+(v===value?'selected':'')} aria-pressed={v===value} key={v} onClick={()=>onChange(v)}>{t(label)}</button>)}</div>;
}
function Wizard({step,total,title,lexo,lexoKey,face,children,canNext,busy,lastLabel,onNext,onBack,notice}:{step:number;total:number;title:string;lexo?:string;lexoKey?:string;face?:string;children:ReactNode;canNext:boolean;busy:boolean;lastLabel:string;onNext:()=>void;onBack:()=>void;notice:string}){
 const {t}=useUi();
 return <div className="wizard"><div className="progress-label"><span>{t("Passo")} {step+1} {t("de")} {total}</span><progress max={total} value={step+1}/></div>{lexo&&<RuneCompanion key={lexoKey} face={face} say={lexo} type={{key:lexoKey,speed:30}}/>}<h2 id="heading">{title}</h2><div className="step-body">{children}</div>{notice&&<p role="alert" className="notice">{notice}</p>}<button className="wizard-next" disabled={!canNext||busy} onClick={onNext}>{busy?t("Salvando…"):step===total-1?lastLabel:t("Continuar")}</button>{step>0&&<button className="secondary" disabled={busy} onClick={onBack}>{t("Voltar")}</button>}</div>;
}
function ProfileWizard({initial,initialTarget,onSave,onCancel}:{initial:Profile;initialTarget?:string;onSave:(p:Profile,firstTarget:string)=>Promise<void>;onCancel?:()=>void}){
 const {t,setLocale,locale}=useUi();
 const key='lexorune:profile-draft:'+initial.user_id;
 const [draft,setDraft]=useState(()=>{const d=upgradeFirstProfileDraft(readDraft<FirstProfileDraft>(key,{profile:initial,step:0}),initial);return !validFirstTarget(d.firstTarget)&&validFirstTarget(initialTarget)?{...d,firstTarget:initialTarget}:d;});
 const p={...initial,...draft.profile,user_id:initial.user_id,theme:initial.theme,interface_locale:normaliseUi(draft.profile.interface_locale??initial.interface_locale)};
 const step=Math.max(0,Math.min(5,Number(draft.step)||0));
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{saveDraft(key,{...draft,profile:p,step});},[key,draft]); // draft only, no passwords or tokens
 useEffect(()=>{setLocale(p.interface_locale);},[p.interface_locale]);
 const set=(change:Partial<Profile>)=>setDraft({...draft,profile:{...p,...change},step});
 const chooseLocale=(value:UiLocale)=>{setDraft({...draft,profile:{...p,interface_locale:value},step,localeChosen:true});setLocale(value);};
 const titles=[t("Como podemos chamar você?"),t("Qual será o idioma da interface?"),t("De onde você vem?"),t("Qual idioma quer aprender?"),t("Que outros idiomas você conhece?"),t("Qual IA prefere usar?")];
 async function next(){if(step===0&&!validBirthDate(p.birth_date))return;if(step===1&&!draft.localeChosen)return;if(step===3&&!validFirstTarget(draft.firstTarget))return;if(step<5){setDraft({...draft,profile:p,step:step+1});return;}if(!validProfile(p)||!validFirstTarget(draft.firstTarget))return;setBusy(true);setNotice('');try{await onSave({...p,display_name:p.display_name.trim(),origin_country:p.origin_country.trim(),residence_country:p.residence_country.trim(),onboarding_complete:true},draft.firstTarget);clearDraft(key);}catch{setNotice(t("Não conseguimos salvar. Tente novamente."));}finally{setBusy(false);}}
 const lines=[t("Oi! Eu sou o Lexo. Vou te ajudar a montar sua aventura. Leva um minuto."),t("Escolha o idioma dos menus e das explicações."),t("Conta de onde você é. Assim ajusto sotaque e exemplos."),t("Qual idioma vamos explorar primeiro?"),t("Marque o que você já sabe. Pode pular."),locale==="en-GB"?"Choose the AI you feel most comfortable using. It can help personalise your adventure. No connection is needed, and you can change it later.":"Escolha a IA com que você tem mais familiaridade. Ela pode personalizar sua aventura. Não precisa conectar nada e você pode mudar depois."];
 return <><Wizard step={step} total={6} title={titles[step]} lexo={addressLearner(lines[step],p.display_name,step===1||step===5)} lexoKey={"wiz-profile:"+step} face={step===0?"excited":step===4?"thinking":undefined} canNext={step===0?Boolean(p.display_name.trim())&&validBirthDate(p.birth_date):step===1?Boolean(draft.localeChosen):step===2?Boolean(p.origin_country.trim()||p.residence_country.trim())&&!(nativeChoices(countryCode(p.origin_country)).length>1&&p.native_language==="other"):step===3?validFirstTarget(draft.firstTarget):step===5?validProfile(p)&&Boolean(draft.localeChosen)&&validFirstTarget(draft.firstTarget):true} busy={busy} lastLabel={t("Salvar perfil")} onNext={next} onBack={()=>setDraft({...draft,profile:p,step:step-1})} notice={notice}>
 {step===0&&<><input aria-label={t("Seu nome")} maxLength={80} autoComplete="nickname" value={p.display_name} onChange={e=>set({display_name:e.target.value})} placeholder={t("Seu nome ou apelido")}/><label htmlFor="birth-date">{p.interface_locale==="en-GB"?"Date of birth (optional)":"Data de nascimento (opcional)"}</label><input id="birth-date" type="date" autoComplete="bday" min="1900-01-01" value={p.birth_date??""} onChange={e=>set({birth_date:e.target.value||null})}/><small className="hint">{p.interface_locale==="en-GB"?"For Lexo’s birthday wishes. Not shared with external AI.":"Para o Lexo lembrar do seu aniversário. Não é enviada à IA externa."}</small></>}
 {step===1&&<><p className="hint">{t("Este idioma será usado nos menus, botões e explicações das aulas. Não é o idioma que você vai aprender. Você escolherá o idioma de estudo depois.")}</p><div className="choices" role="group" aria-label={t("Idioma da interface")}><button type="button" lang="pt-BR" className={"choice "+(draft.localeChosen&&p.interface_locale==="pt-BR"?"selected":"")} aria-pressed={!!draft.localeChosen&&p.interface_locale==="pt-BR"} onClick={()=>chooseLocale("pt-BR")}>Português</button><button type="button" lang="en-GB" className={"choice "+(draft.localeChosen&&p.interface_locale==="en-GB"?"selected":"")} aria-pressed={!!draft.localeChosen&&p.interface_locale==="en-GB"} onClick={()=>chooseLocale("en-GB")}>English</button></div><p className="hint">{t("Você poderá mudar essa opção nas configurações.")}</p></>}
 {step===2&&<div className="fields"><label htmlFor="origin">{t("País de origem")}</label><CountrySelect id="origin" value={p.origin_country} onChange={v=>{set({origin_country:v,native_language:suggestNativeLanguage(countryCode(v))});}}/><NativeAsk origin={p.origin_country} native={p.native_language} onChange={v=>set({native_language:v})}/><label htmlFor="residence">{t("Onde mora hoje?")}</label><CountrySelect id="residence" value={p.residence_country} onChange={v=>set({residence_country:v})}/><p className="hint">{t("Informe pelo menos um país.")}</p></div>}
 {step===3&&<div className="choices" role="group" aria-label={t("Qual idioma quer aprender?")}>{targets.map(([v])=><button type="button" className={"choice target-choice "+(v===draft.firstTarget?"selected":"")} aria-pressed={v===draft.firstTarget} disabled={!validFirstTarget(v)} key={v} onClick={()=>setDraft({...draft,profile:p,firstTarget:v,step})}><TargetDisplay code={v}/>{!validFirstTarget(v)&&<small> · {t("Em breve")}</small>}</button>)}</div>}
 {step===4&&<><p className="hint">{t("Selecione os idiomas que já consegue usar e o nível. Pode pular.")}</p><KnownLanguages value={p.known_languages} native={p.native_language} exclude={draft.firstTarget?.split("-")[0]} onChange={v=>set({known_languages:v})}/></>}
 {step===5&&<Choices items={[['chatgpt','ChatGPT'],['claude','Claude'],['gemini','Gemini'],['other',t("Outra IA")]]} value={p.preferred_ai} onChange={v=>set({preferred_ai:v as Profile['preferred_ai']})}/>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);setLocale(initial.interface_locale);onCancel();}}>{t("Cancelar")}</button>}</>;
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
 const lines=[t("Qual idioma vamos explorar primeiro?"),t("Me conta o seu motivo. Assim escolho situações úteis."),locale==="en-GB"?"Tell me what you know. The challenges help find your starting point.":"Conte o que já sabe. Os desafios ajudam a encontrar seu ponto de partida.",t("Pouco por dia já funciona. Escolha o que cabe na sua rotina."),t("Tudo pronto. Vamos conhecer Lexoland?")];
 return <><Wizard step={step} total={order.length} title={titles[sp]} lexo={initial?undefined:lines[sp]} lexoKey={"wiz-adv:"+sp} face={sp===2?"thinking":sp===4?"excited":undefined} canNext={can} busy={busy} lastLabel={initial?t("Salvar alterações"):t("Criar aventura")} onNext={next} onBack={()=>setDraft({input:a,step:step-1,firstTarget:seed})} notice={notice}>
 {sp===0&&<><div className="choices" role="group" aria-label={t("Qual idioma quer aprender?")}>{available.map(([v])=><button type="button" className={"choice target-choice "+(v===a.target_locale?"selected":"")} aria-pressed={v===a.target_locale} disabled={!usable(v)} key={v} onClick={()=>setDraft({input:chooseTarget(a,v),step})}><TargetDisplay code={v}/>{!usable(v)&&<small> · {t("Em breve")}</small>}</button>)}</div></>}
 {sp===1&&<><Choices items={goals} value={a.goal} onChange={v=>set({goal:v})}/><label htmlFor="goal-detail">{t("Algo específico? (opcional)")}</label><textarea id="goal-detail" maxLength={240} placeholder={t("Ex.: trabalhar em um hotel")} value={a.goal_detail} onChange={e=>set({goal_detail:e.target.value})}/></>}
 {sp===2&&(initial?<><p>{t(levels.find(x=>x[0]===a.self_reported_level)?.[1]??'')}</p><p className="hint">{t("Seu nível será ajustado pelas avaliações, não por este formulário.")}</p></>:<><Choices items={levels} value={a.self_reported_level} onChange={v=>set({self_reported_level:v})}/><p className="hint">{t("Esta resposta não desbloqueia fases automaticamente.")}</p></>)}
 {sp===3&&<><Choices items={[['15',t("15 minutos")],['30',t("30 minutos")]]} value={String(a.daily_minutes)} onChange={v=>set({daily_minutes:v==='30'?30:15})}/><p className="hint">{t("Quando tiver pouco tempo, haverá a missão de 5 minutos.")}</p></>}
 {sp===4&&<dl className="summary"><dt>{t("Idioma que você vai aprender")}</dt><dd><TargetDisplay code={a.target_locale}/></dd><dt>{t("Interface e explicações")}</dt><dd><span aria-hidden="true">{uiFlag(a.instruction_locale)}</span> {t(langLabel(a.instruction_locale))}</dd><dt>{t("Objetivo")}</dt><dd>{t(goals.find(x=>x[0]===a.goal)?.[1]??'')}{a.goal_detail&&' · '+a.goal_detail}</dd><dt>{t("Estudo diário")}</dt><dd>{a.daily_minutes} min</dd></dl>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);onCancel();}}>{t("Cancelar")}</button>}</>;
}
export function LearnerApp({userId,onLogout,requestedLocale,onLocaleApplied,initialTarget}:{userId:string;initialTarget?:string;onLogout:()=>Promise<void>;requestedLocale:UiLocale|null;onLocaleApplied:()=>void}){
 const {locale,setLocale,t}=useUi();
 const [profile,setProfile]=useState<Profile|null>(null),[adventures,setAdventures]=useState<Adventure[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[view,setView]=useState<'home'|'profile'|'new'|'edit'|'settings'|'practice'|'conversation'|'personalise'|'worldpack'|'study'|'review'|'map'|'integration'|'memory'|'daily'|'daily-review'|'daily-extra'|'quick'|'commands'|'audioadmin'|'studio'|'intro'|'memory-consent'>(()=>new URLSearchParams(window.location.search).has('studio')?'studio':new URLSearchParams(window.location.search).has('drive_return')?'integration':'home'),[retry,setRetry]=useState(0),[saving,setSaving]=useState(false),[password,setPassword]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{const u=new URL(window.location.href);if(u.searchParams.has("drive_return")||u.searchParams.has("studio")){u.searchParams.delete("drive_return");u.searchParams.delete("studio");window.history.replaceState(window.history.state,"",u.href);}},[]);
 const [firstTarget,setFirstTarget]=useState(()=>readDraft(firstTargetKey(userId),{target:""}).target);
 const [studioAccess,setStudioAccess]=useState<"checking"|"allowed"|"ordinary"|"unavailable">("checking");
 const [studioRetry,setStudioRetry]=useState(0),[allowLearnerFallback,setAllowLearnerFallback]=useState(false);
 useEffect(()=>{let alive=true;setStudioAccess("checking");const timeout=setTimeout(()=>{if(alive)setStudioAccess(x=>x==="checking"?"unavailable":x);},8000);void checkStudioAccess().then(access=>{if(!alive)return;clearTimeout(timeout);setStudioAccess(access);if(access==="allowed")setView(v=>v==="home"?"studio":v);});return()=>{alive=false;clearTimeout(timeout);};},[userId,studioRetry]);
 const [packWorld,setPackWorld]=useState<"island"|"village">("island");
 const [studyPhase,setStudyPhase]=useState("island.greet"),[studyMinutes,setStudyMinutes]=useState<5|15|30|null>(null);
 const [mapMemory,setMapMemory]=useState<{key:string;id:string;advance?:boolean}|null>(null),introMap=useRef(false); // depois da abertura, o mapa começa em Lexoland, onde a câmera parou
 const [selected,setSelected]=useState(()=>readDraft('lexorune:active:'+userId,{id:''}).id);
 const active=adventures.find(a=>a.id===selected)??adventures[0];
 const daily=useDailyState(active),[goalOpen,setGoalOpen]=useState(false),goalScope=useRef(""),claiming=useRef(false);
 useJourneySync(active,view);
 const activeKey=active?active.id+":"+active.target_locale:"";
 useEffect(()=>{if(goalScope.current!==activeKey){goalScope.current=activeKey;setGoalOpen(false);}},[activeKey]);
 useEffect(()=>{if(!active||!profile?.onboarding_complete||loading||error||!["home","map"].includes(view)||daily.celebrated||!dailyGoalReached(daily,active.daily_minutes))return;if(claiming.current)return;claiming.current=true;const scope=activeKey;void claimDailyCelebration(active,active.daily_minutes).then(ok=>{if(ok&&goalScope.current===scope)setGoalOpen(true);}).catch(()=>{}).finally(()=>{claiming.current=false;});},[activeKey,active?.daily_minutes,daily,view,loading,error,profile?.onboarding_complete]);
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
 useLearnerOpening(studioAccess==="ordinary"&&!loading&&!error&&!!profile&&view!=="studio"&&view!=="audioadmin"&&(!profile.onboarding_complete||view==="new"||adventures.length===0));
 const [onboardingFade,setOnboardingFade]=useState(false);
 const firstJourneyMusic=!!profile&&!loading&&!error&&(studioAccess==="ordinary"||studioAccess==="allowed"||studioAccess==="unavailable"&&allowLearnerFallback)&&view!=="studio"&&view!=="audioadmin"&&!introSeen(userId)&&(adventures.length===0||adventures.length===1&&view==="memory-consent");
 useEffect(()=>{if(firstJourneyMusic){if(!onboardingFade)setAudioScene("onboarding");return;}if(view!=="map")setAudioScene(view==="intro"?"world":view==="study"||view==="practice"||view==="quick"||view==="daily-review"||view==="daily-extra"?"archipelago":"silent");},[view,firstJourneyMusic,onboardingFade]);
 useEffect(()=>{
  if(!onboardingFade)return;
  if(view!=="memory-consent"){setOnboardingFade(false);return;}
  const duration=matchMedia("(prefers-reduced-motion: reduce)").matches?0:ONBOARDING_FADE_MS;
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
 async function changeInterface(v:UiLocale){if(!profile||saving||v===profile.interface_locale)return;await preference({interface_locale:v});}
 async function resetAllData():Promise<boolean>{
  if(!supabase||saving)return false;setSaving(true);setNotice("");
  try{const r=await supabase.rpc("lexorune_reset_my_data",{p_confirmation:RESET_CONFIRMATION});if(r.error||!Array.isArray(r.data))throw Error();
   const ids=[...new Set([...adventures.map(a=>a.id),...r.data.filter((x:unknown):x is string=>typeof x==="string")])];
   clearResetStorage(userId,ids);setFirstTarget("");setAdventures([]);setProfile(defaultProfile(userId));setSelected("");setMapMemory(null);setGoalOpen(false);setView("home");
   // Full reload discards all in-memory review state and stops old sync hooks.
   window.location.replace(window.location.origin+window.location.pathname);return true;
  }catch{setNotice(locale==="en-GB"?"Could not reset your data. Please check your connection and try again.":"Não foi possível zerar os dados. Confira sua conexão e tente novamente.");return false;}finally{setSaving(false);}
 }
 async function updatePassword(password:string):Promise<boolean>{if(!supabase||password.length<12||saving)return false;setSaving(true);setNotice('');try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setNotice(t("Senha atualizada."));return true;}catch{setNotice(t("Não foi possível alterar a senha. Pode ser necessário entrar novamente."));return false;}finally{setSaving(false);}}
 const [settingsSection,setSettingsSection]=useState<SettingsSection>("appearance");
 const settingsNav=<Nav target={active?.target_locale} current="settings" onHome={()=>setView("home")} onMap={()=>setView("map")} onBag={()=>setView("review")} onSettings={()=>setView("settings")}/>;
 const settingsPage=(current:"profile"|"edit"|"integration"|"memory"|"audioadmin",content:ReactNode,mobileNav=false)=><><SettingsSubpage current={current} hasAdventure={!!active} go={v=>setView(v)} onSection={section=>{setSettingsSection(section);setView("settings");}}>{content}</SettingsSubpage>{mobileNav?settingsNav:<div className="desktop-only settings-desktop-nav">{settingsNav}</div>}</>;
 const page=(()=>{
 if(view==="studio")return <DeferredScreen key="studio"><Studio onExit={()=>setView("home")} onLogout={leave}/></DeferredScreen>;
 if(loading||studioAccess==="checking")return <div className="app-splash"><img className="splash-logo" src="/icon.svg" alt=""/><img className="splash-lexo" src="/mascot/lexo-head-happy.webp" alt=""/><h2 id="heading" role="status">{t("Abrindo sua aventura…")}</h2></div>;
 if(studioAccess==="unavailable"&&!allowLearnerFallback)return <><h2 id="heading">{locale==="en-GB"?"Could not verify Studio access":"Não foi possível verificar o acesso ao Studio"}</h2><p role="alert">{locale==="en-GB"?"Your sign-in succeeded, but the access check did not. Try again or explicitly continue to the game.":"O login foi concluído, mas a verificação de acesso falhou. Tente novamente ou escolha continuar no jogo."}</p><button onClick={()=>{setStudioAccess("checking");setStudioRetry(x=>x+1);}}>{t("Tentar novamente")}</button><button className="secondary" onClick={()=>setAllowLearnerFallback(true)}>{locale==="en-GB"?"Continue to game":"Continuar para o jogo"}</button><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(error||!profile)return <><h2 id="heading">{t("Não foi possível abrir sua conta")}</h2><p role="alert">{error}</p><button onClick={()=>setRetry(x=>x+1)}>{t("Tentar novamente")}</button><button className="secondary" onClick={leave}>{t("Sair")}</button></>;
 if(!profile.onboarding_complete)return <>{studioAccess==="allowed"?<button className="secondary settings-item" onClick={()=>setView("studio")}>Lexorune Studio</button>:<StudioEntry onOpen={()=>setView('studio')}/> }<ProfileWizard initial={profile} initialTarget={initialTarget} onSave={async (p,target)=>{saveDraft(firstTargetKey(userId),{target});setFirstTarget(target);await saveProfile(p);setView('home');}}/><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(view==='memory-consent'&&active)return <><MemoryConsent eligible={adultMemoryEligible(profile.birth_date)} adventure={active} onDone={()=>{if(introSeen(userId)){setView("map");return;}setOnboardingFade(true);}}/>{onboardingFade&&<div className="onboarding-white-out" aria-hidden="true" style={{animationDuration:ONBOARDING_FADE_MS+"ms"}}/>}</>;
 if(view==='intro'&&active)return <Intro scope={active.id+":"+active.target_locale} variant={active.target_locale as import("./lib/early-island").TargetLocale} onDone={()=>{markIntroSeen(userId);markArrivalSeen(active.id+":"+active.target_locale+":island");introMap.current=false;setMapMemory({key:active.id+":"+active.target_locale,id:"island.greet"});setView('map');}}/>;
 if(view==='profile')return settingsPage("profile",<ProfileEditor initial={profile} onSave={saveProfile} onBack={()=>setView('settings')}/>,true);
 if(view==='new'||adventures.length===0)return <>{studioAccess==="allowed"?<button className="secondary settings-item" onClick={()=>setView("studio")}>Lexorune Studio</button>:null}<div className="locale-control"><label htmlFor="adventure-ui-language">{t("Idioma da interface e das explicações")}</label><select id="adventure-ui-language" value={profile.interface_locale} disabled={saving} onChange={e=>changeInterface(e.target.value as UiLocale)}><option lang="pt-BR" value="pt-BR">Português</option><option lang="en-GB" value="en-GB">English</option></select><small>{t("Não é o idioma que você vai aprender.")}</small></div>{notice&&<p role="alert" className="notice">{notice}</p>}<AdventureWizard userId={userId} profile={profile} existing={adventures} firstTarget={firstTarget} onSave={async a=>{await saveAdventure(a);clearDraft(firstTargetKey(userId));setFirstTarget("");}} onCancel={adventures.length?()=>setView('home'):undefined}/><button className="text-button" onClick={leave}>{t("Sair")}</button></>;
 if(view==='edit'&&active)return settingsPage("edit",<AdventureWizard key={active.id} userId={userId} profile={profile} existing={adventures} initial={active} onSave={a=>saveAdventure(a,active)} onCancel={()=>setView('home')}/>);
 if(view==='map'&&active)return <AdventureMap key={active.id+":"+active.target_locale} startScope="local" onScopeStarted={()=>{introMap.current=false;}} initialFocus={mapMemory?.key===active.id+":"+active.target_locale?mapMemory.id:undefined} advanceFrom={mapMemory?.key===active.id+":"+active.target_locale&&mapMemory.advance?mapMemory.id:undefined} onFocus={id=>setMapMemory({key:active.id+":"+active.target_locale,id})} adventure={active} progress={progress} total={steps.length} progressError={progressError} onContinue={()=>setView('practice')} onPrepare={world=>{setPackWorld(world??"island");setView('worldpack');}} onStudy={id=>{rememberWorldFocus(active.id+":"+active.target_locale,id);setMapMemory({key:active.id+":"+active.target_locale,id});setStudyMinutes(null);setStudyPhase(id);setView('study');}} onHome={()=>setView('home')} onBag={()=>setView('review')} onSettings={()=>setView('settings')} onQuick={()=>setView('quick')} onReview={extra=>setView(extra?'daily-extra':'daily-review')}/>;
 if(view==='review'&&active)return <><div className="bag-screen"><Review key={active.id} adventure={active} onMap={()=>setView("map")}/></div><Nav target={active.target_locale} current="bag" onHome={()=>setView('home')} onMap={()=>setView('map')} onBag={()=>{}} onSettings={()=>setView('settings')}/></>;
 if(view==='conversation'&&active)return <Mission key={active.id+":conversation"} adventure={active} kind="conversation_report" preferredAi={profile.preferred_ai} onExit={()=>setView('home')}/>;
 if(view==='worldpack'&&active)return <TeachingPack key={active.id+":"+active.target_locale+":"+packWorld} world={packWorld} adventure={active} preferredAi={profile.preferred_ai} knownLanguages={profile.known_languages} onExit={()=>setView('home')} onEnter={()=>setView('map')}/>;
 if(view==='study'&&active){const study=<IslandStudy key={active.id+":"+active.target_locale+":"+studyPhase} adventure={active} phaseId={studyPhase} minutes={studyMinutes??active.daily_minutes} preferredAi={profile.preferred_ai} knownLanguages={profile.known_languages} onExit={()=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase});setView('map');}} onAdvance={()=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase,advance:true});setView('map');}} onFinish={approvedNow=>{setMapMemory({key:active.id+":"+active.target_locale,id:studyPhase,advance:approvedNow});setView('home');}}/>;const scene=phaseScenes[studyPhase];return scene?<div className="phase-scene" style={{"--scene-light":`url(${scene.light})`,"--scene-dark":`url(${scene.dark})`,"--scene-light-base":scene.lightBase,"--scene-dark-base":scene.darkBase} as CSSProperties}><SceneStage key={studyPhase} phaseId={studyPhase}>{study}</SceneStage></div>:study;}
 if(view==='personalise'&&active)return <Mission key={active.id+":plan"} adventure={active} kind="lesson_pack" preferredAi={profile.preferred_ai} onExit={()=>setView('home')}/>;
 if(view==='practice'&&active)return <Practice key={active.id} adventure={active} onMission={()=>setView('conversation')} onPersonalise={()=>{setPackWorld("island");setView('worldpack');}} onExit={()=>setView('home')}/>;
 if((view==='quick'||view==='daily-review'||view==='daily-extra')&&active)return <LessonReview key={active.id+":"+active.target_locale+":"+view} adventure={active} minutes={view==='quick'?5:active.daily_minutes} quick={view==='quick'} automatic={view==='daily-review'} onDone={()=>setView('map')} onExit={()=>setView('home')}/>;
 if(view==='daily'&&active)return <DailyStudy key={active.id} adventure={active} onStudy={(id,minutes)=>{rememberWorldFocus(active.id+":"+active.target_locale,id);setStudyMinutes(minutes);setStudyPhase(id);setView('study');}} onPack={()=>{setPackWorld("island");setView('worldpack');}} onExit={()=>setView('home')}/>;
 if(view==='commands'&&active)return <CommandPractice key={active.id} adventure={active} onExit={()=>setView('settings')}/>;
 if(view==='memory'&&active)return settingsPage("memory",<LearningMemory eligible={adultMemoryEligible(profile.birth_date)} key={active.id} adventure={active} onExit={()=>setView('settings')}/>);
 if(view==='integration'&&active)return settingsPage("integration",<ExchangePreferences key={active.id} adventure={active} onExit={()=>setView('settings')}/>);
 if(view==='audioadmin')return settingsPage("audioadmin",<DeferredScreen key="audioadmin"><AudioAdmin onExit={()=>{setSettingsSection("audio");setView('settings');}}/></DeferredScreen>);
 if(view==='settings')return <><SettingsView initialSection={settingsSection} profile={profile} hasAdventure={!!active} saving={saving} notice={notice} go={v=>setView(v)} onPreference={c=>{void preference(c);}} onPassword={updatePassword} onReset={resetAllData}/><Nav target={active?.target_locale} current="settings" onHome={()=>setView('home')} onMap={()=>setView('map')} onBag={()=>setView('review')} onSettings={()=>{}}/></>;
 return active?<AdventureHome openingSound={studioAccess==="ordinary"&&!loading&&!error} key={active.id+":"+active.target_locale} profile={profile} adventure={active} progress={progress} total={steps.length} progressError={progressError} onContinue={()=>{if(!mapMemory?.advance)setMapMemory(null);setView('map');}} onQuick={()=>setView('quick')} onReview={extra=>setView(extra?'daily-extra':'daily-review')} onLegacy={()=>setView('practice')} onMap={()=>setView('map')} onBag={()=>setView('review')} onSettings={()=>setView('settings')}/>:null;
 })();
 return <LearnerVoiceProvider name={profile?.display_name}>{profile?.onboarding_complete&&!loading&&!error&&<AccountMenu adventures={adventures} activeId={active?.id} onSelect={id=>{select(id);setView('home');}} onNew={()=>setView('new')} onStudio={()=>setView('studio')} onLogout={()=>{void leave();}}/>}{page}{view==='home'&&profile?.onboarding_complete&&active&&!loading&&!error&&!goalOpen&&<ReleaseNotice key={userId} userId={userId}/>} {goalOpen&&active&&<DailyGoal adventure={active} state={daily} onContinue={()=>{setGoalOpen(false);setView("map");}} onStop={()=>{setGoalOpen(false);setView("home");}}/>}</LearnerVoiceProvider>;
}
