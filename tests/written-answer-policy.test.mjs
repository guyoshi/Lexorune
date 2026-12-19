import test from "node:test";
import assert from "node:assert/strict";
import {writtenSurface,writtenFold,writtenPairs,gradeWritten} from "../src/lib/written-answer.ts";
import {gradeActivity} from "../src/lib/study/core.ts";
import {writingFeedback} from "../src/lib/writing-feedback.ts";
import {earlyPhases,makeActivities} from "../src/lib/early-island.ts";

const noted=(answer,keys,locale)=>{const r=gradeWritten(answer,keys,{locale});return r.result==="correct"&&r.match==="spelling"&&r.feedback_note==="spelling";};

test("case, spacing and punctuation never change the verdict and never add a note",()=>{
 for(const [answer,key,locale] of [["UN MOMENTO POR FAVOR","Un momento, por favor.","es-ES"],["un momento por favor","Un momento, por favor.","es-MX"],["Un momento，por favor。","Un momento, por favor.","es-ES"],["  Thank   you  ","Thank you.","en-GB"],["i’m fine","I'm fine","en-US"]]){
  const r=gradeWritten(answer,[key],{locale});
  assert.equal(r.result,"correct",answer);
  assert.equal(r.match,"exact",answer);
  assert.equal(r.feedback_note,undefined,answer);
 }
 assert.equal(writtenSurface("Un momento，por favor。"),"un momento por favor");
});

test("omitted accents are correct with a note and the authored form",()=>{
 for(const [answer,key,locale] of [["Mas despacio, por favor","Más despacio, por favor.","es-ES"],["que tal","¡Qué tal!","es-MX"],["no entiendo mas despacio por favor","No entiendo. Más despacio, por favor.","es-MX"]]){
  const r=gradeWritten(answer,[key],{locale});
  assert.equal(r.result,"correct",answer);
  assert.equal(r.match,"spelling",answer);
  assert.equal(r.feedback_note,"spelling",answer);
  assert.equal(r.corrected_form,key,answer);
 }
 assert.equal(writingFeedback("holá",["Hola"],"es-MX"),"note");
 assert.equal(writingFeedback("adios",["Adiós"],"es-ES"),"note");
 assert.equal(writingFeedback("No entiendo. Mas despacio, por favor",["No entiendo. Más despacio, por favor"],"es-MX"),"note");
 assert.equal(noted("Um momento por favor",["Un momento, por favor."],"es-ES"),true);
 assert.equal(gradeWritten("Um momento por favor",["Un momento, por favor."],{locale:"es-ES"}).corrected_form,"Un momento, por favor.");
});

test("meaning-bearing accents and new letters stay different",()=>{
 for(const [answer,key,locale] of [["si","Sí","es-ES"],["sí","si","es-ES"],["el","él","es-ES"],["él","el","es-ES"],["tu","tú","es-MX"],["tú","tu","es-MX"],["mi","mí","es-ES"],["aun","aún","es-ES"],["dé nada","De nada.","es-ES"],["de nada","Dé nada.","es-ES"],["ano","año","es-ES"],["ano","año","es-MX"]]){
  assert.equal(gradeWritten(answer,[key],{locale}).result,"incorrect",answer);
 }
 assert.equal(writtenFold("año"),"año");
 assert.equal(writtenFold("España"),"España");
 assert.equal(writtenFold("corazón"),"corazon");
 assert.equal(writingFeedback("si",["Sí"],"es-ES"),"incorrect");
 assert.equal(writingFeedback("Entiendo. Mas despacio, por favor",["No entiendo. Más despacio, por favor"],"es-MX"),"incorrect");
 assert.equal(writingFeedback("I need water",["I don't need water"],"en-GB"),"incorrect");
});

test("one authored typo is accepted with a note, a cut word or a swapped word never is",()=>{
 for(const [answer,key,locale] of [["I need watter","I need water","en-US"],["I need watre","I need water","en-US"],["I need watr","I need water","en-US"],["I need waterr","I need water","en-US"],["I need watter","I need water","en-GB"]]){
  assert.equal(noted(answer,[key],locale),true,answer);
 }
 for(const [answer,key,locale] of [["Thank yo","Thank you.","en-GB"],["Thank","Thank you.","en-GB"],["Thank no","Thank you.","en-GB"],["I need watter","I don't need water","en-GB"],["I need sugar","I need water","en-GB"],["I need water","I need water please","en-GB"],["I need wattter","I need water","en-GB"]]){
  assert.notEqual(gradeWritten(answer,[key],{locale}).result,"correct",answer);
 }
 assert.equal(writingFeedback("Thank yo",["Thank you."],"en-GB"),"incorrect");
});

