import type {LicensedNativeClip} from "./native-examples.ts";
export type StagedNativeClip=LicensedNativeClip&{reviewKey:string;sense:string};
// Empty until lawful, local MP4 and VTT assets have been prepared and verified.
// External candidates NEVER become learner media merely because a review is approved.
// Kept apart from the review/editorial modules so lessons do not download research notes.
export const stagedNativeClips:readonly StagedNativeClip[]=Object.freeze([]);
