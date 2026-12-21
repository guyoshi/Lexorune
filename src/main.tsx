import {installHaptics} from "./lib/haptics";
import {installMobileViewport} from "./lib/mobile-viewport";
import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

import "./styles.css";
import {captureFunnelSource,markFunnelOpened} from "./lib/funnel-events";
captureFunnelSource();markFunnelOpened();
import {installSfx} from "./lib/sfx";
import {applyPerf} from "./lib/performance";
applyPerf();
const lab=import.meta.env.DEV&&new URLSearchParams(location.search).get("lab")==="early-island";
if(lab)document.getElementById("lexo-boot")?.remove();
const EarlyIslandLab=lazy(()=>import("./EarlyIslandLab").then(m=>({default:m.EarlyIslandLab})));
createRoot(document.getElementById("root")!).render(<StrictMode>{lab?<Suspense fallback={null}><EarlyIslandLab/></Suspense>:<App/>}</StrictMode>);
installSfx();
installHaptics();installMobileViewport();
if (import.meta.env.PROD && "serviceWorker" in navigator) {
 window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{/* Web app still works without SW. */});});
}
