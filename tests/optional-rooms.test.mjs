import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,existsSync} from "node:fs";
import {collectionCatalogue} from "../src/lib/collections/catalogue.ts";
import {lostTravellerBooks} from "../src/lib/collections/lost-traveller.ts";
import {whoseBagBooks} from "../src/lib/collections/whose-bag.ts";
import {roomPresentation} from "../src/lib/collections/presentation.ts";
import {validCollectionItem,eligibleCollection,itemKey,collectionKey,parseCollectionProgress,updateCollectionProgress,narrationRows} from "../src/lib/collections/model.ts";
const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
// Synthetic fixture only, not a published book or a learner unlock.
const book={kind:"library",id:"fixture-book",version:1,locale:"en-GB",title:"Fixture",description:["Teste","Test"],minutes:1,requiredPhases:["village.identity","village.home"],rights:{kind:"original",credit:"Synthetic test",reviewedOn:"2026-12-09"},genre:"adventure",pages:[[{text:"Hello!",glossary:[{term:"Hello",meaning:["Olá","Hello"]}]}],[{text:"Thank you."}]],narration:"approved-course-audio"};
test("shared collections grow by approved phase and exact variant, not room location or calendar",()=>{
 assert.ok(validCollectionItem(book));assert.equal(eligibleCollection([book],"library","en-GB",["village.identity"]).length,0);assert.equal(eligibleCollection([book],"library","es-ES",book.requiredPhases).length,0);assert.deepEqual(eligibleCollection([book],"library","en-GB",[...book.requiredPhases,"island.identify"]),[book]);assert.equal(eligibleCollection([{...book,requiredPhases:["village.home"]}],"library","en-GB",book.requiredPhases).length,0);
 assert.equal(eligibleCollection([{...book,kind:"games",requiredPhases:["island.identify"],engine:"fixture"}],"games","en-GB",["island.identify"]).length,0);
});
test("progress is versioned, isolated by adventure and locale, and never resets seen or completion",()=>{
 const state=updateCollectionProgress({},book,{seen:true,position:1});const done=updateCollectionProgress(state,book,{completed:true});assert.deepEqual(updateCollectionProgress(done,book,{seen:false,completed:false})["fixture-book:v1"],{seen:true,position:1,completed:true});assert.notEqual(collectionKey("a","en-GB"),collectionKey("a","en-US"));assert.notEqual(collectionKey("a","en-GB"),collectionKey("b","en-GB"));assert.equal(Object.keys(parseCollectionProgress({"fixture-book:v1":{position:-1,seen:true,completed:false}})).length,0);
});
test("audio catalogue accepts approved short narration, never free-form generation or invalid media",()=>{
 assert.equal(narrationRows([book],"en-GB").length,2);assert.equal(narrationRows([book],"en-US").length,0);assert.equal(narrationRows([{...book,narration:"device"}],"en-GB").length,0);assert.equal(validCollectionItem({...book,pages:[[{text:"x".repeat(221)}]]}),false);
 const film={...book,kind:"cinema",requiredPhases:["village.ability"],video:"/collections/films/example.mp4",captions:"/collections/films/example.vtt",transcript:["Hello"]};assert.ok(validCollectionItem(film));assert.equal(validCollectionItem({...film,video:"https://example.com/film.mp4"}),false);assert.equal(validCollectionItem({...film,captions:"/collections/../secret.vtt"}),false);
 for(const item of collectionCatalogue){assert.ok(validCollectionItem(item));for(const path of [item.cover,item.kind==="cinema"?item.video:null,item.kind==="cinema"?item.captions:null].filter(Boolean))assert.ok(existsSync(new URL("../public"+path,import.meta.url)),path);}
 assert.equal(new Set(collectionCatalogue.map(x=>x.locale+":"+x.id+":v"+x.version)).size,collectionCatalogue.length);
 for(const room of Object.values(roomPresentation))for(const path of [room.background,room.music?.url,room.ambience?.url,...Object.values(room.effects)].filter(Boolean))assert.ok(existsSync(new URL("../public"+path,import.meta.url)),path);
});
test("room transitions cover the mounted map, restore audio, respect reduced motion and stay gated",()=>{
 const room=read("src/RoomExperience.tsx"),css=read("src/room-experience.css"),learner=read("src/WorldLearnerMap.tsx")+read("src/lib/village-learner-map-config.tsx"),preview=read("src/UpcomingWorldPreview.tsx"),studio=read("src/Studio.tsx");assert.match(room,/el.showModal\(\)/);assert.match(room,/enter-close/);assert.match(room,/exit-open/);assert.match(room,/prefers-reduced-motion|reducedMotion\(\)/);assert.match(room,/setAudioScene\(originalScene.current\)/);assert.match(css,/room-cinema .room-transition-left/);assert.match(learner,/room&&spaces.some\(s=>s.kind===room\)&&config.renderRoom/);assert.match(learner,/<DeferredScreen><RoomExperience/);assert.match(learner,/approved.includes\(s.parent\)/);assert.match(read("src/lib/village-preview.ts"),/parent:"village.identity".*kind:"library"/);assert.match(preview,/<RoomExperience kind=\{room\}.*preview/);assert.match(studio,/section==="spaces"&&<StudioSpaces/);
 assert.doesNotMatch(read("src/AdventureView.tsx")+read("src/AdventureMap.tsx"),/UpcomingWorldPreview/);assert.match(read("src/RoomCollection.tsx"),/createCourseAudioPlayer/);assert.match(read("src/RoomCollection.tsx"),/preload="metadata"/);assert.match(read("src/RoomCollection.tsx"),/!preview&&adventureId/);assert.doesNotMatch(read("src/RoomCollection.tsx"),/functions.invoke|world_approvals/);
});


