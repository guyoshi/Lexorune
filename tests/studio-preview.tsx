// Dev-only Playwright fixture; not a production Vite entry point. All network data is mocked by the test.
import {createRoot} from "react-dom/client";
import {Studio} from "../src/Studio";
import {UiProvider} from "../src/lib/i18n";
import "../src/styles.css";
if(import.meta.env.DEV)createRoot(document.getElementById("root")!).render(<UiProvider><main className="shell signed-in"><section className="panel"><Studio onExit={()=>{}}/></section></main></UiProvider>);