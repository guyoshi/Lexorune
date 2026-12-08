// Dev-only Playwright fixture; not a production Vite entry point. All network data is mocked by the test.
import {createRoot} from "react-dom/client";
import {Studio} from "../src/Studio";
import {LearnerApp} from "../src/LearnerApp";
import {SettingsView} from "../src/SettingsView";
import {defaultProfile} from "../src/lib/onboarding";
import {useEffect,useState} from "react";
import {WorldKnowledge} from "../src/WorldKnowledge";
import {UiProvider} from "../src/lib/i18n";
import "../src/styles.css";
function SettingsFixture(){const [profile,setProfile]=useState({...defaultProfile("synthetic"),theme:"light" as const}),[saving,setSaving]=useState(false);useEffect(()=>{document.documentElement.dataset.theme=profile.theme;},[profile.theme]);return <SettingsView profile={profile} hasAdventure saving={saving} notice="" go={()=>{}} onPreference={p=>{setSaving(true);setTimeout(()=>{setProfile(prev=>({...prev,...p} as typeof prev));setSaving(false);},250);}} onPassword={async()=>false} onReset={async()=>false}/>;}
if(import.meta.env.DEV)createRoot(document.getElementById("root")!).render(<UiProvider><main className="shell signed-in"><section className="panel">{new URLSearchParams(location.search).has("account")?<LearnerApp userId="synthetic-user" onLogout={async()=>{}} requestedLocale={null} onLocaleApplied={()=>{}}/>:new URLSearchParams(location.search).has("settings")?<SettingsFixture/>:new URLSearchParams(location.search).has("knowledge")?<WorldKnowledge adventure={{id:"synthetic-adventure",user_id:"synthetic-user",target_language:"es",target_locale:"es-ES",instruction_locale:"pt-BR",goal:"travel",goal_detail:"",self_reported_level:"beginner",daily_minutes:15,created_at:"2026-01-01"}} world="island" title="Ilha" onExit={()=>{}}/>:<Studio onExit={()=>{}}/>}</section></main></UiProvider>);