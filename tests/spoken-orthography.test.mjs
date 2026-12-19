import {test} from "node:test";
import assert from "node:assert/strict";
import {gradeClosedOral,providerTranscript} from "../supabase/functions/_shared/assessment-evidence.ts";
test("omitted acute accents in complete spoken answers are not spelling errors",()=>{
 for(const [heard,expected] of [["Si soy Ana.","Sí, soy Ana."],["Si,soy Ana.","Sí, soy Ana."],["Donde esta el museo","¿Dónde está el museo?"],["Cuanto cuesta el cafe","¿Cuánto cuesta el café?"],["El medico esta aqui","El médico está aquí"],["Como te llamas","¿Cómo te llamas?"],["Si me llamo Laura","Sí, me llamo Laura"]]){
  assert.equal(gradeClosedOral(heard,[expected],[],true),"correct",heard);
  assert.notEqual(gradeClosedOral(heard,[expected]),"correct",heard);
 }
});
test("no relaxed match for new letters, wrong accents, missing words, or ambiguous authored alternatives",()=>{
 for(const [heard,expected] of [["No soy Ana","Sí soy Ana"],["Dónde esta el museo","Dónde está la estación"],["Tengo un ano","Tengo un año"],["El pinguino nada","El pingüino nada"],["El medíco está aquí","El médico está aquí"],["si","sí"],["soy","sí soy Ana"]])assert.notEqual(gradeClosedOral(heard,[expected],[],true),"correct",heard);
 assert.equal(gradeClosedOral("Quiero papa",["Quiero papá"],["Quiero papa"],true),"inconclusive");
 assert.notEqual(gradeClosedOral("um cafe por favor",["un café por favor"],[],true,false),"correct");
 assert.equal(gradeClosedOral("No soy Ana",["Sí soy Ana"],["No soy Ana"],true),"incorrect");
 assert.equal(providerTranscript({duration:2,text:"Si soy Ana",segments:[{no_speech_prob:.9,avg_logprob:-.2,compression_ratio:1}]}),null);
});