test("each optional room reuses committed WebP art",()=>{
 const paths={library:"/worlds/02-village/locations/library.webp",games:"/worlds/03-forest/locations/game-hall.webp",cinema:"/worlds/04-city/locations/cinema.webp"};
 for(const [kind,path] of Object.entries(paths)){
  assert.equal(roomPresentation[kind].background,path);
  const image=readFileSync(new URL("../public"+path,import.meta.url));
  assert.ok(image.length>100_000);
  assert.equal(image.toString("ascii",0,4),"RIFF");
  assert.equal(image.toString("ascii",8,12),"WEBP");
 }
});

test("continuous listening, distinct page and arcade transitions, and approved engine registry are explicit",()=>{const r=read("src/RoomCollection.tsx"),css=read("src/room-experience.css");assert.match(r,/continuous&&p\+1<book.pages.length/);assert.match(r,/playbackTimeoutMs:90000,speechTimeoutMs:60000/);assert.match(r,/registeredGameEngines/);assert.match(read("src/lib/collections/game-engines.tsx"),/Object.freeze\(Object.assign\(Object.create\(null\),\{"sound-hunt":lazy/);assert.match(css,/book-left-close/);assert.match(css,/arcade-top-close/);assert.match(css,/room-background\{position:fixed/);assert.match(read("supabase/functions/course-audio/catalog.ts"),/narrationRows\(collectionCatalogue,locale\)/);});

import {createHash} from "node:crypto";
test("uploaded room audio has verified bytes, quiet scene mix and one deliberate effect per action",()=>{
 const manifest=JSON.parse(read("docs/game/SOUND_ASSETS.json"));assert.equal(manifest.roomAssets.length,15);
 for(const row of manifest.roomAssets){const bytes=readFileSync(new URL("../"+row.file,import.meta.url));assert.equal(bytes.length,row.bytes);assert.equal(createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),row.sha);}
 assert.equal(roomPresentation.library.music.volume,.12);assert.equal(roomPresentation.library.ambience.volume,.035);assert.ok(roomPresentation.library.ambience.volume<roomPresentation.library.music.volume);assert.equal(roomPresentation.library.ambience.url,"/audio/ambience/library.mp3");assert.equal(roomPresentation.games.music,null);assert.equal(roomPresentation.games.ambience.volume,.045);assert.equal(roomPresentation.games.ambience.url,"/audio/ambience/game-hall.mp3");assert.equal(roomPresentation.cinema.music,null);assert.notEqual(roomPresentation.cinema.effects.open,roomPresentation.cinema.effects.close);assert.equal(roomPresentation.games.effects.open,undefined);assert.equal(roomPresentation.cinema.effects.select,"/audio/sfx/cinema-clapper.mp3");
 const room=read("src/RoomExperience.tsx"),collection=read("src/RoomCollection.tsx");assert.match(room,/lastEffect.current!==phase/);assert.match(collection,/data-sfx="none" onClick=\{\(\)=>open\(item\)\}/);assert.match(collection,/data-sfx="none" onClick=\{\(\)=>turning.request\(1\)\}/);
});

test("first illustrated book has four distinct variants, exact regional ticket, eight scenes and gated readable assets",()=>{
 assert.equal(lostTravellerBooks.length,4);
 assert.deepEqual(lostTravellerBooks.map(b=>b.locale),["en-GB","en-US","es-ES","es-MX"]);
 assert.equal(lostTravellerBooks[0].title,"The Lost Traveller");
 assert.equal(lostTravellerBooks[1].title,"The Lost Traveler");
 assert.equal(lostTravellerBooks[2].pages[6][1].text,"Es un billete.");
 assert.equal(lostTravellerBooks[3].pages[6][1].text,"Es un boleto.");
 for(const book of lostTravellerBooks){
  assert.ok(validCollectionItem(book),book.locale);assert.equal(book.pages.length,8);assert.equal(book.illustrations?.length,8);
  assert.equal(eligibleCollection([book],"library",book.locale,book.requiredPhases.filter(x=>x!=="island.boss")).length,0);
  assert.equal(eligibleCollection([book],"library",book.locale,book.requiredPhases).length,1);
  for(const path of [book.cover,...book.illustrations.map(x=>x.src)]){
   const image=readFileSync(new URL("../public"+path,import.meta.url));
   assert.ok(image.length>50_000&&image.length<500_000,path);
   assert.equal(image.toString("ascii",0,4),"RIFF");assert.equal(image.toString("ascii",8,12),"WEBP");
  }
  assert.equal(book.questions.length,3);
  assert.ok(book.pages.flat().every(s=>!/[|/]/.test(s.text)),book.locale);
 }
 const b=lostTravellerBooks[0],state=updateCollectionProgress({},b,{seen:true,completed:true,difficulty:"hard"});
 assert.equal(parseCollectionProgress(state)[itemKey(b)].difficulty,"hard");
 assert.equal(parseCollectionProgress({"lost-traveller-en-gb:v1":{seen:true,completed:true,position:0,difficulty:"invalid"}})[itemKey(b)].difficulty,undefined);
 assert.equal(updateCollectionProgress(state,b,{position:4})[itemKey(b)].difficulty,"hard");
});

test("game sounds follow actual round lifecycle once and use creator-selected files",async()=>{
 const {createGameSoundLifecycle}=await import("../src/lib/collections/presentation.ts");
 const events=[],signal=createGameSoundLifecycle(e=>events.push(e));
 assert.equal(signal("end"),false);assert.equal(signal("results"),false);
 for(const event of ["start","start","end","end","results","results","start","end","results"])signal(event);
 assert.deepEqual(events,["start","end","results","start","end","results"]);
 for(const event of ["start","end","results"])assert.equal(roomPresentation.games.effects[event],"/audio/sfx/games-"+event+".mp3");
 const room=read("src/RoomCollection.tsx");assert.match(room,/onStart=\{\(\)=>\{if\(active\)\{onRunning\?\.\(true\);lifecycle.current\("start"\)/);assert.match(room,/onEnd=\{\(\)=>\{onRunning\?\.\(false\);if\(active\)lifecycle.current\("end"\)/);assert.match(room,/onAbort=\{\(\)=>\{onRunning\?\.\(false\);/);assert.match(room,/onResults=\{\(\)=>\{if\(active\)lifecycle.current\("results"\)/);
});

import {cinemaSources,cinemaSourcesFor,eligibleCinemaSources} from "../src/lib/collections/cinema-sources.ts";
test("external screenings are locale-scoped, outbound links and phase gated, never local Films",()=>{
 assert.equal(cinemaSources.length,8);
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){const want=locale==="en-GB"?0:2,sources=cinemaSourcesFor(locale);assert.equal(sources.length,want);assert.equal(eligibleCinemaSources(locale,[],true).length,want);assert.equal(eligibleCinemaSources(locale,[]).length,0);
 for(const source of sources){assert.ok(source.requiredPhases.includes("village.objects"));assert.ok(source.requiredPhases.includes("island.boss"));assert.ok(source.requiredPhases.includes(source.phase));assert.equal(source.status,"in-app");assert.ok(source.embed);assert.equal(new URL(source.source).protocol,"https:");assert.ok(!collectionCatalogue.some(x=>x.id===source.id));assert.ok(eligibleCinemaSources(locale,source.requiredPhases).includes(source));assert.ok(!eligibleCinemaSources(locale,source.requiredPhases.filter(x=>x!=="village.objects")).includes(source));}}
 assert.equal(new Set(cinemaSources.map(x=>x.source)).size,8);assert.deepEqual(cinemaSources.filter(x=>x.status==="no-embed").map(x=>x.provider),["bc","bc"]);
 const ui=read("src/RoomCollection.tsx");assert.match(ui,/eligibleCinemaSources\(variant,approved,preview\)/);assert.match(read("src/RoomCollection.tsx"),/setExt\(item\)/);assert.doesNotMatch(read("src/RoomCollection.tsx"),/target="_blank"/);assert.match(read("src/ExternalVideoPlayer.tsx"),/youtube-nocookie/);assert.doesNotMatch(ui,/Sessões externas/);assert.match(ui,/groupCinema\(/);assert.match(ui,/cinema-category/);
});

import {huntRound,huntRound2,soundHunt2Games,huntLocales2,huntRequiredPhases2,huntObjects,huntPhrase,soundHuntGames,huntLocales} from "../src/lib/collections/sound-hunt.ts";
test("Sound Hunt begins after identification in every locale and recovers only taught chunks",()=>{
 for(const locale of huntLocales){
  const game=soundHuntGames.find(g=>g.locale===locale);
  assert.ok(validCollectionItem(game));
  assert.equal(eligibleCollection([game],"games",locale,[],new Set(["sound-hunt"])).length,0);
  assert.equal(eligibleCollection([game],"games",locale,["island.identify"],new Set(["sound-hunt"])).length,1);
 }
 assert.equal(huntPhrase("ticket","es-MX"),"Es un boleto.");
 assert.equal(huntPhrase("ticket","es-ES"),"Es un billete.");
 for(let i=0;i<30;i++){
  const round=huntRound();assert.equal(round.length,6);
  for(const id of huntObjects)assert.equal(round.filter(x=>x.answer===id).length,2);
  assert.ok(round.every(x=>x.options.length===3&&new Set(x.options).size===3&&x.options.includes(x.answer)));
  assert.ok(round.every((x,j)=>j===0||x.answer!==round[j-1].answer));
 }
 const game=read("src/SoundHunt.tsx");assert.match(game,/count\|\|"GO!"/);assert.match(game,/audio!=="played"&&!textHelp/);assert.match(game,/callbacks.current.onEnd\(\)/);assert.match(game,/callbacks.current.onResults\(\);callbacks.current.onFinish\(\)/);
 assert.match(game,/onAbort\?\.\(\)/);assert.doesNotMatch(game,/supabase|world_approvals|\.rpc\(/);
 const map=read("src/AdventureView.tsx")+read("src/AdventureMap.tsx");assert.match(map,/remote\?\.pack&&!remote.failed&&visualRoute.some\(p=>p.id==="island.identify"&&p.state==="approved"\)/);
});

test("Sound Hunt 2 draws taught objects with taught colours and sizes, only en-GB/en-US/es-ES",()=>{
 assert.deepEqual([...huntLocales2],["en-GB","en-US","es-ES"]);
 assert.equal(soundHunt2Games.length,3);assert.ok(soundHunt2Games.every(g=>validCollectionItem(g)&&g.locale!=="es-MX"));
 const g=soundHunt2Games[0];
 assert.equal(eligibleCollection([g],"games",g.locale,["island.identify"],new Set(["sound-hunt"])).length,0);
 assert.equal(eligibleCollection([g],"games",g.locale,[...huntRequiredPhases2],new Set(["sound-hunt"])).length,1);
 for(let i=0;i<50;i++){
  const round=huntRound2();assert.equal(round.length,8);
  assert.ok(round.every(x=>x.options.length>=3&&new Set(x.options).size===x.options.length&&x.options.includes(x.answer)));
 }
 assert.equal(huntPhrase("bag:red:big","en-GB"),"The big red bag.");
 assert.equal(huntPhrase("bag:red:big","es-ES"),"La mochila roja y grande.");
 assert.match(read("src/lib/collections/catalogue.ts"),/soundHunt2Games/);
});

import {bookAudioCue,bookAudioManifest,createRecordedBookPlayer} from "../src/lib/collections/book-audio.ts";
test("recorded audiobook contract uses distinct regional paths and exact speaker cues",()=>{
 const rows=lostTravellerBooks.flatMap(bookAudioManifest);assert.equal(rows.length,56);assert.equal(new Set(rows.map(x=>x.path)).size,56);
 assert.equal(bookAudioCue(lostTravellerBooks[0],0,0),"/audio/books/lost-traveller/v1/en-GB/p01-a.webm");assert.equal(bookAudioCue(lostTravellerBooks[3],6,1),"/audio/books/lost-traveller/v1/es-MX/p07-b.webm");assert.equal(rows.find(x=>x.path.endsWith("es-MX/p07-b.webm")).text,"Es un boleto.");assert.equal(bookAudioCue(lostTravellerBooks[0],8,0),undefined);
 for(const b of lostTravellerBooks){assert.equal(b.rights.credit,"© Lexorune");assert.equal(narrationRows([b],b.locale).length,0);}
 assert.match(read("src/RoomExperience.tsx"),/setAudioScene\(reading\?"silent":scene\)/);assert.match(read("src/room-experience.css"),/room-interior:has\(\.room-reading\)/);
});
test("recorded player reports completion, cancellation and missing media without device voice",async()=>{
 const fake=()=>({preload:"",onended:null,onerror:null,play:()=>Promise.resolve(),pause(){},removeAttribute(){},load(){}});let a;const p=createRecordedBookPlayer(()=>a=fake(),1000,0),states=[];p.play("/one.mp3",s=>states.push(s));a.onended();assert.deepEqual(states,["playing","played"]);p.play("/two.mp3",s=>states.push(s));const late=a.onended;p.stop();late();assert.equal(states.at(-1),"playing");p.play("/missing.mp3",s=>states.push(s));a.onerror();assert.equal(states.at(-1),"fallback");
});


import {adjacentPage,turnDirection,turnProgress,shouldCompleteTurn,foldGeometry} from "../src/lib/collections/book-turn.ts";
test("paper turn distinguishes horizontal drag, cancellation and book boundaries",()=>{
 assert.equal(turnDirection(-90,10),1);assert.equal(turnDirection(90,10),-1);assert.equal(turnDirection(30,40),0);assert.equal(turnDirection(5,1),0);
 assert.equal(turnProgress(-150,300,1),.5);assert.equal(turnProgress(150,300,1),0);assert.equal(turnProgress(400,300,-1),1);
 assert.equal(shouldCompleteTurn(.1,360),false);assert.equal(shouldCompleteTurn(.3,360),true);
 assert.equal(adjacentPage(0,8,-1),null);assert.equal(adjacentPage(7,8,1),null);assert.equal(adjacentPage(0,8,1),1);
 for(const d of [-1,1]){assert.equal(foldGeometry(0,d).edge,d===1?100:0);assert.equal(foldGeometry(1,d).edge,d===1?0:100);assert.ok(foldGeometry(.5,d).width>0);}
 const ui=read("src/RoomCollection.tsx"),hook=read("src/lib/collections/use-book-turn.ts"),css=read("src/room-experience.css");
 assert.match(ui,/book-turn-under" aria-hidden="true" inert/);assert.match(ui,/turning.request\(-1\)/);assert.match(ui,/turning.request\(1\)/);assert.match(hook,/if\(accept&&latest.current.enabled&&latest.current.page===startPage\)/);assert.match(hook,/onLostPointerCapture:onPointerCancel/);assert.match(hook,/if\(reduced\(\)\|\|autoCommit&&document.hidden\)/);assert.match(css,/touch-action:pan-y pinch-zoom/);assert.match(css,/transition:clip-path 240ms/);
});


test("library sound continues on the cover and fades only when the reading begins",()=>{
 const room=read("src/RoomExperience.tsx"),reader=read("src/RoomCollection.tsx"),sfx=read("src/lib/sfx.ts");
 assert.match(reader,/useState\(!!book.cover\)/);assert.match(reader,/onReadingChange\?\.\(!coverOpen\)/);assert.match(reader,/if\(available\?\.kind!=="library"\)onReadingChange\?\.\(false\)/);assert.match(reader,/function openBook\(\)\{playBookEffect\("open"\);[^}]*setCoverOpen\(false\)/);
 assert.match(room,/setAudioScene\(reading\?"silent":scene\)/);assert.doesNotMatch(room,/setAudioScene\(reading\?"silent":scene,reading\)/);
 assert.match(sfx,/CROSSFADE_SECONDS=1.2/);assert.match(sfx,/if\(!sceneTracks\[desired\]\)\{if\(current\)\{const old=current;current=null;retire\(old\)/);assert.match(sfx,/if\(t.ambience\)fade\(t.ambience/);
 assert.match(reader,/function listen\(continuous:boolean\).*setAudioScene\("silent",true\)/);
});


import {bookActionSounds} from "../src/lib/collections/presentation.ts";
test("book completion keeps rating optional and separates review and restart actions",()=>{
 const ui=read("src/RoomCollection.tsx"),css=read("src/room-experience.css"),audio=read("src/lib/sfx.ts");
 assert.equal(bookActionSounds.open.path,"/audio/sfx/library-book-open.mp3");assert.equal(bookActionSounds.finish.path,"/audio/sfx/library-book-finish.mp3");
 for(const a of Object.values(bookActionSounds))assert.ok(existsSync(new URL("../public"+a.fallback,import.meta.url)));
 assert.match(ui,/function finish\(\).*playBookEffect\("finish"\)/);assert.match(ui,/function reread\(\).*setPage\(0\).*save\(\{position:0\}\)/);assert.match(ui,/reader-rating-card rating-/);assert.match(ui,/aria-pressed=\{initial.difficulty===level\}/);assert.match(ui,/onClick=\{beginQuiz\}/);assert.match(css,/reader-finished.*library.webp/);assert.match(audio,/target.closest\("\.reader-pages"\)/);assert.match(audio,/perform\("nav",epoch,path,fallback\)/);
});


import {mercadoPreviewGames,mercadoPhase2Games} from "../src/lib/collections/mercado-encantado.ts";
test("market prototype is real, sandboxed and editorial only; all engines use immersive viewport",()=>{
 assert.equal(mercadoPreviewGames.length,4);for(const g of mercadoPreviewGames){assert.ok(validCollectionItem(g));assert.ok(g.requiredPhases.includes("island.need"));assert.ok(!collectionCatalogue.some(x=>x.id===g.id));}
 const html=read("public/collections/games/mercado-encantado/index.html");assert.match(html,/textContent=goWord;signal\('start'\)/);assert.match(html,/portrait-capybara/);assert.match(html,/portrait-horse/);assert.match(html,/portrait-sheep/);assert.match(html,/portrait-goose/);
 for(const a of ["animals-sheet.png","mercado-encantado-tema.mp3","floor.svg","stove.svg","board.svg","fridge.svg","table.svg"])assert.ok(existsSync(new URL("../public/collections/games/mercado-encantado/art/"+a,import.meta.url)));
 assert.match(read("src/StudioSpaces.tsx"),/previewItems=\{room==="games"\?previewCatalogue:undefined\}/);assert.match(read("src/MercadoEncantado.tsx"),/sandbox="allow-scripts"/);assert.match(read("src/room-experience.css"),/room-interior:has\(\.room-playing\)>\.room-background/);assert.match(read("src/SoundHunt.tsx"),/if\(count===1\)callbacks.current.onStart\(\);setCount/);assert.match(read("src/lib/sfx.ts"),/decodedGameSounds.get\(path\)/);
});


test("themed shelves, animated results and arcade ambience keep optional content separate",()=>{const shelf=read("src/RoomShelf.tsx"),ui=read("src/RoomCollection.tsx"),css=read("src/room-experience.css"),hunt=read("src/SoundHunt.tsx"),market=read("public/collections/games/mercado-encantado/index.html");assert.match(ui,/RoomShelf key=/);assert.match(shelf,/scrollBy/);assert.match(shelf,/intent.current&&last.current!==first/);assert.match(css,/scroll-snap-type:x mandatory/);for(const kind of ["library","cinema","games"])assert.ok(css.includes(".shelf-"+kind));assert.match(hunt,/hunt-confetti/);assert.match(market,/if\(state.success>0\)/);assert.match(market,/textContent='Fim!'/);assert.match(market,/signal\('results'\)/);assert.ok(!existsSync(new URL("../public/audio/music/game-hall.mp3",import.meta.url)));assert.match(read("src/RoomExperience.tsx"),/setAudioScene\(gaming\?"silent":scene\)/);});


test("deployed market frame has an exact same-origin exception without weakening the application",()=>{
 const rules=read("public/_headers").split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith("#"));
 function effective(path){const result=new Map();let applies=false;for(const line of rules){if(!/^\s/.test(line)){applies=line==="/*"||line===path||line.endsWith("/*")&&path.startsWith(line.slice(0,-1));continue;}if(!applies)continue;const s=line.trim();if(s.startsWith("! "))result.delete(s.slice(2).toLowerCase());else{const colon=s.indexOf(":");const k=s.slice(0,colon).toLowerCase(),v=s.slice(colon+1).trim();result.set(k,result.has(k)?result.get(k)+", "+v:v);}}return result;}
 const root="/collections/games/mercado-encantado";
 for(const path of [root,root+"/",root+"/index.html"]){const h=effective(path);assert.equal(h.has("x-frame-options"),false);assert.equal(h.get("content-security-policy"),"frame-ancestors 'self'");assert.equal(h.get("x-content-type-options"),"nosniff");}
 for(const path of ["/","/index.html","/studio","/settings",root+"/art/floor.svg","/collections/games/another/index.html"]){assert.equal(effective(path).get("x-frame-options"),"DENY");}
 const frame=read("src/MercadoEncantado.tsx");assert.match(frame,/sandbox="allow-scripts"/);assert.match(frame,/event\.source!==frame\.current\?\.contentWindow\|\|!\["null",window\.location\.origin\]\.includes\(event\.origin\)/);
});

import {groupCinema} from "../src/lib/collections/cinema-categories.ts";
test("Cinema mixes originals and official links in the same thematic shelves",()=>{
 for(const locale of ["en-GB","en-US","es-ES","es-MX"]){const films=collectionCatalogue.filter(x=>x.kind==="cinema"&&x.locale===locale),external=cinemaSourcesFor(locale),groups=groupCinema(films,external);const entries=groups.flatMap(g=>g.entries);const want=locale==="en-GB"?0:2;assert.equal(entries.length,films.length+want);assert.ok(entries.every(e=>e.item.locale===locale));assert.ok(groups.every(g=>g.entries.length));assert.equal(entries.filter(e=>e.type==="external").length,want);}
 const mexican=groupCinema(collectionCatalogue.filter(x=>x.kind==="cinema"&&x.locale==="es-MX"),cinemaSourcesFor("es-MX")).find(x=>x.id==="daily-life");assert.ok(mexican.entries.some(x=>x.type==="film"));assert.ok(mexican.entries.some(x=>x.type==="external"));
});


test("library uses fitted book covers and a real shelf edge without forcing landscape art into portrait",()=>{const ui=read("src/RoomCollection.tsx"),css=read("src/room-experience.css"),shelf=read("src/RoomShelf.tsx");assert.match(ui,/shelf-book-front/);assert.match(ui,/shelf-book-title/);assert.match(ui,/shelf-book-imprint/);assert.match(shelf,/count===1\?" shelf-single"/);assert.match(css,/shelf-book-front img\{[^}]*aspect-ratio:auto;object-fit:contain/);assert.match(css,/border-bottom:14px solid #805136/);assert.match(css,/shelf-library\.shelf-single .*justify-content:center/);});


test("library shelf preserves native cover aspect ratio and seats the book above the wooden edge",()=>{const css=read("src/room-experience.css"),ui=read("src/RoomCollection.tsx");assert.match(css,/\.shelf-library \.room-item img\{[^}]*height:auto;aspect-ratio:auto;object-fit:contain/);assert.match(css,/\.shelf-library \.room-shelf-rail\{[^}]*padding:10px 10px 0;[^}]*border-bottom:12px solid/);assert.match(css,/room-shelf-rail:has\(>\.room-item:only-child\)\{grid-auto-columns:min\(100%,270px\)/);assert.match(ui,/kind==="library"\?\x60\$\{item.minutes\} min\x60/);});


test("book opening and continuous narration share page transition timing and equal recall actions",()=>{const ui=read("src/RoomCollection.tsx"),hook=read("src/lib/collections/use-book-turn.ts"),css=read("src/room-experience.css");assert.match(ui,/book-opening-cover/);assert.match(css,/animation:reader-open-cover .64s/);assert.match(ui,/requestAutomatic\(1,advance\)/);assert.match(ui,/resumeNarration.current=\{page:target,token,run:\(\)=>next\(target,0\)\}/);assert.match(ui,/pending.page===page/);assert.match(ui,/generation.current===pending.token&&active/);assert.match(hook,/automatic.current=complete/);assert.match(ui,/Recall the adventure"/);assert.doesNotMatch(ui,/Recall the adventure \(optional\)/);assert.match(css,/reader-finish-pair\[data-paired=true\]\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);});
test("recorded book narration keeps each accent: own folder per locale, never a copy of the sister variant",async()=>{const {createHash}=await import("node:crypto");const {lostTravellerBooks}=await import("../src/lib/collections/lost-traveller.ts");const {bookAudioManifest}=await import("../src/lib/collections/book-audio.ts");const hash=p=>createHash("sha1").update(readFileSync(new URL("../public"+p,import.meta.url))).digest("hex");const by=Object.fromEntries(lostTravellerBooks.map(b=>[b.locale,bookAudioManifest(b)]));for(const [loc,rows] of Object.entries(by)){assert.equal(rows.length,14);for(const r of rows)assert.ok(r.path.includes("/"+loc+"/"),r.path);}for(const [a,b] of [["en-GB","en-US"],["es-ES","es-MX"]])by[a].forEach((r,i)=>assert.notEqual(hash(r.path),hash(by[b][i].path),r.path));const cast=JSON.parse(readFileSync(new URL("../assets/voices/voice-cast.json",import.meta.url),"utf8"));for(const role of ["woman-1","man-1","woman-2"]){const v=cast.roles[role].voices;assert.notEqual(v["en-GB"].id,v["en-US"].id,role);assert.notEqual(v["es-ES"].id,v["es-MX"].id,role);assert.doesNotMatch(v["en-GB"].status+v["es-ES"].status,/provis/);}});


test("cinema source previews use official host paths and screen tiles fit landscape mobile",()=>{const ui=read("src/RoomCollection.tsx"),css=read("src/room-experience.css"),art=read("src/RoomTileArt.tsx");for(const item of cinemaSources){assert.ok(item.thumbnail);assert.ok(["i.ytimg.com","gdb.voanews.com"].includes(new URL(item.thumbnail).hostname));}assert.equal(new Set(cinemaSources.map(x=>x.thumbnail)).size,8);assert.match(ui,/src=\{item.thumbnail\} external provider=\{item.credit\}/);assert.match(art,/referrerPolicy="no-referrer"/);assert.match(art,/onError=\{\(\)=>setFailed\(true\)\}/);assert.match(css,/\.room-screen-art\{[^}]*aspect-ratio:16\/9/);assert.match(css,/\.shelf-cinema \.room-shelf-rail,\.shelf-games \.room-shelf-rail\{grid-auto-columns:100%/);assert.match(art,/market-tile-cast/);assert.match(read("src/RoomShelf.tsx"),/position.prev\|\|position.next/);});
test("compressed media: book narration and Claude films ship Opus/WebM, Claude films render live with no per-language MP4",async()=>{const {lostTravellerBooks}=await import("../src/lib/collections/lost-traveller.ts");const {bookAudioManifest}=await import("../src/lib/collections/book-audio.ts");const {glassOfWaterFilms}=await import("../src/lib/collections/glass-of-water.ts");const {readdirSync}=await import("node:fs");const pub=p=>new URL("../public"+p,import.meta.url);const opus=p=>{const b=readFileSync(pub(p));return b.readUInt32BE(0)===0x1a45dfa3&&b.includes("A_OPUS");};for(const book of lostTravellerBooks)for(const r of bookAudioManifest(book)){assert.match(r.path,/\.webm$/);assert.ok(opus(r.path),r.path);}assert.equal(readdirSync(pub("/audio/books/lost-traveller/v1/en-GB")).filter(f=>f.endsWith(".mp3")).length,0);for(const film of glassOfWaterFilms){assert.ok(film.live,film.id);assert.ok(opus(film.video),film.video);for(const p of [film.live.script,film.live.data,film.live.timing])assert.ok(existsSync(pub(p)),p);const timing=JSON.parse(readFileSync(pub(film.live.timing),"utf8"));assert.equal(Object.keys(timing).length,film.transcript.length);}assert.equal(readdirSync(pub("/collections/films/a-glass-of-water")).filter(f=>f.endsWith(".mp4")).length,0);const ui=read("src/RoomCollection.tsx");assert.match(ui,/mountLiveFilm\(live,el\)/);assert.match(ui,/livePlayer\.current\?\.render\(now\)/);});
test("padrão de minigames: contagem com cd-tick em todos os jogos e voltar com som",()=>{assert.match(read("src/SoundHunt.tsx"),/playSfx\("cdTick"\)/);const m=read("public/collections/games/mercado-encantado/index.html");assert.match(m,/cd-tick\.mp3/);assert.match(m,/sfx\.tick\(\)/);assert.match(read("src/RoomCollection.tsx"),/playSfx\("back"\)/);assert.ok(existsSync(new URL("../docs/game/MINIGAME_STANDARD.md",import.meta.url)));});
test("Mercado Encantado repõe ingredientes necessários aos pedidos abertos",()=>{const m=read("public/collections/games/mercado-encantado/index.html");assert.match(m,/function ensureStock\(\)/);assert.match(m,/function renderAll\(full\)\{ ensureStock\(\)/);});
test("Caça ao Som aceita um único toque por rodada; Mercado traduz a interface em inglês",()=>{const h=read("src/SoundHunt.tsx");assert.match(h,/if\(!correct\)\{wrong\.current=true;setCombo\(0\);lock\.current=true;/);assert.match(read("src/MercadoEncantado.tsx"),/&ui=en/);const m=read("public/collections/games/mercado-encantado/index.html");assert.match(m,/get\('ui'\)!=='en'/);assert.match(m,/Enchanted Market/);});

test("shelf displays one visible index without a repeated range",()=>{const shelf=read("src/RoomShelf.tsx");assert.ok(shelf.includes("position.first===position.last?position.first:"));assert.ok(shelf.includes("`${position.first}–${position.last}`} / {count}"));});

test("book 2 Whose Bag Is It? covers the whole Vila, has no es-MX and keeps complementary glossary terms outside the learned repertoire",()=>{
 assert.deepEqual(whoseBagBooks.map(b=>b.locale),["en-GB","en-US","es-ES"]);
 for(const book of whoseBagBooks){
  assert.ok(validCollectionItem(book),book.locale);assert.equal(book.pages.length,8);assert.equal(book.narration,"device");
  assert.ok(book.requiredPhases.includes("village.profile")&&book.requiredPhases.includes("village.ability"));
  assert.equal(eligibleCollection([book],"library",book.locale,book.requiredPhases.filter(x=>x!=="village.profile")).length,0);
  assert.equal(eligibleCollection([book],"library",book.locale,book.requiredPhases).length,1);
  const gl=book.pages.flat().flatMap(s=>s.glossary??[]);assert.ok(gl.some(x=>!x.phaseId),"complementary terms are clickable");assert.ok(gl.some(x=>x.phaseId));
 }
 assert.equal(whoseBagBooks[0].title,"Whose Bag Is It?");assert.equal(whoseBagBooks[2].title,"¿De quién es la mochila?");
});

test("Mercado Encantado phase 2 is a separate preview entry for en-GB, en-US and es-ES with pantry/kitchen tabs",()=>{
 assert.deepEqual(mercadoPhase2Games.map(g=>g.locale),["en-GB","en-US","es-ES"]);
 for(const g of mercadoPhase2Games){assert.ok(validCollectionItem(g));assert.ok(g.requiredPhases.includes("village.ability"));assert.ok(g.id.includes("-phase2-"));assert.ok(!collectionCatalogue.some(x=>x.id===g.id));}
 const html=read("public/collections/games/mercado-encantado/index.html");
 for(const f of ["oven","pot","bowl"])assert.ok(html.includes("art/"+f+".svg"));assert.match(html,/sto\('shelf','shelf','shelf'/);assert.match(html,/sto\('basket','basket','basket'/);
 for(const f of ["oven","pot","bowl","shelf","basket"])assert.ok(read("public/collections/games/mercado-encantado/art/"+f+".svg").includes("<svg"));
 assert.match(html,/PH2 = q.get\('phase'\)==='2'/);assert.match(html,/data-pane/);
 assert.match(read("src/MercadoEncantado.tsx"),/&phase=2/);assert.match(read("src/StudioSpaces.tsx"),/mercadoPhase2Games/);
});

test("introdução padrão dos jogos: slides para os jogos sem lição própria",async()=>{const {howToSlides,howToKey}=await import("../src/lib/collections/game-howto.ts");for(const e of ["sound-hunt","mercado-encantado"]){assert.ok(howToSlides[e].length>=3);for(const x of howToSlides[e]){assert.ok(x.title[0]&&x.title[1]&&x.text[0]&&x.text[1]);}}assert.equal(howToKey("sound-hunt"),"lexorune:howto:v1:sound-hunt");});
