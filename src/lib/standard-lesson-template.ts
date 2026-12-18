import type {ActivityKind,StudyMode} from "./study/core.ts";
import type {AudioState} from "./speech.ts";

// Common presentation/interaction policy, independent of receipt transport.
export function standardLessonState({kind,mode,audio,answer,busy=false,silent=false,recordingReady=false,feedback=false}:{kind:ActivityKind;mode:StudyMode;audio:AudioState;answer:string;busy?:boolean;silent?:boolean;recordingReady?:boolean;feedback?:boolean}){
 const study=mode==="practice",graded=kind!=="discover"&&kind!=="repeat",heard=audio==="played"||audio==="fallback";
 return {graded,showModel:study&&!graded||kind==="listen"&&audio==="fallback",showMeaning:study&&!graded,explore:study&&kind==="discover"&&!feedback,listen:kind==="listen"&&!feedback,textAlternative:kind==="listen"&&!heard&&!feedback,textFallback:(kind==="listen"||kind==="discover")&&audio==="fallback"&&!feedback,record:kind==="repeat"&&!silent&&!feedback,choices:kind==="choose"||kind==="listen"&&heard,skipSpeech:kind==="repeat"&&(!recordingReady||silent)&&!feedback,canSubmit:!busy&&!feedback&&(kind==="repeat"?recordingReady&&!silent:graded?!!answer.trim()&&(kind!=="listen"||heard):true)};
}
