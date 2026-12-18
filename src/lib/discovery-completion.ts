// Completion is navigation metadata, not a phase approval or proof of pronunciation.
type Scope={id:string;target_locale:string};
const valid=(id:string)=>/^(island|village|forest)\.(extra|postcard|secret\.phonetics)\.\d{2}$/.test(id);
export const discoveryCompletionKey=(a:Scope,id:string)=>"lexorune:optional-completed:v1:"+a.id+":"+a.target_locale+":"+id;
export function isDiscoveryCompleted(a:Scope,id:string){if(!valid(id))return false;try{return localStorage.getItem(discoveryCompletionKey(a,id))==="true";}catch{return false;}}
export function markDiscoveryCompleted(a:Scope,id:string){if(!valid(id))return false;try{localStorage.setItem(discoveryCompletionKey(a,id),"true");return true;}catch{return false;}}
const startedKey=(a:Scope,id:string)=>"lexorune:optional-started:v1:"+a.id+":"+a.target_locale+":"+id;
export function markDiscoveryStarted(a:Scope,id:string){if(!valid(id))return false;try{localStorage.setItem(startedKey(a,id),"true");return true;}catch{return false;}}
function started(a:Scope,id:string){try{return localStorage.getItem(startedKey(a,id))==="true";}catch{return false;}}
// Existing historical checks are preserved; an encounter started in the new model must actually reach the end.
export function completedDiscoveries(a:Scope,ids:readonly string[],previous:readonly string[]=[]){return ids.filter(id=>isDiscoveryCompleted(a,id)||previous.includes(id)&&!started(a,id));}
