import test from "node:test";
import assert from "node:assert/strict";
import {laterDiscoveryIds,laterDiscoveryItems} from "../src/lib/later-discovery-items.ts";
import {extraCatalogue,extraReviewReadyAt,isExtraItemId} from "../src/lib/expression-extras.ts";
import {planLessonReview} from "../src/lib/review.ts";
test("Every Village and authored Forest secret expression and postcard item joins review after an observed response",()=>{
 for(const locale of ["en-GB","en-US","es-ES"]){
  const ids=new Set();
  for(const slot of laterDiscoveryIds){const rows=laterDiscoveryItems(slot,locale);assert.ok(rows.length);
   for(const e of rows){assert.ok(!ids.has(e.id));ids.add(e.id);assert.ok(isExtraItemId(e.id));assert.ok(extraCatalogue(locale).some(x=>x.id===e.id));
    const events=[{id:"initial",item_id:e.id,modality:"recognition",result:"correct",created_at:"2026-01-01T00:00:00Z"}];
    const due=extraReviewReadyAt(events,new Date("2026-01-03")).get(e.id);assert.equal(due,Date.parse("2026-01-02"));
    assert.ok(planLessonReview([e.id,"hello"],events,new Date(due),5).some(x=>x.item_id===e.id&&x.modality==="recognition"));
   }
  }
 }
 assert.equal(laterDiscoveryItems("village.extra.01","es-MX").length,0);
});
