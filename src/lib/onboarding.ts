export const languages = [
 ['pt-BR','Português (Brasil)'],['pt-PT','Português (Portugal)'],['en-GB','Inglês (Reino Unido)'],['en-US','Inglês (Estados Unidos)'],['es-ES','Espanhol (Espanha)'],['es-MX','Espanhol (México)'],['es','Espanhol'],['en','Inglês'],['fr','Francês'],['it','Italiano'],['de','Alemão'],['ja','Japonês'],['zh','Mandarim'],['ko','Coreano'],['ar','Árabe'],['ru','Russo'],['other','Outro']
] as const;
export const supportedInstruction=languages.filter(x=>x[0]==='pt-BR'||x[0]==='en-GB');
export const goals=[['travel','Viajar'],['work','Trabalhar'],['everyday','Conversar no dia a dia'],['study','Estudar'],['culture','Conhecer outras culturas'],['other','Outro']] as const;
export const levels=[['beginner','Estou começando do zero'],['some','Sei algumas palavras e frases'],['intermediate','Já consigo conversar um pouco'],['advanced','Já me comunico com facilidade'],['unsure','Não sei ainda']] as const;
export const targets=[['en-GB','Inglês britânico'],['en-US','Inglês americano'],['es-ES','Espanhol da Espanha'],['es-MX','Espanhol do México']] as const;
// Por ora só estes sotaques podem ser escolhidos; os demais continuam válidos para aventuras já criadas.
export const selectableTargets=['en-GB','es-ES'];
// Outros idiomas conhecidos: só o idioma (sem sotaque), com nível. Guardado como "codigo:nivel" em known_languages.
export const knownLanguageOptions=[['pt','Português','🇧🇷','Portuguese'],['en','Inglês','🇬🇧','English'],['es','Espanhol','🇪🇸','Spanish'],['fr','Francês','🇫🇷','French'],['it','Italiano','🇮🇹','Italian'],['de','Alemão','🇩🇪','German'],['ja','Japonês','🇯🇵','Japanese'],['zh','Mandarim','🇨🇳','Mandarin'],['ko','Coreano','🇰🇷','Korean'],['ar','Árabe','🇸🇦','Arabic'],['ru','Russo','🇷🇺','Russian']] as const;
export const knownLevels=[['basic','Básico','Basic'],['intermediate','Intermediário','Intermediate'],['advanced','Avançado','Advanced'],['native','Nativo','Native']] as const;
export type KnownLanguage={code:string;level:string};
export function parseKnown(list:readonly string[]):KnownLanguage[]{
 const seen=new Set<string>(),out:KnownLanguage[]=[];
 for(const raw of list){const [c,lv]=raw.split(':');const code=c.split('-')[0];if(!knownLanguageOptions.some(x=>x[0]===code)||seen.has(code))continue;seen.add(code);out.push({code,level:knownLevels.some(x=>x[0]===lv)?lv:'basic'});}
 return out;
}
export function formatKnown(list:readonly KnownLanguage[]){return list.map(x=>x.code+':'+x.level);}
export function languageFlag(code:string){return knownLanguageOptions.find(x=>x[0]===code.split('-')[0])?.[2]??'';}
export function uiFlag(locale:string){return locale==='en-GB'?'🇬🇧':'🇧🇷';}

