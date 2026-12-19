import {roomPresentation,bookActionSounds} from "./collections/presentation.ts";
import type {RoomEffect} from "./collections/presentation.ts";
import type {RoomKind} from "./collections/model.ts";
import {haptic} from "./haptics.ts";
// Creator-selected game audio. Course pronunciation is independent.
const file=(name:string)=>"/audio/sfx/"+name+".mp3";
export const SFX={
 tap:file("ui-click"),nav:file("ui-transition"),select:file("ui-map-select"),back:file("ui-back"),
 unlock:file("map-unlock"),discovery:file("map-discovery"),worldDiscovery:file("world-discovery"),correct:file("answer-correct"),correctAlt:file("answer-correct-alt"),
 note:file("answer-correct-alt"),incorrect:file("answer-incorrect"),complete:file("activity-complete"),
 victory:file("stage-victory"),confetti:file("celebration-confetti"),applause:file("celebration-applause"),reward:file("skill-reward"),
 reviewComplete:file("review-complete"),dailyGoal:file("daily-goal"),bossVictory:file("major-victory-welcome"),portal:file("world-portal"),
 welcome:file("major-victory-welcome"),tip:file("tip-important"),help:file("tip-help"),tipClose:file("tip-important-close"),helpClose:file("tip-help-close"),bossLaugh:file("boss-laugh"),popup:file("popup-notification"),launch:file("app-opening"),messageReceived:file("lexo-message-received"),
 lxSpeechLow:file("lexovila-speech-low"),lxSpeechMid:file("lexovila-speech-mid"),lxSpeechHigh:file("lexovila-speech-high"),lxSelect:file("lexovila-actor-select"),lxOpen:file("lexovila-dialogue-open"),lxClose:file("lexovila-dialogue-close"),lxWord:file("lexovila-word-tap"),lxTranslate:file("lexovila-translate"),lxTranslateOff:file("lexovila-translate-off"),huntTap:file("hunt-tap"),huntFound:file("hunt-found"),huntCombo:file("hunt-combo"),cdTick:file("cd-tick"),lxHouse:file("lexovila-house-appear")
} as const;
export type SfxName=keyof typeof SFX;
export type AudioScene="silent"|"onboarding"|"world"|"archipelago"|"village"|"forest"|"city"|"desert"|"library"|"cinema"|"games"|"sanctuary-base"|"sanctuary-harmony"|"sanctuary-rhythm"|"sanctuary-full";
// Preserve the four official Lexovila tracks; use this only if a track cannot load.
const lexovilaAmbience={url:"/audio/ambience/village.mp3",volume:.24} as const;
export const sceneTracks={silent:null,onboarding:{url:"/audio/music/onboarding.mp3",volume:.12},world:{url:"/audio/music/world-map.mp3",volume:.16},archipelago:{url:"/audio/ambience/archipelago-sea.mp3",volume:.055},village:{url:"/audio/ambience/village.mp3",volume:.055},forest:{url:"/audio/ambience/forest.mp3",volume:.055},city:{url:"/audio/ambience/city.mp3",volume:.055},desert:{url:"/audio/ambience/desert.mp3",volume:.055},library:roomPresentation.library.music,"sanctuary-base":{url:"/audio/music/Lexoville%20(Layer%201%20-%20Base).m4a",volume:.14},"sanctuary-harmony":{url:"/audio/music/Lexoville%20(Layer%202%20-%20Harmony).m4a",volume:.14},"sanctuary-rhythm":{url:"/audio/music/Lexoville%20(Layer%203%20-%20Rhythm).m4a",volume:.14},"sanctuary-full":{url:"/audio/music/Lexoville%20(Full%20-%20Seamless%20Loop).m4a",volume:.14},cinema:null,games:roomPresentation.games.ambience} as const;
export const CROSSFADE_SECONDS=1.2;
const preferenceKey="lexorune:sound-enabled";
function savedPreference(){try{return typeof localStorage==="undefined"||localStorage.getItem(preferenceKey)!=="0";}catch{return true;}}
export type GameMix={musicEnabled:boolean;musicVolume:number;effectsVolume:number;autoplayEnabled:boolean};
export const defaultGameMix:GameMix={musicEnabled:true,musicVolume:16,effectsVolume:30,autoplayEnabled:true};
export function normaliseGameMix(value:unknown):GameMix{const v=value&&typeof value==="object"?value as Partial<GameMix>:{};const level=(n:unknown,d:number)=>typeof n==="number"&&Number.isFinite(n)?Math.round(Math.max(0,Math.min(100,n))):d;return {musicEnabled:typeof v.musicEnabled==="boolean"?v.musicEnabled:defaultGameMix.musicEnabled,musicVolume:level(v.musicVolume,16),effectsVolume:level(v.effectsVolume,30),autoplayEnabled:typeof v.autoplayEnabled==="boolean"?v.autoplayEnabled:defaultGameMix.autoplayEnabled};}
const mixKey="lexorune:game-mix-v1";
function readMix(){try{return normaliseGameMix(JSON.parse(localStorage.getItem(mixKey)??"null"));}catch{return {...defaultGameMix};}}
let mix=readMix();
export function gameMix(){return {...mix};}
export function updateGameMix(patch:Partial<GameMix>){mix=normaliseGameMix({...mix,...patch});try{localStorage.setItem(mixKey,JSON.stringify(mix));}catch{}if(!mix.musicEnabled||mix.musicVolume===0)stopTracks();else{if(current)fade(current,target(current),.12);reconcileSoon();}for(const shot of shots)shot.gain.gain.value=volume(shot.name);if(launchAudio){if(mix.effectsVolume===0)stopOpening();else launchAudio.volume=volume("launch");}return gameMix();}
let enabled=savedPreference(),ctx:AudioContext|null=null,unlocked=false,launchAttempted=false,launchReady=false,desired:AudioScene="silent",epoch=0,scheduled=false;
let launchAudio:HTMLAudioElement|null=null,launchStarted=false;
const cache=new Map<string,Promise<AudioBuffer>>(),played=new Set<string>(),last:Partial<Record<SfxName,number>>={};
const shots=new Set<{source:AudioBufferSourceNode;gain:GainNode;name:SfxName}>();
const ducks=new Set<symbol>();
type Track={scene:Exclude<AudioScene,"silent">;audio:HTMLAudioElement;source:MediaElementAudioSourceNode;gain:GainNode;timer:ReturnType<typeof setTimeout>|null;volume:number;ambience?:Track;disposed?:boolean};
let current:Track|null=null,pending:Track|null=null;
const retiring=new Set<Track>();
const visible=()=>typeof document!=="undefined"&&!document.hidden;
function audioContext(){if(typeof window==="undefined")return null;if(!ctx){const AC=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!AC)return null;try{ctx=new AC();}catch{return null;}}return ctx;}
// Reuse only a context already unlocked by a trusted interaction. No autoplay-policy bypass.
export function coursePlaybackContext():AudioContext|null{return unlocked&&visible()&&ctx?.state==="running"?ctx:null;}
function stopShots(){epoch++;for(const x of shots){try{x.source.stop();x.source.disconnect();x.gain.disconnect();}catch{}}shots.clear();}
function dispose(t:Track){if(t.disposed)return;t.disposed=true;if(t.ambience){dispose(t.ambience);t.ambience=undefined;}if(t.timer!==null)clearTimeout(t.timer);t.timer=null;t.audio.pause();t.audio.removeAttribute("src");t.audio.load();try{t.source.disconnect();t.gain.disconnect();}catch{}retiring.delete(t);}
function stopTracks(){if(pending){const p=pending;pending=null;dispose(p);}if(current){dispose(current);current=null;}for(const t of [...retiring])dispose(t);}
function target(t:Track){return ducks.size||!mix.musicEnabled?0:t.volume*(mix.musicVolume/16);}
function fade(t:Track,to:number,seconds=CROSSFADE_SECONDS){if(!ctx)return;const now=ctx.currentTime,p=t.gain.gain;p.cancelScheduledValues(now);p.setValueAtTime(p.value,now);p.linearRampToValueAtTime(to,now+seconds);if(t.ambience)fade(t.ambience,to===0?0:to*t.ambience.volume/t.volume,seconds);}
function retire(t:Track,seconds=CROSSFADE_SECONDS){if(seconds<=0){dispose(t);return;}retiring.add(t);fade(t,0,seconds);t.timer=setTimeout(()=>dispose(t),seconds*1000+80);}
function reconcile(){
 if(!mix.musicEnabled||mix.musicVolume===0||!visible()){stopTracks();return;}
 if(!unlocked||!ctx||ctx.state!=="running")return;
 if(pending&&pending.scene!==desired){const p=pending;pending=null;dispose(p);}
 if(!sceneTracks[desired]){if(current){const old=current;current=null;retire(old);}return;}
 if(current?.scene===desired){return;}
 if(pending?.scene===desired)return;
 const c=ctx,scene=desired,spec=sceneTracks[scene];if(!spec||scene==="silent")return;
 try{const makeTrack=(trackSpec:{url:string;volume:number}):Track=>{const audio=new Audio(trackSpec.url);audio.preload="none";audio.loop=true;const source=c.createMediaElementSource(audio),gain=c.createGain();gain.gain.value=0;source.connect(gain).connect(c.destination);return {scene,audio,source,gain,timer:null,volume:trackSpec.volume};};const t=makeTrack(spec);pending=t;
  if(scene==="library"&&roomPresentation.library.ambience){try{const layer=makeTrack(roomPresentation.library.ambience);t.ambience=layer;void layer.audio.play().then(()=>{if(t.disposed||current!==t&&pending!==t){dispose(layer);return;}if(current===t)fade(layer,target(layer));}).catch(()=>{dispose(layer);if(t.ambience===layer)t.ambience=undefined;});}catch{/* Optional ambience must not block piano. */}}
  const ready=(track:Track)=>{if(pending!==track||!mix.musicEnabled||mix.musicVolume===0||!visible()||desired!==scene){dispose(track);return;}pending=null;const previous=current;current=track;if(previous)retire(previous);fade(track,target(track));};
  void t.audio.play().then(()=>ready(t)).catch(()=>{const stillWanted=pending===t&&desired===scene&&mix.musicEnabled&&mix.musicVolume>0&&visible();if(pending===t)pending=null;dispose(t);
   if(!stillWanted||!scene.startsWith("sanctuary-"))return;
   try{const fallback=makeTrack(lexovilaAmbience);pending=fallback;void fallback.audio.play().then(()=>ready(fallback)).catch(()=>{if(pending===fallback)pending=null;dispose(fallback);});}catch{/* Audio must never prevent study. */}
  });
 }catch{/* Audio must never prevent study. */}
}
function reconcileSoon(){if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;reconcile();});}
export function getAudioScene(){return desired;}
export const ONBOARDING_FADE_MS=450;
// Finish the registration track before revealing the atlas; hard-stop any retiring copy at the white midpoint.
export function finishOnboardingMusic(seconds=ONBOARDING_FADE_MS/1000){if(desired==="onboarding")desired="silent";if(pending?.scene==="onboarding"){const p=pending;pending=null;dispose(p);}if(current?.scene==="onboarding"){const old=current;current=null;retire(old,seconds);}if(seconds<=0)for(const track of [...retiring])if(track.scene==="onboarding")dispose(track);reconcileSoon();}
export function setAudioScene(scene:AudioScene,immediate=false){if(immediate&&scene==="silent"){desired=scene;stopTracks();stopShots();return;}if(desired===scene)return;desired=scene;reconcileSoon();}
export function setSfxEnabled(value:boolean){enabled=value;try{localStorage.setItem(preferenceKey,value?"1":"0");}catch{}if(!value){stopOpening();stopShots();}}
export function sfxEnabled(){return enabled;}
export function beginSpeechDucking(){const key=Symbol();ducks.add(key);stopOpening();stopShots();if(current)fade(current,0,.08);if(pending)fade(pending,0,.08);for(const t of retiring)fade(t,0,.08);return()=>{ducks.delete(key);if(!ducks.size&&current&&mix.musicEnabled&&visible())fade(current,target(current),.25);};}
const decodedGameSounds=new Map<string,AudioBuffer>();
export function prepareGameSounds(){const c=audioContext();if(!c)return;for(const effect of ["start","end","results"] as const){const url=roomPresentation.games.effects[effect];if(url&&!decodedGameSounds.has(url))void buffer(c,url).then(clip=>decodedGameSounds.set(url,clip)).catch(()=>{});}}
function buffer(c:AudioContext,url:string){let p=cache.get(url);if(!p){p=fetch(url,{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("audio");return r.arrayBuffer();}).then(data=>c.decodeAudioData(data));cache.set(url,p);void p.catch(()=>{if(cache.get(url)===p)cache.delete(url);});}return p;}
function volume(name:SfxName){return (["tap","nav","select","back"].includes(name) ? .63 : name==="bossLaugh" ? .8 : name==="launch" ? .71 : 1)*mix.effectsVolume/100;}
async function perform(name:SfxName,token:number,url:string=SFX[name],fallback?:string):Promise<boolean>{
 const c=ctx;if(!enabled||!unlocked||!visible()||!c||ducks.size||token!==epoch||name==="launch")return false;
 try{if(c.state!=="running")await c.resume();const clip=await buffer(c,url).catch(error=>{if(!fallback||token!==epoch)throw error;return buffer(c,fallback);});if(!enabled||!visible()||ducks.size||token!==epoch||c.state!=="running")return false;
  if(shots.size>=3){const old=shots.values().next().value;if(old){try{old.source.stop();}catch{}shots.delete(old);}}
  const source=c.createBufferSource(),gain=c.createGain();source.buffer=clip;gain.gain.value=volume(name);source.connect(gain).connect(c.destination);const shot={source,gain,name};shots.add(shot);
  return await new Promise<boolean>(resolve=>{source.onended=()=>{shots.delete(shot);try{source.disconnect();gain.disconnect();}catch{}resolve(token===epoch);};source.start();});
 }catch{return false;}
}
export function playBookEffect(action:keyof typeof bookActionSounds){const {path,fallback}=bookActionSounds[action];void perform("nav",epoch,path,fallback);}
export function playRoomEffect(kind:RoomKind,effect:RoomEffect){const path=roomPresentation[kind].effects[effect];if(!path||!enabled||!unlocked||!visible()||ducks.size||!ctx)return false;
 // GO is an immediate, predecoded effect, never a delayed fetch after the countdown.
 if(kind==="games"&&effect==="start"){const clip=decodedGameSounds.get(path),c=ctx;if(!clip||c.state!=="running")return false;try{const source=c.createBufferSource(),gain=c.createGain();source.buffer=clip;gain.gain.value=volume("nav");source.connect(gain).connect(c.destination);const shot={source,gain,name:"nav" as const};shots.add(shot);source.onended=()=>{shots.delete(shot);try{source.disconnect();gain.disconnect();}catch{}};source.start();return true;}catch{return false;}}
 void perform("nav",epoch,path);return true;}
