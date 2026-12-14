import {StudioLearningMetrics} from "./StudioLearningMetrics";
import {IslandCheckpointPreview} from "./IslandCheckpointPreview";
import {StudioAuthoringReadiness} from "./StudioAuthoringReadiness";
import {referenceInventory} from "./lib/worlds/island/reference-inventory";
import {StudioNpcLab} from "./StudioNpcLab";
import {StudioPersonalisationCatalogue} from "./StudioPersonalisationCatalogue";
import {StudioGuardian} from "./StudioGuardian";
import {NativeExamplesAdmin} from "./NativeExamplesAdmin";
import {StudioProductFeedback} from "./StudioProductFeedback";
import {StudioLessonQuality} from "./StudioLessonQuality";
import {StudioGreetingRevision} from "./StudioGreetingRevision";
import {StudioNativeAi} from "./StudioNativeAi";
import {StudioGroqQuota} from "./StudioGroqQuota";
import {studioGroups,studioTools,studioShortcuts,studioGroupFor,studioModuleFor,studioPrimaryTools,studioModuleTabs,studioTabLabel} from "./lib/studio-navigation";
import {useBackLayer} from "./lib/use-back-history";
import type {StudioPage,StudioTool} from "./lib/studio-navigation";
import "./studio-navigation.css";
import {StudioSpaces} from "./StudioSpaces";
import {Intro} from "./Intro";
import {setAudioScene} from "./lib/sfx";
import {VillagePreview} from "./VillagePreview";
import {UpcomingWorldPreview} from "./UpcomingWorldPreview";
import {lazy,Suspense,useEffect,useRef,useState} from "react";
import {newNpcState} from "./lib/npc/model";
import type {NpcLocale} from "./lib/npc/model";
import {sanctuaryAccess,sanctuaryName} from "./lib/sanctuary/access";
import {sanctuaryNpcAdapter} from "./lib/sanctuary/npc-adapter";
import type {TimeMode} from "./lib/sanctuary/ambient";
const SanctuaryPreview=lazy(()=>import("./SanctuaryPreview").then(m=>({default:m.SanctuaryPreview})));
const GuardianAudioBeta=lazy(()=>import("./GuardianAudioBeta").then(m=>({default:m.GuardianAudioBeta})));
import {StudioVoiceHistory} from "./StudioVoiceHistory";
import type {VoiceTest} from "./lib/studio-voice-types";
import {useUi} from "./lib/i18n";
import {LexoLoading} from "./LexoTransition";
import {supabase} from "./lib/supabase";
import {invokeStudio,checkStudioAccess} from "./lib/studio-access";
import {appVersion} from "./brand";
import {RuneIcon} from "./RuneIcon";
import {AudioAdmin} from "./AudioAdmin";
import {StudioVoiceCast} from "./StudioVoiceCast";
import {MediaAdmin} from "./MediaAdmin";
import {StudioFixedAudioBatch} from "./StudioFixedAudioBatch";
import {StudioLexoCatalogue} from "./StudioLexoCatalogue";
import {StudioAiLab} from "./StudioAiLab";
import {StudioLessonAuthoring} from "./StudioLessonAuthoring";
import {StudioExerciseLibrary} from "./StudioExerciseLibrary";
import {EarlyIslandLab} from "./EarlyIslandLab";
import {PronunciationPractice} from "./PronunciationPractice";
import {localPronunciationSupported} from "./lib/local-pronunciation";
import {earlyPhases,studyActivities} from "./lib/early-island";
import type {TargetLocale} from "./lib/early-island";
import {lexicalCatalogue} from "./lib/island-lexical";
import {lessonMemory,planLessonReview,lessonKey,mistakeEpisodes} from "./lib/review";
import type {LessonEvent,LessonMinutes} from "./lib/review";
import {AnnouncementCard} from "./ReleaseNotice";
import {announcementTemplate,parseAnnouncement} from "./lib/release-announcements";
import {buildId,devices,variants,statuses,studioTests,validationFor,countPassed} from "./lib/studio";
import type {Device,Variant,TestStatus,Snapshot,Validation} from "./lib/studio";
export function Studio({onExit,onLogout,initialSanctuary=false,initialSanctuaryLocale,oralBetaAllowed=false,oralVariant}:{onExit:()=>void;onLogout?:()=>Promise<void>;initialSanctuary?:boolean;initialSanctuaryLocale?:string;oralBetaAllowed?:boolean;oralVariant?:string}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [section,setSection]=useState<StudioPage>("overview"),[snapshot,setSnapshot]=useState<Snapshot|null>(null),[error,setError]=useState(false),[reload,setReload]=useState(0),[replay,setReplay]=useState(false),[replayBusy,setReplayBusy]=useState(false),[replayError,setReplayError]=useState(false);
 useEffect(()=>{let alive=true;setError(false);setSnapshot(null);if(!supabase){setError(true);return;}void invokeStudio({action:"snapshot"}).then(r=>{if(!alive)return;if(r.error||r.data?.admin!==true||!r.data.metrics||!Array.isArray(r.data.validations)){setError(true);return;}setSnapshot(r.data as Snapshot);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[reload]);
 async function openReplay(){if(!snapshot||replayBusy)return;setReplayBusy(true);setReplayError(false);try{if(await checkStudioAccess()==="allowed")setReplay(true);else setReplayError(true);}catch{setReplayError(true);}finally{setReplayBusy(false);}}
 useEffect(()=>{if(!replay)return;setAudioScene("world");return()=>setAudioScene("silent");},[replay]);
 const update=(v:Validation)=>setSnapshot(s=>s?{...s,validations:[v,...s.validations.filter(x=>!(x.build_id===v.build_id&&x.test_key===v.test_key&&x.device===v.device&&x.variant===v.variant))]}:s);
 const startLocale:NpcLocale=initialSanctuaryLocale==="en-US"||initialSanctuaryLocale==="es-ES"||initialSanctuaryLocale==="es-MX"?initialSanctuaryLocale:"en-GB";
 const [sanctuary,setSanctuary]=useState(initialSanctuary),[sanctuaryLocale,setSanctuaryLocale]=useState<NpcLocale>(startLocale),[sanctuaryState,setSanctuaryState]=useState(()=>newNpcState("studio-sanctuary-preview",startLocale)),[sanctuaryIntro,setSanctuaryIntro]=useState(false),[sanctuaryAdvanced,setSanctuaryAdvanced]=useState(false),[sanctuaryRescue,setSanctuaryRescue]=useState(true),[sanctuarySecond,setSanctuarySecond]=useState(false),[sanctuaryTime,setSanctuaryTime]=useState<TimeMode>("auto"),[sanctuaryInterest,setSanctuaryInterest]=useState(""),[sanctuaryAll,setSanctuaryAll]=useState(false);
 const group=studioGroupFor(section),activeGroup=studioGroups.find(g=>g.id===group)!,activeModule=studioTools.find(m=>m.id===studioModuleFor(section)),moduleTabs=studioModuleTabs(section);
 function go(page:StudioPage){setSection(page);window.scrollTo({top:0,behavior:"instant"});}
 useBackLayer(snapshot&&!sanctuary&&!replay?(activeModule?2:group==="home"?0:1):0,()=>{go(activeModule?activeGroup.landing:"overview");return true;},8);
 function toolButton(id:StudioTool){const t=studioTools.find(x=>x.id===id)!;return <button key={id} type="button" className="secondary studio-tool" data-studio-tool={id} onClick={()=>go(id)}><RuneIcon name={t.icon}/><span><strong>{l(t.pt,t.en)}</strong><small>{l(t.hintPt,t.hintEn)}</small></span><span className="studio-tool-chevron" aria-hidden="true">›</span></button>;}
 const previewVariant=<label className="studio-preview-variant"><RuneIcon name="globe"/><span>{l("Idioma da prévia","Preview language")}</span><select aria-label={l("Idioma da prévia","Preview language")} value={sanctuaryLocale} onChange={e=>{const v=e.target.value as NpcLocale;setSanctuaryLocale(v);setSanctuaryState(newNpcState("studio-sanctuary-preview",v));setSanctuaryIntro(false);}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label>;
 if(snapshot&&sanctuary&&sanctuaryAccess({ownerStudio:true,mode:"studio-preview",verifiedFirstRescue:false})==="preview")return <Suspense fallback={<LexoLoading/>}><SanctuaryPreview npc={sanctuaryNpcAdapter} worldTitle={sanctuaryName(sanctuaryLocale)} target={sanctuaryLocale} state={sanctuaryState} onState={setSanctuaryState} introSeen={sanctuaryIntro} onIntroSeen={()=>setSanctuaryIntro(true)} advanced={sanctuaryAdvanced} previewAll={sanctuaryAll} secondResident={sanctuarySecond} timeMode={sanctuaryTime} simulatedInterest={sanctuaryInterest} onExit={()=>{if(initialSanctuary)onExit();else setSanctuary(false);}}/></Suspense>;
 if(!snapshot&&!error)return <LexoLoading/>;
 return <section className="studio"><header className="studio-header"><div><h2 id="heading">Lexorune Studio</h2><small>v{appVersion}</small></div><div className="studio-header-actions">{snapshot&&<button type="button" className="secondary icon-action" aria-label={l("Abrir Lexovila","Open Lexoville")} title={l("Abrir Lexovila (prévia)","Open Lexoville (preview)")} onClick={()=>{setSanctuaryRescue(true);setSanctuary(true);}}><RuneIcon name="town"/><span>{l("Lexovila","Lexoville")}</span></button>}<button className="secondary icon-action" aria-label={l("Jogo","Game")} title={l("Voltar ao jogo","Back to game")} onClick={onExit}><RuneIcon name="map"/><span>{l("Jogo","Game")}</span></button>{onLogout&&<button className="secondary icon-action" aria-label={l("Sair","Sign out")} title={l("Sair","Sign out")} onClick={()=>void onLogout()}><RuneIcon name="exit"/><span>{l("Sair","Sign out")}</span></button>}</div></header>
 {!snapshot?<div role="alert" className="notice">{l("Acesso não autorizado ou painel indisponível.","Access denied or Studio unavailable.")}<button className="secondary" onClick={()=>{setError(false);setReload(n=>n+1);}}>{l("Tentar novamente","Retry")}</button></div>:<div className="studio-layout"><nav className="studio-nav studio-goal-nav" aria-label="Studio"><div className="studio-group-nav">{studioGroups.map(g=><button type="button" key={g.id} data-studio-group={g.id} className={"secondary studio-group-button "+(group===g.id?"selected":"")} aria-current={group===g.id?(activeModule?"location":"page"):undefined} onClick={()=>go(g.landing)}><RuneIcon name={g.icon}/><span>{l(g.pt,g.en)}</span></button>)}</div>{activeModule&&<div className="studio-rail-tools">{studioPrimaryTools(group).map(t=><button type="button" key={t.id} data-studio-tool={t.id} className={"secondary studio-tab "+(studioModuleFor(section)===t.id?"selected":"")} aria-current={studioModuleFor(section)===t.id?"page":undefined} onClick={()=>go(t.id)}><RuneIcon name={t.icon}/>{l(t.pt,t.en)}</button>)}</div>}</nav><div className="studio-content" data-studio-page={section}>
 {activeModule&&<div className="studio-tool-trail"><button type="button" className="text-button" onClick={()=>go(activeGroup.landing)}><RuneIcon name="chevronback"/>{l(activeGroup.pt,activeGroup.en)}</button><strong>{l(activeModule.pt,activeModule.en)}</strong></div>}
 {moduleTabs.length>0&&<nav className="studio-module-tabs" aria-label={l("Ferramentas do módulo","Module tools")}>{moduleTabs.map(id=>{const title=studioTabLabel(id);return <button type="button" className={"secondary "+(section===id?"selected":"")} key={id} data-studio-subtool={id} aria-current={section===id?"page":undefined} onClick={()=>go(id)}>{l(title.pt,title.en)}</button>;})}</nav>}
 {section==="overview"&&<><section className="studio-shortcuts"><h3>{l("Atalhos","Shortcuts")}</h3><div className="studio-tool-grid">{studioShortcuts.map(toolButton)}</div></section><Overview snapshot={snapshot} onRefresh={()=>setReload(n=>n+1)} onValidate={()=>go("validation")}/></>}
 {section===activeGroup.landing&&group!=="home"&&<section className="studio-group-page"><h3>{l(activeGroup.pt,activeGroup.en)}</h3>{group==="worlds"&&previewVariant}{group==="worlds"?<><div className="studio-tool-grid">{(["voice-cast","media","examples","spaces"] as StudioTool[]).map(toolButton)}</div><h4>{l("Mundos e personagens","Worlds and characters")}</h4><div className="studio-tool-grid">{(["world-two","sanctuary","npc","lexo"] as StudioTool[]).map(toolButton)}</div><h4>{l("Manutenção e futuro","Maintenance and future")}</h4><div className="studio-tool-grid">{(["media-images","fixed-lexo"] as StudioTool[]).map(toolButton)}</div></>:<div className="studio-tool-grid">{studioPrimaryTools(group).map(t=>toolButton(t.id))}</div>}</section>}
 {section==="oral"&&<>{oralBetaAllowed?<Suspense fallback={<LexoLoading/>}><GuardianAudioBeta initialVariant={oralVariant??"en-GB"} owner embedded onExit={()=>go("learning-home")}/></Suspense>:<div className="studio-card"><h3>{l("Avaliação oral","Oral assessment")}</h3><p role="status">{l("Requer conta adulta com cadastro completo e uma aventura ativa.","Requires an adult account with completed onboarding and an active adventure.")}</p><button type="button" className="secondary" onClick={onExit}>{l("Abrir jogo","Open game")}</button></div>}</>}
 {section==="diagnostics"&&<><DeviceDiagnostics/><small>{l("Build","Build")}: {buildId}</small></>}
 {section==="validation"&&<><div className="studio-card"><h3>{l("Abertura do jogo","Game opening")}</h3><button type="button" className="secondary icon-action" disabled={replayBusy} onClick={()=>void openReplay()}><RuneIcon name="play"/>{l("Rever abertura (teste)","Replay opening (test)")}</button>{replayError&&<p role="alert">{l("Não foi possível confirmar o acesso de administrador.","Could not verify administrator access.")}</p>}</div><ValidationPanel rows={snapshot.validations} onSave={update}/></>}
 {section==="voice"&&<VoiceLab/>}
 {section==="quality"&&<><StudioAuthoringReadiness/><StudioLessonQuality/><StudioLearningMetrics/></>}
 {section==="authoring"&&<StudioLessonAuthoring/>}
 {section==="feedback"&&<StudioProductFeedback/>}
 {section==="greetings"&&<StudioGreetingRevision/>}
 {section==="lessons"&&<EarlyIslandLab embedded/>}
 {section==="exercises"&&<StudioExerciseLibrary/>}
 {section==="world-two"&&<VillagePreview/>}
 {section==="world-previews"&&<UpcomingWorldPreview/>}
 {section==="guardian"&&<><IslandCheckpointPreview variant={sanctuaryLocale}/><details className="studio-card"><summary>{l("Laboratório escrito anterior","Previous written lab")}</summary><StudioGuardian/></details></>}
 {section==="spaces"&&<StudioSpaces onAudio={()=>go("media")} variant={sanctuaryLocale} onVariant={v=>{setSanctuaryLocale(v);setSanctuaryState(newNpcState("studio-sanctuary-preview",v));setSanctuaryIntro(false);}}/>}
 {section==="lexo"&&<StudioLexoCatalogue/>}
 {section==="npc"&&<StudioNpcLab/>}
 {section==="sanctuary"&&<section className="studio-card"><h3>{sanctuaryName(sanctuaryLocale)} · {l("Prévia funcional","Functional preview")}</h3><p className="hint">{l("Somente Studio: simulação do primeiro resgate. Nenhum dado ou progresso real é alterado.","Studio only: simulated first rescue. No real data or progress changes.")}</p><label>{l("Variante da Lexovila","Lexoville variety")}<select value={sanctuaryLocale} onChange={e=>{const v=e.target.value as NpcLocale;setSanctuaryLocale(v);setSanctuaryState(newNpcState("studio-sanctuary-preview",v));setSanctuaryIntro(false);}}>{["en-GB","en-US","es-ES","es-MX"].map(v=><option key={v}>{v}</option>)}</select></label><label><input type="checkbox" checked={sanctuaryAdvanced} onChange={e=>{setSanctuaryAdvanced(e.target.checked);}}/>{l("Simular repertório posterior (teste de descobertas)","Simulate later vocabulary (discovery test)")}</label><label><input type="checkbox" checked={sanctuaryAll} onChange={e=>setSanctuaryAll(e.target.checked)}/>{l("Mostrar todos os animais (prévia artística)","Show all animals (art preview)")}</label><label><input type="checkbox" checked={sanctuaryRescue} onChange={e=>setSanctuaryRescue(e.target.checked)}/>{l("Simular Guardião concluído","Simulate Guardian completed")}</label>{sanctuaryAdvanced&&<label>{l("Interesse fictício para testar personalização","Fictional interest for personalisation test")}<select value={sanctuaryInterest} onChange={e=>setSanctuaryInterest(e.target.value)}><option value="">{l("Sem consentimento / genérico","No consent / generic")}</option><option value="reading">{l("Leitura","Reading")}</option><option value="art">{l("Arte","Art")}</option></select></label>}{sanctuaryRescue&&<><label><input type="checkbox" checked={sanctuarySecond} onChange={e=>{setSanctuarySecond(e.target.checked);}}/>{l("Simular segundo habitante (Charlie)","Simulate second resident (Charlie)")}</label><label>{l("Horário da prévia","Preview time")}<select value={sanctuaryTime} onChange={e=>setSanctuaryTime(e.target.value as TimeMode)}>{([["auto","Relógio local","Local clock"],["morning","Manhã","Morning"],["day","Dia","Day"],["evening","Anoitecer","Evening"],["night","Noite","Night"]] as const).map(([v,pt,en])=><option key={v} value={v}>{l(pt,en)}</option>)}</select></label></>}{sanctuaryRescue?<button onClick={()=>setSanctuary(true)}>{l("Entrar na Lexovila (prévia)","Enter Lexoville (preview)")}</button>:<p><RuneIcon name="lock"/> {l("Tenho uma surpresa para você. Primeiro, encontre o Guardião do Porto!","I have a surprise for you. First, meet the Harbour Guardian!")}</p>}<button className="secondary" onClick={()=>{setSanctuaryState(newNpcState("studio-sanctuary-preview",sanctuaryLocale));setSanctuaryIntro(false);}}>{l("Reiniciar prévia","Reset preview")}</button></section>}
 {section==="quotas"&&<><StudioGroqQuota/><StudioLearningMetrics pilotOnly/><StudioNativeAi mode="usage"/></>}
 {section==="ai"&&<StudioNativeAi mode="lab"/>}
 {section==="ai-lab"&&<StudioAiLab/>}
 {section==="personalisation"&&<StudioPersonalisationCatalogue/>}
 {section==="review"&&<ReviewLab/>}
 {section==="curriculum"&&<Curriculum/>}
 {section==="examples"&&<NativeExamplesAdmin/>}
 {section==="media"&&<AudioAdmin onExit={()=>go("worlds-home")} onVoices={()=>go("voice-cast")}/>}
 {section==="voice-cast"&&<StudioVoiceCast/>}
 {section==="media-images"&&<MediaAdmin/>}
 {section==="fixed-lexo"&&<><p className="hint">{l("Produção futura: 0.8–0.9.","Future production: 0.8–0.9.")}</p><StudioFixedAudioBatch/></>}
 {section==="releases"&&<ReleaseLab/>}
 </div></div>}
 {snapshot&&replay&&<Intro onDone={()=>setReplay(false)}/>}
 </section>;
}
function Overview({snapshot,onRefresh,onValidate}:{snapshot:Snapshot;onRefresh:()=>void;onValidate:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt,m=snapshot.metrics;
 const stats:[[string,string],number][]=[[[ "Perfis criados","Profiles created"],m.profiles],[["Cadastro concluído","Onboarding complete"],m.onboarded],[["Alunos ativos · 7 dias","Active learners · 7 days"],m.active7],[["Sessões iniciadas · 7 dias","Study runs started · 7 days"],m.started7],[["Sessões concluídas · 7 dias","Study runs completed · 7 days"],m.completed7],[["Tentativas de revisão · 7 dias","Review attempts · 7 days"],m.review7]];
 const max=Math.max(1,...m.daily.map(d=>d.active));
 return <><div className="studio-section-heading"><h3>{l("Saúde do produto","Product health")}</h3><button className="secondary icon-action" onClick={onRefresh}><RuneIcon name="repeat"/>{l("Atualizar","Refresh")}</button></div><div className="studio-stats">{stats.map(([labels,n])=><div key={labels[0]} className="studio-card"><small>{l(...labels)}</small><strong>{n.toLocaleString(locale)}</strong></div>)}</div>
 <div className="studio-card"><h3>{l("Alunos ativos por dia","Active learners per day")}</h3><div className="studio-chart" role="img" aria-label={m.daily.map(d=>d.day+": "+d.active).join(", ")}>{m.daily.map(d=><div key={d.day}><strong>{d.active}</strong><div className="studio-bar-track"><span style={{height:(d.active/max*100)+"%"}}/></div><small>{d.day.slice(5)}</small></div>)}</div><small>{l("UTC · contas distintas com início de estudo ou tentativa de revisão. Não inclui esta conta administradora; pode incluir outras contas de teste.","UTC · distinct accounts with a study start or review attempt. Excludes this administrator; other test accounts may be included.")}</small></div>
 <div className="studio-card"><h3>{l("Validação do alpha","Alpha validation")}</h3><p>{l("Versão de desenvolvimento ","Development version ")+appVersion+". "+l("Testes humanos são separados de CI; aprovação em um aparelho/variante não aprova todos.","Human checks are separate from CI; passing on one device/variety does not pass all.")}</p><button onClick={onValidate}>{l("Abrir checklist","Open checklist")}</button><a href="https://github.com/guyoshi/Lexorune/actions" target="_blank" rel="noopener noreferrer">{l("Testes automatizados e builds no GitHub","Automated checks and builds on GitHub")}</a></div>
 <small>{l("Dados reais agregados; não incluem áudio, respostas ou nomes. Sessões concluídas são contagens no período, não taxa de conclusão da mesma coorte.","Real aggregate data; no voice, responses or names. Completed sessions are period counts, not a same-cohort completion rate.")} · {new Date(snapshot.asOf).toLocaleString(locale)}</small></>;
}
function DeviceDiagnostics(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [info,setInfo]=useState<{width:number;height:number;mode:boolean;online:boolean;worker:boolean;audio:boolean;load:number|null}|null>(null);
 function read(){const n=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;setInfo({width:window.innerWidth,height:window.innerHeight,mode:matchMedia("(display-mode: standalone)").matches,online:navigator.onLine,worker:!!navigator.serviceWorker?.controller,audio:localPronunciationSupported(),load:n&&n.duration>0?n.duration:null});}
 useEffect(()=>{read();window.addEventListener("resize",read);window.addEventListener("online",read);window.addEventListener("offline",read);return()=>{window.removeEventListener("resize",read);window.removeEventListener("online",read);window.removeEventListener("offline",read);};},[]);
 return <div className="studio-card"><div className="studio-section-heading"><h3>{l("Neste aparelho","On this device")}</h3><button className="secondary" onClick={read}>{l("Medir novamente","Measure again")}</button></div>{info&&<div className="studio-fields"><small>{info.width} × {info.height} px · {info.mode?"PWA":l("Navegador","Browser")}</small><small>{info.online?l("Rede disponível","Network available"):l("Sem rede","Offline")}</small><small>SW: {info.worker?l("controlando página","controlling page"):l("não ativo nesta página","not controlling this page")}</small><small>{l("Motor de voz","Voice engine")}: {info.audio?l("APIs disponíveis","APIs available"):l("APIs indisponíveis","APIs unavailable")}</small><small>{l("Carregamento desta navegação","This navigation load")}: {info.load===null?l("não medido","not measured"):(info.load/1000).toFixed(2)+" s"}</small></div>}<small>{l("Diagnóstico local, não uma métrica de todos os alunos.","Local diagnostics, not a metric for all learners.")}</small></div>;
}
function ValidationPanel({rows,onSave}:{rows:Validation[];onSave:(v:Validation)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [device,setDevice]=useState<Device>("desktop"),[variant,setVariant]=useState<Variant>("all"),[selected,setSelected]=useState(studioTests[0].id);
 const test=studioTests.find(x=>x.id===selected)!;const v=validationFor(rows,buildId,selected,device,variant);
 const count=countPassed(rows,buildId,device,variant);
 return <><h3>{l("Checklist de validação","Validation checklist")}</h3><div className="studio-fields"><label>{l("Aparelho","Device")}<select aria-label={l("Aparelho","Device")} value={device} onChange={e=>setDevice(e.target.value as Device)}>{devices.map(x=><option key={x}>{x}</option>)}</select></label><label>{l("Variante","Variety")}<select aria-label={l("Variante","Variety")} value={variant} onChange={e=>setVariant(e.target.value as Variant)}>{variants.map(x=><option key={x}>{x}</option>)}</select></label></div><p>{count}/{studioTests.length} {l("aprovados neste build e filtro","passed for this build and filter")}</p><progress max={studioTests.length} value={count}/><div className="studio-test-list">{studioTests.map(t=>{const s=validationFor(rows,buildId,t.id,device,variant)?.status??"pending";return <button key={t.id} className={"secondary "+(selected===t.id?"selected":"")} onClick={()=>setSelected(t.id)}><RuneIcon name={s==="passed"?"check":s==="failed"?"alert":s==="blocked"?"lock":"clock"}/><span>{l(...t.title)}</span><small>{statusLabel(s,l)}</small></button>;})}</div><ValidationEditor key={buildId+device+variant+selected+(v?.updated_at??"")} test={test} existing={v} device={device} variant={variant} onSave={onSave}/>
 <details><summary>{l("Histórico recente de validação","Recent validation history")} ({rows.length})</summary>{rows.length===0?<p className="hint">{l("Sem testes registrados.","No checks recorded.")}</p>:rows.map((r,i)=><div className="studio-history" key={r.build_id+r.test_key+r.device+r.variant+i}><strong>{l(...(studioTests.find(t=>t.id===r.test_key)?.title??[r.test_key,r.test_key]))}</strong><small>{r.build_id.slice(0,12)} · {r.device} · {r.variant} · {statusLabel(r.status,l)} · {new Date(r.updated_at).toLocaleString(locale)}</small>{r.note&&<p>{r.note}</p>}</div>)}</details></>;
}
function statusLabel(s:TestStatus,l:(a:string,b:string)=>string){return s==="passed"?l("Aprovado","Passed"):s==="failed"?l("Reprovado","Failed"):s==="blocked"?l("Bloqueado","Blocked"):l("Pendente","Pending");}
function ValidationEditor({test,existing,device,variant,onSave}:{test:typeof studioTests[number];existing?:Validation;device:Device;variant:Variant;onSave:(v:Validation)=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [status,setStatus]=useState<TestStatus>(existing?.status??"pending"),[note,setNote]=useState(existing?.note??""),[busy,setBusy]=useState(false),[error,setError]=useState(false);
 async function save(){if(!supabase||busy)return;setBusy(true);setError(false);try{const r=await invokeStudio({action:"save",build_id:buildId,test_key:test.id,device,variant,status,note});if(r.error||!r.data?.validation)throw Error();onSave(r.data.validation as Validation);}catch{setError(true);}finally{setBusy(false);}}
 return <div className="studio-card"><h4>{l(...test.title)}</h4><p>{l(...test.steps)}</p><label>{l("Resultado manual","Manual result")}<select aria-label={l("Resultado manual","Manual result")} value={status} onChange={e=>setStatus(e.target.value as TestStatus)}>{statuses.map(s=><option key={s} value={s}>{statusLabel(s,l)}</option>)}</select></label><label>{l("Observações (sem dados pessoais)","Notes (no personal data)")}<textarea rows={3} maxLength={500} value={note} onChange={e=>setNote(e.target.value)}/></label><button disabled={busy} onClick={()=>void save()}>{busy?l("Salvando…","Saving…"):l("Salvar resultado","Save result")}</button>{error&&<p role="alert">{l("Não foi possível salvar. Tente novamente.","Could not save. Try again.")}</p>}{existing&&<small>{l("Última evidência","Last evidence")}: {new Date(existing.updated_at).toLocaleString(locale)}</small>}</div>;
}
function VoiceLab(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>("en-GB"),[phrases,setPhrases]=useState<string[]>([]),[phrase,setPhrase]=useState(""),[strictness,setStrictness]=useState(.3),[threshold,setThreshold]=useState(.35),[error,setError]=useState(false),[cache,setCache]=useState<number|null>(null);
 const [sessionId]=useState(()=>crypto.randomUUID()),[historyRevision,setHistoryRevision]=useState(0),[pendingCount,setPendingCount]=useState(0),[failed,setFailed]=useState<VoiceTest[]>([]);
 const sending=useRef(new Set<string>());
 function saveTest(test:VoiceTest){
  if(sending.current.has(test.id))return;
  sending.current.add(test.id);setPendingCount(n=>n+1);
  void invokeStudio({action:"voice_save",session_id:sessionId,...test}).then(r=>{
   if(r.error||r.data?.saved!==true)throw Error("save");
   setFailed(xs=>xs.filter(x=>x.id!==test.id));setHistoryRevision(n=>n+1);
  }).catch(()=>setFailed(xs=>xs.some(x=>x.id===test.id)?xs:[...xs,test])).finally(()=>{sending.current.delete(test.id);setPendingCount(n=>Math.max(0,n-1));});
 }
 const family=variant.slice(0,2);
 useEffect(()=>{let alive=true;setPhrases([]);setPhrase("");setError(false);void fetch("/pronunciada/v2/targets/"+family+".json").then(r=>{if(!r.ok||/text\/html/.test(r.headers.get("content-type")||""))throw Error();return r.json();}).then(data=>{if(!alive)return;if(!data||typeof data!=="object"||Array.isArray(data))throw Error();const xs=Object.keys(data).filter(x=>x.trim()&&x.length<=160).sort();if(!xs.length)throw Error();setPhrases(xs);setPhrase(xs.includes(family==="en"?"Good morning!":"¡Buenos días!")?(family==="en"?"Good morning!":"¡Buenos días!"):xs[0]);}).catch(()=>{if(alive)setError(true);});return()=>{alive=false;};},[family]);
 async function cacheStatus(){try{const names=await caches.keys();if(!names.includes("lexorune-pronunciada-v2")){setCache(0);return;}const c=await caches.open("lexorune-pronunciada-v2");setCache((await c.keys()).length);}catch{setCache(null);}}
 return <><h3>{l("Laboratório de voz","Voice lab")}</h3><div className="studio-card"><p>{l("O mesmo gravador e motor dos alunos. No Studio, resultados técnicos são salvos automaticamente. O áudio nunca é enviado. Ajustes não alteram a produção.","The same recorder and engine as learners. Studio saves technical results automatically. Audio is never uploaded. Settings do not change production.")}</p><small>{localPronunciationSupported()?l("APIs locais disponíveis","Local APIs available"):l("APIs locais indisponíveis","Local APIs unavailable")}</small><button className="secondary" onClick={()=>void cacheStatus()}>{l("Verificar cache do modelo","Check model cache")}</button>{cache!==null&&<p>{cache} {l("arquivos no cache do pacote","files in package cache")}</p>}</div>
 <label>{l("Variante","Variety")}<select aria-label={l("Variante","Variety")} value={variant} onChange={e=>setVariant(e.target.value as TargetLocale)}>{variants.filter(v=>v!=="all").map(x=><option key={x}>{x}</option>)}</select></label>
 <label>{l("Modelo de referência","Reference phrase")}<select aria-label={l("Modelo de referência","Reference phrase")} value={phrase} onChange={e=>setPhrase(e.target.value)}>{phrases.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>{l("Rigor do motor (produção: 0,30)","Engine strictness (production: 0.30)")} · {strictness.toFixed(2)}<input type="range" min="0" max="1" step=".05" value={strictness} onChange={e=>setStrictness(Number(e.target.value))}/></label>
 <label>{l("Limiar de sugestão (produção: 0,35)","Suggestion threshold (production: 0.35)")} · {threshold.toFixed(2)}<input type="range" min="0" max="1" step=".05" value={threshold} onChange={e=>setThreshold(Number(e.target.value))}/></label>
 <p className="hint">{l("Rigor altera a próxima avaliação. Use Comparar a mesma gravação para testar vários rigores sem gravar de novo. Limiar altera apenas a sugestão. Nenhum valor é nota de acerto.","Strictness changes the next assessment. Use Compare the same recording to test several values without recording again. Threshold changes only the suggestion. Neither value is an accuracy grade.")}</p>
 <button className="secondary" onClick={()=>{setStrictness(.3);setThreshold(.35);}}>{l("Restaurar parâmetros","Restore parameters")}</button>
 {error?<p role="alert">{l("Referências publicadas indisponíveis.","Published references unavailable.")}</p>:phrase?<><p className="phrase" lang={variant}>{phrase}</p><PronunciationPractice key={variant+phrase} phrase={phrase} variant={variant} itemId="studio" lab={{strictness,threshold,references:phrases,onTest:saveTest}}/></>:<p>{l("Carregando referências…","Loading references…")}</p>}
 <StudioVoiceHistory revision={historyRevision} pending={pendingCount} failed={failed.length} onRetry={()=>failed.forEach(saveTest)}/>
 <p className="hint">{l("Compare várias gravações, inclusive omissões, silêncio e sotaques. Probabilidades brutas não são notas de proficiência. Registre a conclusão no checklist.","Compare several recordings, including omissions, silence and accents. Raw probabilities are not proficiency grades. Record your findings in the checklist.")}</p></>;
}
function ReviewLab(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [days,setDays]=useState(1),[minutes,setMinutes]=useState<LessonMinutes>(15),[scenario,setScenario]=useState("mixed");
 const start=new Date("2026-01-01T10:00:00Z"),now=new Date(start.getTime()+days*86400000);
 const known=["hello","morning","bye"];
 const events:LessonEvent[]=scenario==="empty"?[]:known.map((item_id,i)=>({id:"synthetic-"+i,item_id,modality:"writing",result:scenario==="wrong"||scenario==="mixed"&&i===1?"incorrect":"correct",created_at:start.toISOString(),elapsed_ms:15000,timing_policy:"active-v2"}));
 const mem=lessonMemory(events,now),q=planLessonReview(known,events,now,minutes),episodes=mistakeEpisodes(events,now);
 return <><h3>{l("Laboratório de revisão","Review lab")}</h3><p className="hint">{l("Dados sintéticos, motor FSRS real. Não altera relógio, histórico ou progresso de nenhum aluno.","Synthetic data, real FSRS engine. Does not change any learner's clock, history or progress.")}</p><div className="studio-fields"><label>{l("Dias simulados","Simulated days")}<select aria-label={l("Dias simulados","Simulated days")} value={days} onChange={e=>setDays(Number(e.target.value))}>{[0,1,7,30].map(x=><option key={x}>{x}</option>)}</select></label><label>{l("Minutos","Minutes")}<select value={minutes} onChange={e=>setMinutes(Number(e.target.value) as LessonMinutes)}>{[5,15,30].map(x=><option key={x}>{x}</option>)}</select></label><label>{l("Histórico","History")}<select value={scenario} onChange={e=>setScenario(e.target.value)}><option value="empty">{l("Sem tentativas","No attempts")}</option><option value="mixed">{l("Misto","Mixed")}</option><option value="wrong">{l("Erros","Mistakes")}</option><option value="correct">{l("Acertos","Correct")}</option></select></label></div>
 <div className="studio-card"><h4>{l("Fila selecionada","Selected queue")} · {q.length}</h4>{q.map(x=><div key={lessonKey(x)} className="studio-history"><strong>{x.item_id} · {x.modality}</strong><small>{mem.get(lessonKey(x))?.due_at??l("Sem memória anterior","No prior memory")}</small>{episodes.get(lessonKey(x))?.active&&<small>{l("Erro ativo","Active mistake")}</small>}</div>)}</div><p className="hint">{l("A simulação não comprova retenção humana após 24 horas; realize também o teste físico.","Simulation does not demonstrate human retention after 24 hours; also run the real test.")}</p></>;
}
function Curriculum(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 return <><h3>{l("Cobertura do primeiro mundo","First-world coverage")}</h3><h4>{l("Modelo contextual · Studio","Contextual model · Studio")}</h4><div className="studio-stats">{(["en-GB","en-US","es-ES","es-MX"] as const).map(v=>{const inv=referenceInventory(v);return <div className="studio-card" key={"reference-"+v}><small>{v}</small><strong>{inv.lessons} {l("aulas","lessons")}</strong><p>{inv.chunks.length} {l("IDs de conteúdo distintos","distinct content IDs")}</p><p>{l("Oportunidades por ID:","Opportunities by ID:")} {l("escuta","listening")} {inv.listening.length} · {l("fala verificável","checkable speech")} {inv.speaking.length} · {l("escrita","writing")} {inv.writing.length}</p></div>;})}</div><p className="hint">{l("IDs e oportunidades autoradas, não famílias lexicais, domínio ou metas comprovadas. A fala depende da verificação real.","Authored IDs and opportunities, not word families, mastery or established targets. Speech depends on actual verification.")}</p><h4>{l("Modelo legado (separado)","Legacy model (separate)")}</h4><div className="studio-stats">{(["en-GB","en-US","es-ES","es-MX"] as const).map(v=><div className="studio-card" key={v}><small>{v}</small><strong>{earlyPhases.length} {l("fases","stages")}</strong><p>{lexicalCatalogue(v).length} {l("unidades lexicais autoradas","authored lexical units")}</p><p>{earlyPhases.reduce((n,p)=>n+studyActivities(p,"practice").length+studyActivities(p,"transfer").length+studyActivities(p,"retention").length,0)} {l("atividades-base","core activities")}</p></div>)}</div><p className="hint">{l("Inventário de conteúdo, não domínio comprovado. A meta interna Pre-A1 é 100 unidades receptivas e 60 produtivas distintas, com evidência por modalidade.","Content inventory, not demonstrated mastery. Internal Pre-A1 target: 100 distinct receptive and 60 productive units, with modality-specific evidence.")}</p><div className="studio-card"><h4>{l("Princípios que precisam continuar valendo","Principles to preserve")}</h4><ul><li>{l("Ensinar antes de avaliar; revisão não cria domínio fictício.","Teach before assessing; review does not fabricate mastery.")}</li><li>{l("Núcleo gratuito, com ou sem IA; personalização não muda gabaritos.","Free core, with or without AI; personalisation does not change answers.")}</li><li>{l("Progresso por evidência, variantes regionais e segredos ambientais opcionais.","Evidence-based progress, regional varieties and optional environmental secrets.")}</li><li>{l("Interface simples, áudio local privado, dados mínimos.","Simple interface, private local audio, minimal data.")}</li></ul><a href="https://github.com/guyoshi/Lexorune/blob/main/docs/03_REQUIREMENTS_MATRIX.md" target="_blank" rel="noopener noreferrer">{l("Matriz de requisitos e auditoria","Requirements matrix and audit")}</a></div></>;
}
function ReleaseLab(){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [raw,setRaw]=useState(()=>JSON.stringify(announcementTemplate(appVersion),null,2));
 let notice=null;try{notice=parseAnnouncement(JSON.parse(raw));}catch{}
 return <><h3>{l("Novidades de versões","Release announcements")}</h3><p>{l("Peça à IA para preparar este JSON com novidades reais e a versão aprovada. Cole aqui para visualizar. A publicação ocorre pelo repositório, não por este preview.","Ask AI to prepare this JSON with real changes and the approved version. Paste here to preview. Publication is through the repository, not this preview.")}</p><label>{l("JSON do anúncio","Announcement JSON")}<textarea className="studio-json" rows={10} value={raw} onChange={e=>setRaw(e.target.value)} maxLength={10000}/></label><button className="secondary" onClick={()=>setRaw(JSON.stringify(announcementTemplate("0.2.0"),null,2))}>{l("Restaurar modelo","Restore template")}</button>{notice?<div className="studio-card"><small>{l("Prévia, não publicada","Preview, not published")}</small><AnnouncementCard notice={notice} preview/></div>:<p role="alert">{l("JSON inválido: versão, título, texto e botões PT/EN são obrigatórios.","Invalid JSON: version, title, copy and PT/EN buttons are required.")}</p>}<a href="https://github.com/guyoshi/Lexorune/blob/main/src/release-announcements.json" target="_blank" rel="noopener noreferrer">{l("Catálogo oficial no GitHub","Official catalogue on GitHub")}</a></>;
}

