// World adapter registry for the phase study controller (Phase 5 unification).
// Each world declares, as data/capabilities, everything the controller needs:
// phases, activities, prompt, activity policy, expanded practice, routing and
// legacy aids. Cumprimentos is served by the revised route (Etapa B);
// there is no parallel greeting gate. The controller consumes the active world's adapter and never
// branches on a world name. village-study.ts/forest-study.ts keep their paths
// and exports (many consumers, incl. authoring source lists); the adapters
// below absorb them as configuration. Component bindings live in
// world-adapter-views.tsx so this module stays importable by node tests.
import type {EarlyActivity,EarlyPhase,StudyMode,SupportLocale,TargetLocale} from "./study/core.ts";
import type {GuardianDefinition,GuardianStep} from "./study/guardian.ts";
import type {LexicalSet} from "./island-lexical.ts";
import {earlyPhases,studyActivities as islandActivities,studyPrompt,contextualPracticePrompt,languageNote} from "./early-island.ts";
import {villageStudyPhases,villageActivities,villageAssessmentPrompt} from "./village-study.ts";
import {forestStudyPhases,forestActivities,forestAssessmentPrompt} from "./forest-study.ts";
import {islandGuardian,guardianSteps,islandGuardianReviewItems} from "./worlds/island/guardian.ts";
import {lexicalSetsForLocale} from "./island-lexical.ts";

export type ActivityPolicy="fixed-v1"|"adaptive-v1";
export type PromptContext={phaseId:string;activity:EarlyActivity;mode:StudyMode;variant:TargetLocale;ui:SupportLocale;study:boolean;practiceContext:string;practiceSeed:string};
export type WorldAdapter={
 id:string;
 phasePrefix:string;
 // Frozen per world: written into island_study_runs.activity_policy on insert
 // and also forced server-side (village.%/forest.% -> fixed-v1). Do not change
 // without a server migration and a specific decision.
 activityPolicy:ActivityPolicy;
 phases:(variant:TargetLocale)=>readonly EarlyPhase[];
 activities:(phase:EarlyPhase,mode:StudyMode)=>EarlyActivity[];
 prompt:(ctx:PromptContext)=>string;
 // Reference-lesson worlds: guided dialogue/creation flow, no legacy guide probing.
 referenceLessons:boolean;
 // Legacy island aids: grammar/language tip, block-create shortcut, learning
 // memory prompt, contextual scene photo, native lesson aid, native example.
 legacyAids:boolean;
 // Optional expanded practice offered after a completed practice run.
 expandedPractice:boolean;
 officialGuardian?:{phaseId:string;locales:readonly string[];world?:string};
 revisedLessonsLocales?:readonly string[];
 firstLessonPhase?:string;
 bossPhase?:string;
 guardianFeedback?:{definition:GuardianDefinition;steps:(activities:readonly EarlyActivity[])=>GuardianStep[];reviewItems:(skills:readonly string[])=>string[];readingPhase:string};
 lexicalSets?:(variant:TargetLocale)=>LexicalSet[];
 languageNote?:(phaseId:string,variant:TargetLocale,ui:SupportLocale)=>string;
};

const islandAdapter:WorldAdapter={
 id:"island",phasePrefix:"island.",activityPolicy:"adaptive-v1",
 phases:()=>earlyPhases,
 activities:islandActivities,
 prompt:({activity,mode,ui,study,practiceContext,practiceSeed})=>activity.skill?studyPrompt(activity,mode,ui):study?contextualPracticePrompt(activity,practiceContext,ui,practiceSeed):studyPrompt(activity,mode,ui),
 referenceLessons:false,legacyAids:true,expandedPractice:false,
 officialGuardian:{phaseId:"island.boss",locales:["en-GB","en-US","es-ES","es-MX"]},
 revisedLessonsLocales:["en-GB","en-US","es-ES","es-MX"],
 firstLessonPhase:"island.greet",
 bossPhase:"island.boss",
 guardianFeedback:{definition:islandGuardian,steps:guardianSteps,reviewItems:islandGuardianReviewItems,readingPhase:"island.book"},
 lexicalSets:variant=>lexicalSetsForLocale(variant),
 languageNote,
};
const villageAdapter:WorldAdapter={
 id:"village",phasePrefix:"village.",activityPolicy:"fixed-v1",
 phases:variant=>villageStudyPhases(variant),
 activities:villageActivities,
 prompt:({phaseId,activity,mode,variant,ui})=>villageAssessmentPrompt(phaseId,activity.chunk.id,variant,mode,ui),
 referenceLessons:true,legacyAids:false,expandedPractice:true,
};
const forestAdapter:WorldAdapter={
 id:"forest",phasePrefix:"forest.",activityPolicy:"fixed-v1",
 phases:variant=>forestStudyPhases(variant),
 activities:forestActivities,
 prompt:({phaseId,activity,mode,ui})=>forestAssessmentPrompt(phaseId,activity.chunk.id,mode,ui),
 referenceLessons:true,legacyAids:false,expandedPractice:false,
 officialGuardian:{phaseId:"forest.boss",locales:["en-GB","en-US","es-ES"],world:"forest"},
};

// Registry order is the course phase order the controller has always used.
export const worldAdapters:readonly WorldAdapter[]=[islandAdapter,villageAdapter,forestAdapter];
export const worldAdapterById:Record<string,WorldAdapter>=Object.fromEntries(worldAdapters.map(a=>[a.id,a]));
// Unknown prefixes fall back to the first (legacy) adapter, as the controller's
// former else-branch did.
export function adapterForPhase(phaseId:string):WorldAdapter{
 return worldAdapters.find(a=>phaseId.startsWith(a.phasePrefix))??worldAdapters[0];
}
export function allCoursePhases(variant:TargetLocale):EarlyPhase[]{
 return worldAdapters.flatMap(a=>a.phases(variant));
}
