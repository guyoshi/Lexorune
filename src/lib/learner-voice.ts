// Display-only vocative. Never use the learner name in answer keys, audio models or AI payloads.
export function learnerName(value:string|null|undefined):string{
 return (value??"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,80).trim();
}
export function addressLearner(text:string,value:string|null|undefined,enabled=true):string{
 const name=learnerName(value);
 if(!enabled||!name||!text.trim())return text;
 const match=text.match(/([.!?…]+)$/);
 return match?text.slice(0,-match[0].length)+", "+name+match[0]:text+", "+name;
}
// Stable across refreshes and renders; alternate rather than address on every exercise.
export function nameOnExercise(ordinal:number,channel:"instruction"|"feedback"="instruction"){
 return Number.isInteger(ordinal)&&ordinal>=0&&ordinal%5===(channel==="instruction"?2:4);
}
