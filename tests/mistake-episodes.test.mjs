import test from "node:test";import assert from "node:assert/strict";
import {mistakeEpisodes,planLessonReview} from "../src/lib/review.ts";
const now=new Date("2026-12-07T12:00:00Z");
const e=(id,day,result,modality="writing",item_id="hello")=>({id,item_id,modality,result,created_at:"2026-12-"+day+"T09:00:00Z"});
test("two spaced correct retests resolve an error episode; immediate repetition does not",()=>{
 const a=e("a","01","incorrect"),b=e("b","01","correct"),c=e("c","02","correct"),d=e("d","03","correct");
 let m=mistakeEpisodes([a,b,c],now).get("hello:writing");assert.equal(m.active,true);assert.equal(m.successfulRetests,1);
 m=mistakeEpisodes([a,b,c,d],now).get("hello:writing");assert.equal(m.active,false);assert.equal(m.successfulRetests,2);
});
test("duplicate evidence, modalities and reactivation are independent",()=>{
 const a=e("a","01","incorrect"),b=e("b","02","incorrect"),c=e("c","03","correct"),d=e("d","04","correct"),r=e("r","05","incorrect");
 const m=mistakeEpisodes([a,a,b,c,d,r,e("s","06","correct","speaking")],now);
 assert.equal(m.get("hello:writing").occurrences,1);assert.equal(m.get("hello:writing").active,true);assert.equal(m.has("hello:speaking"),false);
 assert.equal(mistakeEpisodes([a,a,b],now).get("hello:writing").occurrences,2);
});
test("recurring due difficulty is prioritised without introducing unknown items",()=>{
 const q=planLessonReview(["hello","bye"],[e("a","01","incorrect"),e("b","02","incorrect"),e("c","02","incorrect","writing","bye")],now,5);
 assert.equal(q[0].item_id,"hello");assert.equal(q[0].modality,"writing");assert.ok(q.every(x=>["hello","bye"].includes(x.item_id)));
});

test("orthographic evidence remains distinct from unclassified mistakes",()=>{const rows=[{id:"s",item_id:"hello",modality:"writing",result:"incorrect",created_at:"2026-12-01T10:00:00Z",error_kind:"spelling"},{id:"u",item_id:"hello",modality:"writing",result:"incorrect",created_at:"2026-12-02T10:00:00Z",error_kind:"unclassified"}];const episode=mistakeEpisodes(rows,new Date("2026-12-07")).get("hello:writing");assert.equal(episode.spellingOccurrences,1);assert.equal(episode.unclassifiedOccurrences,1);assert.equal(episode.occurrences,2);});


test("a correct response with an orthographic note cannot resolve an active mistake episode",()=>{
 const rows=[e("a","01","incorrect"),{...e("b","02","correct"),error_kind:"spelling"},e("c","03","correct")];
 const active=mistakeEpisodes(rows,now).get("hello:writing");assert.equal(active.active,true);assert.equal(active.successfulRetests,1);
 assert.equal(mistakeEpisodes([...rows,e("d","04","correct")],now).get("hello:writing").active,false);
});
