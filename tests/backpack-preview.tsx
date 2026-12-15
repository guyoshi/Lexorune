// Synthetic visual fixture, no account, database, or real learner evidence.
import {createRoot} from "react-dom/client";
import {useState} from "react";
import {BackpackScene} from "../src/BackpackScene";
import type {BackpackObject} from "../src/BackpackScene";
import {UiProvider} from "../src/lib/i18n";
import {PageHeader} from "../src/PageHeader";
import "../src/styles.css";
const q=new URLSearchParams(location.search);
document.documentElement.dataset.theme=q.get("theme")==="dark"?"dark":"light";
function Preview(){
 const [object,setObject]=useState<BackpackObject|null>(null),[last,setLast]=useState<BackpackObject|null>(null);
 return <main className="shell signed-in"><div className="panel"><div className="bag-screen">{object?<section className="bag pack-inner"><PageHeader title={object} onBack={()=>setObject(null)}/><output data-open-object>{object}</output></section>:<section className="bag pack-home"><PageHeader title="Backpack preview"/><BackpackScene due={q.has("empty")?0:3} hasResidents onOpen={id=>{setLast(id);setObject(id);}} returnFocus={last}/></section>}</div></div></main>;
}
createRoot(document.getElementById("root")!).render(<UiProvider><Preview/></UiProvider>);
