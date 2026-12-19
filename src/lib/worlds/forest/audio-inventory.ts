// Forest (world 3) configuration for the shared audio-inventory factory:
// study phases and reference activities only; the Forest inventory has no
// discovery/Guardian extras.
import {forestStudyPhases} from "../../forest-study.ts";
import {forestReferenceActivities} from "./reference-activities.ts";
import {makeAudioInventory} from "../shared/audio-inventory.ts";
export const forestAudioInventory=makeAudioInventory({
 studyPhases:forestStudyPhases,
 referenceActivities:forestReferenceActivities
});
