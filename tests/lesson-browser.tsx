// DEV-only harness of production lesson components. Never included in the learner bundle.
import {createRoot} from "react-dom/client";
import {useState} from "react";
import {UiProvider} from "../src/lib/i18n";
import {StudioReferenceLesson} from "../src/StudioReferenceLesson";
import {VillageReferenceLesson} from "../src/VillageReferenceLesson";
import {VillagePreview} from "../src/VillagePreview";
import {PronunciationPractice} from "../src/PronunciationPractice";
import {OverheardDialogue} from "../src/OverheardDialogue";
import {villageStudyPhases} from "../src/lib/village-study";
import {taughtDialogueIds} from "../src/lib/worlds/island/reference-dialogues";
import type {TargetLocale} from "../src/lib/study/core";
import "../src/styles.css";
const q=new URLSearchParams(location.search),variant=(q.get("variant")??"en-GB") as TargetLocale,id=q.get("id")??"island.greet";
function Fixture(){
 const [done,setDone]=useState(false),[ready,setReady]=useState(false);
 const phase=villageStudyPhases(variant).find(p=>p.id===id);
 if(done)return <h2>Fixture complete — no account writes</h2>;
 if(q.has("mic"))return <><PronunciationPractice phrase={variant.startsWith("es")?"Hola":"Hello"} variant={variant} itemId="hello" independent assessmentTask={!q.has("asr")} onRecordingReady={setReady}/><output data-recording-ready={ready}>{ready?"Captured":"Not captured"}</output></>;
 if(q.has("missing"))return <OverheardDialogue lessonId="island.greet" variant={variant} known={taughtDialogueIds("island.greet",variant)} onDone={()=>setDone(true)} required/>;
 if(q.has("map"))return <VillagePreview initialVariant={variant}/>;
 if(phase)return <VillageReferenceLesson phase={phase} variant={variant} onDone={()=>setDone(true)}/>;
 return <StudioReferenceLesson initialLessonId={id} initialVariant={variant}/>;
}
document.documentElement.dataset.theme=q.get("theme")==="dark"?"dark":"light";
if(import.meta.env.DEV)createRoot(document.getElementById("root")!).render(<UiProvider><main className="shell signed-in"><section className="panel"><Fixture/></section></main></UiProvider>);