export type Profile={user_id:string;interface_locale:'pt-BR'|'en-GB';display_name:string;birth_date?:string|null;origin_country:string;residence_country:string;native_language:string;known_languages:string[];preferred_ai:'chatgpt'|'claude'|'gemini'|'other';theme:'auto'|'light'|'dark';sound_enabled:boolean;onboarding_complete:boolean};
export type AdventureInput={target_language:string;target_locale:string;instruction_locale:string;goal:string;goal_detail:string;self_reported_level:string;daily_minutes:15|30};
export type Adventure=AdventureInput&{id:string;user_id:string;created_at:string};
export function defaultProfile(user_id:string):Profile{return {user_id,interface_locale:'pt-BR',display_name:'',birth_date:null,origin_country:'',residence_country:'',native_language:'other',known_languages:[],preferred_ai:'chatgpt',theme:'light',sound_enabled:true,onboarding_complete:false};}
export function defaultAdventure():AdventureInput{return {target_language:'',target_locale:'',instruction_locale:'',goal:'',goal_detail:'',self_reported_level:'',daily_minutes:15};}
export function langLabel(code:string){return languages.find(x=>x[0]===code)?.[1]??code;}
export function targetLabel(code:string){return targets.find(x=>x[0]===code)?.[1]??code;}
export function chooseTarget(a:AdventureInput,locale:string):AdventureInput{
 if(!targets.some(t=>t[0]===locale))return a;
 const language=locale.split('-')[0];
 return {...a,target_language:language,target_locale:locale,instruction_locale:a.instruction_locale};
}
export function validAdventure(a:AdventureInput){
 return targets.some(t=>t[0]===a.target_locale)&&a.target_language===a.target_locale.split('-')[0]&&supportedInstruction.some(t=>t[0]===a.instruction_locale)&&goals.some(t=>t[0]===a.goal)&&levels.some(t=>t[0]===a.self_reported_level)&&[15,30].includes(a.daily_minutes)&&a.goal_detail.length<=240;
}
export function validBirthDate(value:string|null|undefined,now=new Date()){if(!value)return true;if(!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<"1900-01-01")return false;const d=new Date(value+"T00:00:00Z"),today=[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value&&value<=today;}
export function validProfile(p:Profile){return validBirthDate(p.birth_date)&&p.display_name.trim().length>0&&p.display_name.length<=80&&languages.some(t=>t[0]===p.native_language)&&p.known_languages.length<=12&&(p.origin_country.trim().length>0||p.residence_country.trim().length>0)&&p.origin_country.length<=80&&p.residence_country.length<=80;}
export function readDraft<T>(key:string,fallback:T):T{try{const raw=sessionStorage.getItem(key);if(!raw)return fallback;const parsed=JSON.parse(raw);return parsed&&typeof parsed==='object'?{...fallback,...parsed}:fallback;}catch{return fallback;}}
export function saveDraft(key:string,value:unknown){try{sessionStorage.setItem(key,JSON.stringify(value));}catch{/* storage unavailable */}}
export function clearDraft(key:string){try{sessionStorage.removeItem(key);}catch{/* storage unavailable */}}

// Conservative suggestion, not a statement of the learner's actual first language.
// Ambiguous or unsupported countries stay unknown; never infer from residence or UI.
const countryLanguage:Record<string,string>={BR:"pt-BR",PT:"pt-PT",GB:"en-GB",US:"en-US",ES:"es-ES",MX:"es-MX",AR:"es",CL:"es",CO:"es",PE:"es",UY:"es",EC:"es",VE:"es",CR:"es",PA:"es",CU:"es",DO:"es",HN:"es",SV:"es",NI:"es",AU:"en",NZ:"en",FR:"fr",IT:"it",DE:"de",AT:"de",JP:"ja",KR:"ko",RU:"ru",CN:"zh",SA:"ar",EG:"ar",JO:"ar"};
export function suggestNativeLanguage(originCode:string):string{return countryLanguage[originCode]??"other";}
// Países com mais de uma língua comum: a língua nativa é perguntada no cadastro.
const multiLanguage:Record<string,string[]>={CA:["en","fr"],CH:["de","fr","it"],BE:["fr","de"],LU:["fr","de"]};
export function nativeChoices(originCode:string):string[]{return multiLanguage[originCode]??[];}
export function nativeFromBase(base:string,originCode=""){return base==="pt"?(originCode==="PT"?"pt-PT":"pt-BR"):base;}
export type ProfileDraft={profile:Profile;step:number;version?:number;localeChosen?:boolean};
export function upgradeProfileDraft(draft:ProfileDraft,initial:Profile):ProfileDraft{
 const profile={...initial,...draft.profile,user_id:initial.user_id};
 profile.interface_locale=profile.interface_locale==='en-GB'?'en-GB':'pt-BR';
 const previous=Math.max(0,Math.min(draft.version===3?4:5,Math.trunc(Number(draft.step)||0)));
 const localeChosen=draft.version===2||draft.version===3?draft.localeChosen===true:initial.onboarding_complete;
 if(!initial.onboarding_complete&&draft.version!==3&&!(draft.version===2&&previous>=4)){
  profile.native_language=suggestNativeLanguage(profile.origin_country);
 }
 const mapped=draft.version===3?previous:draft.version===2?previous>=3?Math.max(3,previous-1):previous:previous>0?1:0;
 return {profile,version:3,localeChosen,step:!localeChosen&&mapped>0?1:mapped};
}

// Never forward database metadata (created_at, user_id, or future read-only columns).
export function editableProfile(p:Profile){return {display_name:p.display_name,birth_date:p.birth_date??null,interface_locale:p.interface_locale,origin_country:p.origin_country,residence_country:p.residence_country,native_language:p.native_language,known_languages:p.known_languages,preferred_ai:p.preferred_ai,theme:p.theme,sound_enabled:p.sound_enabled,onboarding_complete:p.onboarding_complete};}
export function preferencePatch(change:Partial<Profile>){const result:Partial<Pick<Profile,"interface_locale"|"native_language"|"theme"|"sound_enabled">>={};if(change.interface_locale!==undefined)result.interface_locale=change.interface_locale;if(change.native_language!==undefined)result.native_language=change.native_language;if(change.theme!==undefined)result.theme=change.theme;if(change.sound_enabled!==undefined)result.sound_enabled=change.sound_enabled;return result;}

 // First-journey target is a temporary handoff, never a new profile/database field.
export type FirstProfileDraft=ProfileDraft&{firstTarget?:string};
export function firstTargetKey(userId:string){return "lexorune:first-target:"+userId;}
export function validFirstTarget(value:unknown):value is string{return typeof value==="string"&&selectableTargets.includes(value);}
export function upgradeFirstProfileDraft(draft:FirstProfileDraft,initial:Profile):FirstProfileDraft{
 const firstTarget=validFirstTarget(draft.firstTarget)?draft.firstTarget:"";
 if(draft.version===4){
  const step=Math.max(0,Math.min(5,Math.trunc(Number(draft.step)||0)));
  return {...draft,profile:{...initial,...draft.profile,user_id:initial.user_id},version:4,firstTarget,step:!draft.localeChosen&&step>0?1:!firstTarget&&step>3?3:step};
 }
 const old=upgradeProfileDraft(draft,initial);
 return {...old,version:4,firstTarget,step:Math.min(old.step,3)};
}
export type AdventureDraft={input:AdventureInput;step:number;firstTarget?:string};
export function adventureWizardOrder(editing:boolean,firstTarget?:string){
 return editing?[0,1,3,4]:validFirstTarget(firstTarget)?[2,1,3,4]:[0,1,2,3,4];
}
export function prepareAdventureDraft(draft:AdventureDraft,firstTarget?:string):AdventureDraft{
 if(!validFirstTarget(firstTarget))return draft;
 if(draft.firstTarget===firstTarget&&draft.input.target_locale===firstTarget)return draft;
 const same=draft.input.target_locale===firstTarget;
 return {input:chooseTarget(same?draft.input:defaultAdventure(),firstTarget),step:0,firstTarget};
}

// v5 uses semantic step IDs; preserve legacy answers when removing redundant questions.
export function profileWizardOrder(seed?:string){return validFirstTarget(seed)?[0,2,4]:[0,2,3,4];}
export function prepareFirstProfileDraft(draft:FirstProfileDraft,initial:Profile,seed?:string):FirstProfileDraft{
 const old=draft.version===5?draft:upgradeFirstProfileDraft(draft,initial),profile={...initial,...old.profile,user_id:initial.user_id,interface_locale:initial.interface_locale,theme:initial.theme};
 const firstTarget=validFirstTarget(seed)?seed:validFirstTarget(old.firstTarget)?old.firstTarget:"";
 const order=profileWizardOrder(seed);let step=old.step===1?2:old.step===5?4:old.step;
 if(!profile.display_name.trim()||!validBirthDate(profile.birth_date))step=0;
 else if(!(profile.origin_country.trim()||profile.residence_country.trim()))step=Math.min(step,2);
 else if(!firstTarget&&step>3)step=3;
 if(!order.includes(step))step=order.find(x=>x>=step)??order[0];
 return {...old,profile,version:5,localeChosen:true,firstTarget,step};
}
export function readFirstTarget(userId:string){const key=firstTargetKey(userId);try{const v=localStorage.getItem(key);if(validFirstTarget(v))return v;}catch{}const old=readDraft(key,{target:""}).target;return validFirstTarget(old)?old:"";}
export function saveFirstTarget(userId:string,target:string){if(!validFirstTarget(target))return;const key=firstTargetKey(userId);saveDraft(key,{target});try{localStorage.setItem(key,target);}catch{}}
export function clearFirstTarget(userId:string){const key=firstTargetKey(userId);clearDraft(key);try{localStorage.removeItem(key);}catch{}}
const resetTargetKey=(userId:string)=>"lexorune:first-target-reset:"+userId;
export function markFirstTargetReset(userId:string){try{localStorage.setItem(resetTargetKey(userId),"1");}catch{}try{sessionStorage.setItem(resetTargetKey(userId),"1");}catch{}}
export function initialTargetAfterReset(userId:string,target:unknown){try{if(localStorage.getItem(resetTargetKey(userId))==="1")return "";}catch{}try{if(sessionStorage.getItem(resetTargetKey(userId))==="1")return "";}catch{}return validFirstTarget(target)?target:"";}
