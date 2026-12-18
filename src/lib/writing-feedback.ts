// Written-answer feedback for exercise surfaces (Studio, practice, review, knowledge).
// The whole policy lives in written-answer.ts: no local pair table, no private edit
// distance, no si/sí equivalence, and a spelling-layer match is never a clean answer.
import {writtenSurface,gradeWritten} from "./written-answer.ts";
export const normalizeWriting=(s:string)=>writtenSurface(s);
export function writingFeedback(answer:string,expected:readonly string[],locale:string):"correct"|"note"|"incorrect"{
 const graded=gradeWritten(answer,expected,{locale});
 if(graded.result!=="correct")return "incorrect";
 return graded.match==="spelling"?"note":"correct";
}
