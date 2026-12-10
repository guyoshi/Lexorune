// Dev-only visual fixture. No authenticated account, writes or production entry.
import {createRoot} from "react-dom/client";
import {RoomExperience} from "../src/RoomExperience";
import {UiProvider} from "../src/lib/i18n";
import {collectionCatalogue} from "../src/lib/collections/catalogue";
import {mercadoPreviewGames} from "../src/lib/collections/mercado-encantado";
import {cinemaSources} from "../src/lib/collections/cinema-sources";
import type {RoomKind} from "../src/lib/collections/model";
import "../src/styles.css";
const q=new URLSearchParams(location.search),requested=q.get("kind"),kind:RoomKind=requested==="games"||requested==="cinema"?requested:"library";
const variant=q.get("variant")??"en-GB";
const items=[...collectionCatalogue,...mercadoPreviewGames];
const approved=[...new Set([...items.flatMap(i=>i.requiredPhases),...cinemaSources.flatMap(i=>i.requiredPhases)])];
document.documentElement.dataset.theme="light";
createRoot(document.getElementById("root")!).render(<UiProvider><RoomExperience kind={kind} variant={variant} approved={approved} preview previewItems={kind==="games"?items:undefined} onExit={()=>{}}/></UiProvider>);
