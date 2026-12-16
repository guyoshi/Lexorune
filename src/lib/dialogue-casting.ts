// Stable role casting; never infer a character's age from an isolated phrase.
// Shared by playback and generation. Children are opt-in only for an explicitly child-oriented scene.
export const adultCourseRoles=["man-1","man-2","man-3","woman-1","woman-2","woman-3"] as const;
export type DialogueRole=typeof adultCourseRoles[number]|"boy-teen"|"girl-teen"|"old-man"|"old-woman"|"boy-child"|"girl-child"|"rune"|"lexo";
export const lessonDialogueRoles:Readonly<Record<string,DialogueRole>>={
 "island.greet": "woman-1",
 "island.courtesy.1": "man-2",
 "island.courtesy.2": "woman-2",
 "island.name.1": "girl-teen",
 "island.name.2": "boy-teen",
 "island.repair.1": "man-3",
 "island.repair.2": "woman-3",
 "island.repair.3": "woman-3",
 "island.state.1": "woman-1",
 "island.state.2": "man-2",
 "island.identify.1": "woman-2",
 "island.identify.2": "old-man",
 "island.have.1": "man-3",
 "island.have.2": "woman-3",
 "island.have.3": "man-1",
 "island.need.1": "woman-1",
 "island.need.2": "man-2",
 "island.need.4": "old-woman",
 "island.need.3": "woman-2",
 "island.location.1": "man-3",
 "island.location.2": "woman-3",
 "island.location.3": "man-1",
 "island.help.1": "woman-1",
 "island.help.2": "woman-2",
 "island.help.3": "man-3"
};
export const villageLessonDialogueRoles:Readonly<Record<string,DialogueRole>>={"village.identity":"woman-1","village.alphabet":"man-2","village.people":"woman-2","village.description":"man-3","village.objects":"woman-3","village.home":"man-1","village.ability":"woman-1","village.questions":"man-2","village.agreement":"woman-2","village.presentforms":"man-3","village.profile":"woman-3"};
export const overheardDialogueRoles:Readonly<Record<string,readonly [DialogueRole,DialogueRole]>>={"greetings":["man-1","woman-2"],"cafe":["woman-3","man-2"],"courtesy":["woman-1","man-3"],"origins":["man-2","woman-2"],"feelings":["woman-2","man-1"],"directions":["man-3","woman-3"],"village-origin":["woman-1","man-1"],"village-contact":["man-2","woman-2"],"village-shops":["woman-3","man-3"],"village-skills":["man-1","woman-1"],"village-work":["woman-2","man-2"],"village-speaking":["man-3","woman-3"]};
export const forestLessonDialogueRoles:Readonly<Record<string,DialogueRole>>={"forest.routine":"man-2","forest.thirdperson":"woman-2","forest.time":"man-3","forest.frequency":"woman-3","forest.likes":"man-1","forest.now":"woman-1","forest.weather":"man-2","forest.pronunciation":"woman-2","forest.reflexive":"man-3","forest.schedule":"woman-3"};
export function lessonDialogueRole(lesson:string):DialogueRole{return lessonDialogueRoles[lesson]??villageLessonDialogueRoles[lesson]??forestLessonDialogueRoles[lesson]??"woman-1";}
export function overheardDialogueRole(scene:string,speaker:0|1):DialogueRole{return (overheardDialogueRoles[scene]??["man-1","woman-1"])[speaker];}
