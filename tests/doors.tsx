import {createRoot} from "react-dom/client";
import {RoomExperience} from "../src/RoomExperience";
import {doorGames} from "../src/lib/collections/enchanted-doors";
import {installSfx} from "../src/lib/sfx";
import "../src/styles.css";
const item=doorGames.find(g=>g.locale===location.search.slice(1))!;
if(import.meta.env.DEV&&item){
 installSfx();
 const node=createRoot(document.getElementById("root")!);
 node.render(<RoomExperience kind="games" variant={item.locale} approved={item.requiredPhases} preview previewItems={doorGames} onExit={()=>node.unmount()}/>);
}
