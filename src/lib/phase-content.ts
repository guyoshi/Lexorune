import {PHASE_ID,CONTENT_VERSION,steps,chunks} from "./practice";
import type {Step} from "./practice";
// Registry is intentionally opt-in: a blueprint does not make a phase playable.
export type PhaseContent={id:string;version:number;steps:readonly Step[];chunks:typeof chunks};
const first:PhaseContent={id:PHASE_ID,version:CONTENT_VERSION,steps,chunks};
export function phaseContent(id:string,version:number):PhaseContent|undefined{
 return id===first.id&&version===first.version?first:undefined;
}