test("strict rubrics keep the exact surface rule and skip the spelling layer",()=>{
 for(const [answer,key,locale] of [["Mas despacio por favor","Más despacio, por favor.","es-ES"],["I need watter","I need water","en-US"],["Um momento por favor","Un momento, por favor.","es-ES"]]){
  assert.equal(gradeWritten(answer,[key],{locale,strict:true}).result,"incorrect",answer);
  assert.equal(gradeWritten(answer.toUpperCase(),[key],{locale,strict:true}).result,"incorrect",answer);
 }
 assert.equal(gradeWritten("un momento por favor",["Un momento, por favor."],{locale:"es-ES",strict:true}).result,"correct");
});

test("another authored answer in the same slot is a known error, an open paraphrase is not",()=>{
 const r=gradeWritten("I'm lost",["I need water"],{locale:"en-GB",other:["I'm lost"]});
 assert.equal(r.result,"incorrect");
 assert.equal(r.determined,true);
 const open=gradeWritten("Could I have some water, please?",["I need water"],{locale:"en-GB",other:["I'm lost"]});
 assert.equal(open.result,"incorrect");
 assert.notEqual(open.determined,true);
});

test("every lesson surface shares the single policy",()=>{
 const slow=makeActivities(earlyPhases[3]).find(a=>a.kind==="recall"&&a.chunk.id==="slowly");
 assert.equal(gradeActivity(slow,"es-ES","Más despacio por favor"),"correct");
 assert.equal(gradeActivity(slow,"es-ES","Mas despacio por favor"),"correct");
 assert.equal(gradeActivity(slow,"es-ES","Despacio"),"incorrect");
 assert.equal(gradeActivity(slow,"en-GB","Slowly pleaze"),"correct");
 assert.equal(gradeActivity(slow,"es-ES","Más despaio por favor"),"correct");
 assert.equal(Object.keys(writtenPairs).sort().join(","),"en,es");
});

test("server SQL spelling key mirrors the client policy (I-104)",async()=>{
 const {readFileSync,readdirSync}=await import("node:fs");
 const dir=new URL("../supabase/migrations/",import.meta.url);
 const sql=readdirSync(dir).filter(f=>f.endsWith(".sql")).sort().map(f=>readFileSync(new URL(f,dir),"utf8")).join("\n");
 const quote=s=>"'"+s.replaceAll("'","''")+"'";
 // Every reviewed client pair is seeded on the server (historical seed or I-104 migration).
 for(const [language,pairs] of Object.entries(writtenPairs))for(const [wrong,right] of pairs){
  const entered=writtenSurface(wrong),canonical=writtenSurface(right);
  assert.ok(sql.includes(`(${quote(entered)},${quote(canonical)})`)||sql.includes(`(${quote(entered)},${quote(canonical)},${quote(language)})`),`missing server pair ${language}: ${entered} -> ${canonical}`);
 }
 const alignment=readFileSync(new URL("20261219135233_written_answer_policy_sql_alignment.sql",dir),"utf8");
 for(const marker of ["written_surface","written_fold","written_near_miss","matches_minor_spelling","grade_written","p_strict","'el','tu','mi','si','te','se','de','me','aun'"])assert.ok(alignment.includes(marker),marker);
 // Recall is no longer gated on the adaptive policy; strict keeps the exact surface.
 assert.doesNotMatch(alignment,/activity_policy='adaptive-v1' and v_key\.kind='recall'[\s\S]{0,200}island_minor_spelling/);
 const regression=readFileSync(new URL("../supabase/tests/spelling_memory_regression.sql",import.meta.url),"utf8");
 for(const marker of ["grade_written('Um momento por favor'","grade_written('I need watter'","'si','[\"sí\"]'","true) where result='incorrect'"])assert.ok(regression.includes(marker),marker);
});