export function playSfx(name:SfxName){if(name==="launch"||!enabled||!unlocked||!visible()||ducks.size||!ctx)return false;const now=Date.now();if(now-(last[name]??0)<100)return false;last[name]=now;void perform(name,epoch);return true;}
function remember(key:string){if(played.has(key))return false;played.add(key);if(played.size>800){const first=played.values().next().value;if(first)played.delete(first);}return true;}
export function playSfxOnce(name:SfxName,key:string){if(["complete","reviewComplete","victory","reward","unlock"].includes(name))haptic("complete",name+":"+key);if(!enabled||!unlocked||!visible()||ducks.size||!remember(name+":"+key))return false;return playSfx(name);}
export function playSfxSequence(names:readonly SfxName[],key:string){if(names.some(n=>["victory","bossVictory","reward","reviewComplete","confetti"].includes(n)))haptic("complete","sequence:"+key);if(!enabled||!unlocked||!visible()||ducks.size||!remember("sequence:"+key))return false;const token=epoch;void(async()=>{for(const n of names){if(token!==epoch||!await perform(n,token))break;}})();return true;}
export function feedbackSound(result:"correct"|"incorrect"|"note",kind:"recognition"|"production"="recognition"):SfxName{return result==="correct"?(kind==="production"?"correctAlt":"correct"):result;}
export function playFeedback(result:"correct"|"incorrect"|"note",key:string,kind:"recognition"|"production"="recognition"){haptic(result,"feedback:"+key);if(!enabled||!unlocked||!visible()||ducks.size||!remember("feedback:"+key))return false;return playSfx(feedbackSound(result,kind));}
export function buttonSound(label:string,kind:"normal"|"map"|"back"|"tip"|"help"|"nav"|"none"="normal"):SfxName|null{
 if(kind==="none")return null;if(kind==="map")return "select";if(kind==="back")return "back";if(kind==="tip")return "tip";if(kind==="help")return "help";if(kind==="nav")return "tap";
 return /^(voltar|retornar|sair|cancelar|back\b|go back\b|leave\b|cancel\b|sign out\b)/i.test(label.trim())?"back":"tap";
}
// Preload the original clip; the browser itself decides whether autoplay is permitted.
function prepareOpening(){if(launchAudio||launchAttempted||typeof Audio==="undefined"||!enabled||mix.effectsVolume===0)return launchAudio;try{const audio=new Audio(SFX.launch);audio.preload="auto";audio.volume=volume("launch");launchAudio=audio;return audio;}catch{return null;}}
function stopOpening(){const audio=launchAudio;launchAudio=null;launchStarted=false;if(!audio)return;audio.onplaying=null;audio.onended=null;audio.onerror=null;try{audio.pause();audio.removeAttribute("src");audio.load();}catch{}}
function cancelPendingOpening(){if(launchAttempted&&!launchStarted)stopOpening();}
// One immediate attempt on the loaded Adventure screen. Do not retry on unlock,
// navigation, visibility or a later click if autoplay was blocked.
function tryOpening(){if(launchAttempted||!launchReady)return;
 const audio=prepareOpening();launchAttempted=true;
 if(!audio||!enabled||mix.effectsVolume===0||!visible()||ducks.size){stopOpening();return;}
 audio.onplaying=()=>{if(launchAudio!==audio||!launchReady){audio.pause();return;}launchStarted=true;};
 audio.onended=audio.onerror=()=>{if(launchAudio===audio)stopOpening();};
 try{void audio.play().catch(()=>{if(launchAudio===audio)stopOpening();});}catch{stopOpening();}
}
export function setLearnerOpeningReady(ready:boolean){launchReady=ready;if(ready)tryOpening();else if(launchAttempted)stopOpening();}
// Only a deliberate accepted horizontal gesture may play the swoosh.
export function playSwipeSfx(){const c=audioContext();if(!c)return false;unlocked=true;void c.resume().then(reconcile).catch(()=>{});return playSfx("nav");}
export function playTipClose(note:boolean){return playSfx(note?"tipClose":"helpClose");}
export function installSfx(){
 if(typeof document==="undefined")return()=>{};
 prepareOpening();
 function unlock(){cancelPendingOpening();const c=audioContext();if(!c)return;unlocked=true;void c.resume().then(reconcile).catch(()=>{});}
 const onClick=(e:Event)=>{if(!e.isTrusted)return;unlock();const target=e.target instanceof Element?e.target.closest("button"):null;if(!target||target.disabled||!enabled||target.closest(".reader-pages"))return;
  const kind=target.dataset.sfx==="none"?"none":target.dataset.sfx==="tip"?"tip":target.dataset.sfx==="help"?"help":target.matches(".archipelago-node,.atlas-node")?"map":target.matches(".corner-exit,.intro-skip")||target.dataset.sfx==="back"?"back":target.closest(".rune-nav")?"nav":"normal";
  const closing=target.getAttribute("aria-expanded")==="true"&&(kind==="help"||kind==="tip");const name=closing?(kind==="help"?"helpClose":"tipClose"):buttonSound(target.getAttribute("aria-label")??target.textContent??"",kind);if(name)playSfx(name);
 };
 // Com o teclado aberto, tocar no botão principal não tira o foco do campo: evita o layout pular e exigir um segundo toque.
 const keepFocus=(e:Event)=>{const t=e.target instanceof Element?e.target.closest("button"):null,a=document.activeElement;if(t&&a&&(a.tagName==="INPUT"||a.tagName==="TEXTAREA")&&t.closest(".practice,.lesson-fit,.expanded-exercise")&&!t.matches(".secondary,.text-button,.corner-exit"))e.preventDefault();};
 document.addEventListener("mousedown",keepFocus);
 const onKey=(e:KeyboardEvent)=>{if(e.isTrusted&&!e.repeat&&(e.key==="Enter"||e.key===" "))unlock();};
 const onVisibility=()=>{if(document.hidden){stopOpening();stopShots();stopTracks();}else reconcileSoon();};
 const selector='[role="alertdialog"],[data-sfx-popup="true"]',seen=new WeakSet<Element>();
 const observer=new MutationObserver(records=>{for(const record of records)for(const node of Array.from(record.addedNodes)){if(!(node instanceof Element))continue;for(const el of [node,...Array.from(node.querySelectorAll(selector))])if(el.matches(selector)&&!seen.has(el)){seen.add(el);playSfx("popup");}}});
 document.addEventListener("click",onClick,true);document.addEventListener("keydown",onKey,true);document.addEventListener("visibilitychange",onVisibility);
 observer.observe(document.body,{childList:true,subtree:true});
 return()=>{document.removeEventListener("mousedown",keepFocus);document.removeEventListener("click",onClick,true);document.removeEventListener("keydown",onKey,true);document.removeEventListener("visibilitychange",onVisibility);observer.disconnect();stopOpening();stopShots();stopTracks();};
}
