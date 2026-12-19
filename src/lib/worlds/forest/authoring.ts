// Forest (world 3) configuration for the shared authoring factory.
// Manifest construction lives in ../shared/authoring.ts; this file declares
// only the Forest strings and sources, preserved exactly.
import {forestStudyPhases} from "../../forest-study.ts";
import {forestReference} from "./reference-activities.ts";
import {makeAuthoring} from "../shared/authoring.ts";
const authoring=makeAuthoring({
 label:"Forest",
 studyPhases:forestStudyPhases,
 reference:forestReference,
 unitSource:"src/lib/forest-study.ts",
 evidenceNote:"Independent Forest verification pending.",
 assessmentEngine:"ForestReferenceLesson preview; fixed-v1 legacy server bank unchanged; official multimodal unification pending",
 sources:["src/EarlyIslandLab.tsx","src/lib/worlds/forest/reference-activities.ts","src/lib/worlds/village/reference-content.ts","src/lib/forest-study.ts","src/lib/expanded-exercises.ts","src/lib/worlds/village/content.ts"]
});
export const forestManifestIds=authoring.manifestIds;
export const forestManifest=authoring.manifest;
export const forestAuthoringContext=authoring.authoringContext;
