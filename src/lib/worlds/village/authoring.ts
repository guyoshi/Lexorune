// Village (world 2) configuration for the shared authoring factory.
// Manifest construction lives in ../shared/authoring.ts; this file declares
// only the Village strings and sources, preserved exactly.
import {villageStudyPhases} from "../../village-study.ts";
import {villageReference} from "./reference-activities.ts";
import {makeAuthoring} from "../shared/authoring.ts";
const authoring=makeAuthoring({
 label:"Village",
 studyPhases:villageStudyPhases,
 reference:villageReference,
 unitSource:"src/lib/village-study.ts",
 evidenceNote:"Independent Village verification pending.",
 assessmentEngine:"VillageReferenceLesson preview; fixed-v1 legacy server bank unchanged; official multimodal unification pending",
 sources:["src/VillageReferenceLesson.tsx","src/lib/worlds/village/reference-activities.ts","src/lib/worlds/village/reference-content.ts","src/lib/village-study.ts","src/lib/expanded-exercises.ts","src/lib/worlds/village/content.ts"]
});
export const villageManifestIds=authoring.manifestIds;
export const villageManifest=authoring.manifest;
export const villageAuthoringContext=authoring.authoringContext;
