// Supplied by Studio. Keep the lazy scene independent from the Studio's shared catalogue chunk.
import {npcCatalogue} from "../npc/catalogue";
import {albumView,availableDialogues,commitDialogue,dialogueView,residentProfile} from "../npc/engine";
export const sanctuaryNpcAdapter={cat:npcCatalogue,albumView,availableDialogues,commitDialogue,dialogueView,residentProfile};
export type SanctuaryNpcAdapter=typeof sanctuaryNpcAdapter;
