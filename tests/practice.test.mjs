import test from 'node:test';
import assert from 'node:assert/strict';
import {steps,gradeRecall,emptySnapshot,advance,validSnapshot,phrase,meaning} from '../src/lib/practice.ts';
import {findVoice} from '../src/lib/speech.ts';
test('variants, real recall and accent feedback',()=>{
 assert.equal(phrase(1,'en-GB'),'Good morning!');assert.equal(phrase(1,'es-MX'),'¡Buenos días!');
 assert.equal(meaning(1,'en-GB'),'Good morning!');assert.equal(meaning(1,'pt-BR'),'Bom dia!');
 assert.equal(gradeRecall(0,'en-GB','Hi!'),'correct');assert.equal(gradeRecall(1,'es-ES','Buenos dias'),'incorrect');
 assert.equal(gradeRecall(1,'es-ES','¡Buenos días!'),'correct');assert.equal(gradeRecall(1,'en-US','goodbye'),'incorrect');
});
test('checkpoint rejects fabricated ordering and modes',()=>{
 const a=advance(emptySnapshot(),{id:steps[0].id,modality:'exposure',result:'observed',assisted:true});
 assert.equal(validSnapshot(a),true);assert.equal(validSnapshot({...a,cursor:4}),false);assert.equal(validSnapshot({...a,outcomes:[{...a.outcomes[0],modality:'speaking-self-report'}]}),false);
 assert.throws(()=>advance(a,{id:steps[2].id,modality:'exposure',result:'observed',assisted:true}));
});
test('voice selects exact locale or same-language fallback only',()=>{
 const gb={lang:'en-GB'},us={lang:'en-US'},es={lang:'es-MX'};
 assert.equal(findVoice([us,gb,es],'en-GB').voice,gb);assert.equal(findVoice([us,es],'en-GB').exact,false);assert.equal(findVoice([es],'en-GB'),undefined);
});
