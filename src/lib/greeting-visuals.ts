// Discovery-only visual context, shared by both greeting curriculum revisions and all variants.
// Never infer a vocabulary answer from this catalogue during assessment.
export const greetingVisuals={
 hello:{photo:"",fallback:"meetup"},
 morning:{photo:"greeting-morning",fallback:"bakery"},
 "greet-afternoon":{photo:"greeting-afternoon",fallback:"street"},
 "greet-evening":{photo:"greeting-evening",fallback:"meetup"},
 "greet-night":{photo:"greeting-night",fallback:"meetup"},
 bye:{photo:"greeting-bye",fallback:"departure"},
 "greet-day":{photo:"greeting-bye",fallback:"departure"}
} as const;
export function greetingVisualFor(phase:string,chunk:string){return phase==="island.greet"&&Object.hasOwn(greetingVisuals,chunk)?greetingVisuals[chunk as keyof typeof greetingVisuals]:undefined;}
