// Explicit learner requests join the existing spaced-review planner, never create
// a single-answer quiz or an approval. Device-local queue; confirmed graded receipt consumes a request.
import type {JourneyScope} from "./daily-journey.ts";
const key=(a:JourneyScope)=>"lexorune:manual-review:v1:"+a.id+":"+a.target_locale;
export function parseManualReview(value:unknown):string[]{
 return Array.isArray(value)?[...new Set(value.filter((x):x is string=>typeof x==="string"&&/^[a-z0-9][a-z0-9-]{0,119}$/.test(x)))].slice(0,5000):[];
}
export function readManualReview(a:JourneyScope):string[]{try{return parseManualReview(JSON.parse(localStorage.getItem(key(a))??"[]"));}catch{return [];}}
function save(a:JourneyScope,items:string[]){try{localStorage.setItem(key(a),JSON.stringify(items));return items;}catch{return readManualReview(a);}}
export function requestManualReview(a:JourneyScope,id:string,known:readonly string[]):string[]{const items=readManualReview(a);if(!known.includes(id)||items.includes(id))return items;return save(a,parseManualReview([...items,id]));}
export function completeManualReview(a:JourneyScope,id:string){const items=readManualReview(a);if(items.includes(id))save(a,items.filter(x=>x!==id));}
