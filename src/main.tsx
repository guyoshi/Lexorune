import {installHaptics} from "./lib/haptics";
import {installMobileViewport} from "./lib/mobile-viewport";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { EarlyIslandLab } from "./EarlyIslandLab";
import "./styles.css";
import {installSfx} from "./lib/sfx";
const lab=import.meta.env.DEV&&new URLSearchParams(location.search).get("lab")==="early-island";
createRoot(document.getElementById("root")!).render(<StrictMode>{lab?<EarlyIslandLab/>:<App/>}</StrictMode>);
installSfx();
installHaptics();installMobileViewport();
if (import.meta.env.PROD && "serviceWorker" in navigator) {
 window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{/* Web app still works without SW. */});});
}
