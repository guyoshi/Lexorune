import {goalSubCode} from "./goal-context.ts";
// Scene only: no alteration of chunks, prompts, answer keys or assessment.
// The existing goal categories and existing ApplicationScene artwork are reused.
const scenes:Record<string,string>={travel:"station",work:"meetup",everyday:"meetup",study:"information",culture:"cafe"};
const specific:Record<string,string>={"travel:family":"meetup","travel:move":"information","work:clients":"information","work:interview":"meetup","work:meetings":"meetup","study:exchange":"station","culture:books":"cafe"};
export function personalisedGreetingScene(goal:string,detail:string|null|undefined,fallback:string,mode:string,chunkId:string){
 // Limit pilot to general greetings; preserve time-of-day, departure and
 // independent transfer/retention contexts and all authored semantic cues.
 if(mode!=="practice"||chunkId!=="hello")return fallback;
 const code=goalSubCode(goal,detail);
 return (code?specific[goal+":"+code]:undefined)??scenes[goal]??fallback;
}
