import {MemoryConsent} from "../src/MemoryConsent";
// Dev-only Playwright fixture; not a production Vite entry point. All network data is mocked by the test.
import {createRoot} from "react-dom/client";
import {Studio} from "../src/Studio";
import {RoomExperience} from "../src/RoomExperience";
import type {Book,Film,RoomKind} from "../src/lib/collections/model";
import {LearnerApp} from "../src/LearnerApp";
import {SettingsView} from "../src/SettingsView";
import {defaultProfile} from "../src/lib/onboarding";
import {useEffect,useState} from "react";
import {WorldKnowledge} from "../src/WorldKnowledge";
import {UiProvider} from "../src/lib/i18n";
import "../src/styles.css";
function SettingsFixture(){const [profile,setProfile]=useState({...defaultProfile("synthetic"),theme:"light" as const}),[saving,setSaving]=useState(false);useEffect(()=>{document.documentElement.dataset.theme=profile.theme;},[profile.theme]);return <SettingsView profile={profile} hasAdventure saving={saving} notice="" go={()=>{}} onPreference={p=>{setSaving(true);setTimeout(()=>{setProfile(prev=>({...prev,...p} as typeof prev));setSaving(false);},250);}} onPassword={async()=>false} onReset={async()=>false}/>;}
// Synthetic fixture only: never included in the production catalogue.
const roomBook:Book={kind:"library",id:"synthetic-reading",version:1,locale:"en-GB",title:"Test story",description:["Apenas teste","Test only"],minutes:1,requiredPhases:["village.profile"],rights:{kind:"original",credit:"Synthetic fixture",reviewedOn:"2026-12-09"},genre:"adventure",pages:[[{text:"Hello!",glossary:[{term:"Hello",meaning:["Olá","Hello"]}]}],[{text:"Thank you."}]],narration:"device"};
const roomFilm:Film={kind:"cinema",id:"synthetic-film",version:1,locale:"en-GB",title:"Test screening",description:["Apenas teste","Test only"],minutes:1,requiredPhases:["city.menu"],rights:{kind:"original",credit:"Synthetic fixture",reviewedOn:"2026-12-09"},video:"/collections/films/test-fixture.mp4",captions:"/collections/films/test-fixture.vtt",transcript:["Hello!"]};
function RoomsFixture(){const [room,setRoom]=useState<RoomKind|null>(null);return <><h2>Mapa de teste</h2>{(["library","cinema","games"] as const).map(kind=><button key={kind} onClick={()=>setRoom(kind)}>{kind}</button>)}{room&&<RoomExperience key={room} kind={room} variant="en-GB" approved={["village.profile","city.menu","forest.likes"]} preview previewItems={[roomBook,{...roomBook,id:"future-reading",title:"Future story",requiredPhases:["village.profile","village.home"]},roomFilm]} onExit={()=>setRoom(null)}/>}</>;}

function ConsentFixture(){const [done,setDone]=useState(false),eligible=!new URLSearchParams(location.search).has("minor");return done?<h2>Consent fixture complete</h2>:<MemoryConsent eligible={eligible} adventure={{id:"synthetic-adventure",user_id:"synthetic-user",target_language:"es",target_locale:"es-ES",instruction_locale:"pt-BR",goal:"travel",goal_detail:"",self_reported_level:"beginner",daily_minutes:15,created_at:"2026-01-01"}} onDone={()=>setDone(true)}/>;}
if(import.meta.env.DEV)createRoot(document.getElementById("root")!).render(<UiProvider><main className="shell signed-in"><section className="panel">{new URLSearchParams(location.search).has("consent")?<ConsentFixture/>:new URLSearchParams(location.search).has("rooms")?<RoomsFixture/>:new URLSearchParams(location.search).has("account")?<LearnerApp userId="synthetic-user" onLogout={async()=>{}} requestedLocale={null} onLocaleApplied={()=>{}}/>:new URLSearchParams(location.search).has("settings")?<SettingsFixture/>:new URLSearchParams(location.search).has("knowledge")?<WorldKnowledge adventure={{id:"synthetic-adventure",user_id:"synthetic-user",target_language:"es",target_locale:"es-ES",instruction_locale:"pt-BR",goal:"travel",goal_detail:"",self_reported_level:"beginner",daily_minutes:15,created_at:"2026-01-01"}} world="island" title="Ilha" onExit={()=>{}}/>:<Studio onExit={()=>{}}/>}</section></main></UiProvider>);