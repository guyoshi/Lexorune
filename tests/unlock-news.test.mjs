import test from "node:test";
import assert from "node:assert/strict";
import {newsKinds,parseNewsSnapshot} from "../src/lib/unlock-news.ts";
test("first snapshot is silent; only new ids raise grouped notices in a stable order",()=>{
 assert.deepEqual(newsKinds(null,["cinema:a"]),[]);
 assert.deepEqual(newsKinds(["cinema:a"],["cinema:a"]),[]);
 assert.deepEqual(newsKinds(["cinema:a"],["cinema:a","games:g","library:b","games:h","phase:forest.routine"]),["phase","library","games"]);
});
test("snapshot parsing rejects bad storage",()=>{assert.equal(parseNewsSnapshot({}),null);assert.equal(parseNewsSnapshot([1]),null);assert.deepEqual(parseNewsSnapshot(["x"]),["x"]);});
