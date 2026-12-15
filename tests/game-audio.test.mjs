import test from "node:test";
import assert from "node:assert/strict";
import {gameAudioRows,marketCue,marketOrderText,marketRoles} from "../src/lib/collections/game-audio.ts";
test("catalogue includes actual game cues and stable regional roles",()=>{
 const rows=gameAudioRows("en-GB");
 assert.equal(rows.filter(r=>r.gameId==="sound-hunt").length,3);
 assert.equal(rows.filter(r=>r.gameId==="sound-hunt-2").length,144);
 assert.equal(rows.filter(r=>r.gameId==="mercado-encantado").length,48);
 assert.equal(rows.filter(r=>r.gameId==="mercado-encantado-phase2").length,54);
 assert.equal(new Set(Object.values(marketRoles)).size,6);
 assert.deepEqual(marketCue(["apple","choppedCarrot"],"horse","en-GB",1),{text:"an apple and a chopped carrot, please!",voiceRole:"man-1"});
 assert.equal(marketOrderText(["redTomato","redTomato","bakedBig"],"es-ES",2),"Ponme dos tomates rojos y una patata grande al horno, por favor.");
 assert.equal(marketCue(["invalid"],"horse","en-GB",1),null);
 assert.equal(marketCue(["apple","choppedCarrot"],"__proto__","en-GB",1),null);
 assert.ok(gameAudioRows("es-MX").every(r=>!r.gameId.endsWith("2")));
});
