import {Tip} from "./Tip";
import {useMemo,useState,useRef} from "react";
import {GreetingRevisionFlow} from "./GreetingRevisionFlow";
import {createRevisionPreview,emptyNavigation} from "./lib/study/revision-player";
import type {RevisionReplay,RevisionNavigation} from "./lib/study/revision-player";
import {greetingLocales} from "./lib/study/greeting-revision";
import type {TargetLocale} from "./lib/study/core";
import {islandReferenceLessons} from "./lib/worlds/island/reference-lessons";
import {support} from "./lib/study/core";
import {StudioLessonOralPilot} from "./StudioLessonOralPilot";
import {useUi} from "./lib/i18n";

export function StudioGreetingRevision({initialLessonId="island.greet",initialVariant="en-GB"}:{initialLessonId?:string;initialVariant?:TargetLocale}={}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [variant,setVariant]=useState<TargetLocale>(initialVariant),[opened,setOpened]=useState(false),[reset,setReset]=useState(0),[navigation,setNavigation]=useState<RevisionNavigation>(emptyNavigation),[replay,setReplay]=useState<RevisionReplay|null>(null);
 const [lessonId,setLessonId]=useState(initialLessonId==="island.greet"||islandReferenceLessons.some(x=>x.id===initialLessonId)?initialLessonId:"island.greet");
 const referenceId=lessonId==="island.greet"?undefined:lessonId;
 const cache=useRef(new Map<string,ReturnType<typeof createRevisionPreview>>()),navCache=useRef(new Map<string,RevisionNavigation>());
 const key=variant+":"+lessonId;const preview=useMemo(()=>{let p=cache.current.get(key);if(!p){p=referenceId?createRevisionPreview(variant,()=>Date.now(),"contextual",undefined,referenceId):createRevisionPreview(variant,()=>Date.now(),"contextual");cache.current.set(key,p);}return p;},[key,reset]);
 function selectLesson(id:string){navCache.current.set(key,navigation);setLessonId(id);setNavigation(navCache.current.get(variant+":"+id)??emptyNavigation);setReplay(null);}
 function selectVariant(v:TargetLocale){navCache.current.set(key,navigation);setVariant(v);setNavigation(navCache.current.get(v+":"+lessonId)??emptyNavigation);setReplay(null);}
 const repeat=useMemo(()=>replay?createRevisionPreview(variant,()=>Date.now(),"contextual",replay==="challenge"?"transfer":replay==="retention"?"retention":"practice",referenceId):null,[variant,replay,reset,referenceId]);
 return <section className="studio-card"><h3>{referenceId?l("Mundo 1 · Aulas contextuais","World 1 · Contextual lessons"):l("Nova aula de Cumprimentos","New Greetings lesson")}</h3><label>{l("Aula do Mundo 1","World 1 lesson")}<select value={lessonId} disabled={opened} onChange={e=>selectLesson(e.target.value)}><option value="island.greet">{l("1 · Cumprimentos","1 · Greetings")}</option>{islandReferenceLessons.map((lesson,i)=><option key={lesson.id} value={lesson.id}>{i+2} · {support(lesson.title,locale)}</option>)}</select></label><Tip kind="info">{l("Teste o percurso completo, incluindo Vida real, criação, desafio e revisão. A revisão cumulativa pressupõe as aulas anteriores já ensinadas; a prévia isolada não comprova isso. Esta prévia não grava progresso na sua conta. Vídeos de prévia carregam da Wikimedia (dados de conexão); são opcionais.","Test the complete journey, including real life, creation, challenge and review. Cumulative review assumes prior lessons have been taught; the isolated preview does not establish this. This preview does not save progress to your account. Optional preview videos load from Wikimedia (connection data).")}</Tip><label>{l("Variante da nova aula","New lesson variety")}<select value={variant} disabled={opened} onChange={e=>{selectVariant(e.target.value as TargetLocale);}}>{greetingLocales.map(v=><option key={v}>{v}</option>)}</select></label>{opened?<>{replay&&repeat?<GreetingRevisionFlow key={"replay:"+replay} referenceId={referenceId} variant={variant} transport={repeat.transport} previewClock={repeat.now} replayStep={replay} onExit={()=>setReplay(null)}/>:<GreetingRevisionFlow key={variant+":"+lessonId+":"+reset} referenceId={referenceId} variant={variant} transport={preview.transport} previewClock={preview.now} onSimulateDay={preview.simulateDay} previewNavigation={navigation} onPreviewNavigation={value=>{setNavigation(value);navCache.current.set(key,value);}} onReplay={setReplay} onExit={()=>setOpened(false)}/>}<button className="secondary" onClick={()=>{setReplay(null);cache.current.delete(key);navCache.current.delete(key);setNavigation(emptyNavigation);setReset(x=>x+1);}}>{l("Reiniciar teste","Restart test")}</button></>:<button onClick={()=>setOpened(true)}>{l("Experimentar nova aula","Try new lesson")}</button>}{!opened&&!referenceId&&<StudioLessonOralPilot key={variant} variant={variant}/>}</section>;
}
