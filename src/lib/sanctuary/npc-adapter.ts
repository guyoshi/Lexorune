// Supplied by Studio. Keep the lazy scene independent from the Studio's shared catalogue chunk.
import {npcCatalogue} from "../npc/catalogue";
import {albumView,availableDialogues,commitDialogue,dialogueView,residentProfile,residentCompanionship,optionalScenes} from "../npc/engine";
export const sanctuaryNpcAdapter={cat:npcCatalogue,albumView,availableDialogues,commitDialogue,dialogueView,residentProfile,residentCompanionship,optionalScenes};
export type SanctuaryNpcAdapter=typeof sanctuaryNpcAdapter;
