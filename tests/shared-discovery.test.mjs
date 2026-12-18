import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {discoveryCompletionKey,isDiscoveryCompleted,markDiscoveryCompleted,markDiscoveryStarted,completedDiscoveries} from "../src/lib/discovery-completion.ts";
import {phoneticContrasts,villagePhoneticContrasts} from "../src/lib/phonetic-discovery.ts";
import {extraCatalogue,extraStages,extraItems} from "../src/lib/expression-extras.ts";
import {laterDiscoveryItems} from "../src/lib/later-discovery-items.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
test("completion metadata is independent of revealing, probe results, gates and other adventures/variants",()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,"localStorage"),data=new Map();
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}});
 try{
  const a={id:"a",target_locale:"es-ES"},sound="island.secret.phonetics.01",greeting="island.extra.01",b={...a,target_locale:"en-GB"};
  assert.equal(isDiscoveryCompleted(a,sound),false);
  assert.deepEqual(completedDiscoveries(a,[sound,greeting],[greeting]),[greeting]);
  assert.equal(markDiscoveryCompleted(a,"island.courtesy"),false);
  assert.equal(markDiscoveryCompleted(a,sound),true);
  assert.ok(isDiscoveryCompleted(a,sound));assert.ok(!isDiscoveryCompleted(b,sound));assert.ok(!isDiscoveryCompleted({...a,id:"other"},sound));
  assert.deepEqual(completedDiscoveries(a,[sound,greeting],[greeting]),[sound,greeting]);
  const partial="island.postcard.01";assert.ok(markDiscoveryStarted(a,partial));assert.deepEqual(completedDiscoveries(a,[partial],[partial]),[]);assert.ok(markDiscoveryCompleted(a,partial));assert.deepEqual(completedDiscoveries(a,[partial],[partial]),[partial]);
  assert.equal(data.size,3);assert.match(discoveryCompletionKey(a,sound),/^lexorune:optional-completed:/);
 }finally{if(old)Object.defineProperty(globalThis,"localStorage",old);else delete globalThis.localStorage;}
});
test("shared frame owns picture, progress, safe back, Lexo and completion feedback",()=>{
 const frame=read("src/OptionalDiscoveryFrame.tsx"),engine=read("src/ExpressionDiscovery.tsx"),later=read("src/VillageDiscovery.tsx"),sounds=read("src/PhoneticDiscovery.tsx");
 assert.match(frame,/optional-discovery-heading/);assert.match(frame,/<BackIcon\/>/);assert.match(frame,/<progress/);assert.match(frame,/<RuneCompanion/);assert.match(frame,/playSfxOnce\("complete"/);
 assert.match(engine,/<VocabularyDiscovery/);assert.match(later,/<VocabularyDiscovery/);assert.match(engine,/<OptionalDiscoveryFrame/);assert.match(sounds,/<OptionalDiscoveryFrame/);
 assert.match(engine,/<RoundAudioButton/);assert.match(sounds,/<RoundAudioButton/);assert.match(sounds,/<PronunciationPractice/);
 assert.match(engine,/markDiscoveryCompleted\(scope,id\)/);assert.match(sounds,/index\+1===contrasts.length\)\{markDiscoveryCompleted/);
 assert.doesNotMatch(sounds,/não certifica|>\{l\("Ouvir","Listen"\)\}</);assert.doesNotMatch(read("src/LessonReview.tsx"),/dueSounds|SoundRecall/);
 for(const p of ["ArchipelagoMap","VillageLearnerMap","ForestLearnerMap"])assert.match(read("src/"+p+".tsx"),/secret-completion-check/);
 assert.match(read("src/AdventureMap.tsx"),/visited=completedDiscoveries/);
});
test("words in contrasts have a meaning for each sound but are never lexical review IDs",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){
  const contrasts=[...phoneticContrasts(locale),...villagePhoneticContrasts(locale)];
  for(const c of contrasts){assert.equal(c.words.length,2);for(const meanings of c.meaning)assert.equal(meanings.split(" / ").length,2,c.id);
   assert.ok(!extraCatalogue(locale).some(row=>row.id===c.id));
  }
  assert.ok(!laterDiscoveryItems("forest.secret.phonetics.01",locale).length);
 }
 const es=extraItems(extraStages[0],"es-ES");
 assert.ok(!es.some(i=>i.note.some(n=>/subjuntiv|subjunctiv/i.test(n))));
});
test("postcard shares engine and movie player with an independent exit and loading/error recovery",()=>{
 const view=read("src/OptionalPostcard.tsx"),screen=read("src/PostcardScreen.tsx"),room=read("src/RoomCollection.tsx"),css=read("src/optional-discovery.css");
 assert.ok(view.indexOf("onClick={onClose}")<view.indexOf("<PostcardBoundary key={attempt} fallback="));
 assert.match(view,/<PostalFallback/);assert.match(read("src/PostalFallback.tsx"),/mountLiveFilm\(live,el\)/);assert.match(view,/<Suspense fallback=/);assert.match(view,/getDerivedStateFromError/);assert.match(view,/useBackLayer\(/);
 assert.match(screen,/import "\.\/room-experience.css"/);assert.match(screen,/<FilmPlayer/);assert.match(screen,/hideBack/);assert.match(screen,/<RuneCompanion/);
 assert.match(room,/film-loading/);assert.match(room,/setTimeout\(\(\)=>\{if\(!off\)setLiveError\(true\);\},12000\)/);
 assert.match(css,/\.optional-postcard \.film-live-frame\{[^}]*aspect-ratio:16\/9/);
});
