import test from "node:test";
import assert from "node:assert/strict";
import {personalActivityLines,localActivityFragment} from "../src/lib/personal-activity.ts";
import {eraCandidates} from "../src/lib/lexo-era-references.ts";
test("activity requires consent and exact current confirmed fact",()=>{
 const input={consent:true,revision:2,interests:"Adoro viajar pela Itália",ui:"pt-BR",target:"en-GB",cache:[]};
 assert.equal(personalActivityLines(input)[0].targetText,"I remember you enjoy travelling around Italy.");
 assert.equal(localActivityFragment(input.interests,"en-US"),"traveling around Italy");
 assert.deepEqual(personalActivityLines({...input,consent:false}),[]);
 assert.deepEqual(personalActivityLines({...input,interests:"Unknown interest"}),[]);
});
test("stale fragments are not displayed",()=>{
 const input={consent:true,revision:2,interests:"Adoro xadrez",ui:"pt-BR",target:"en-GB",cache:[{fact:"Adoro xadrez",locale:"pt-BR",fragment:"jogar xadrez",fact_revision:1},{fact:"Adoro xadrez",locale:"en-GB",fragment:"playing chess",fact_revision:1}]};
 assert.deepEqual(personalActivityLines(input),[]);
 assert.equal(personalActivityLines({...input,cache:input.cache.map(r=>({...r,fact_revision:2}))})[0].targetText,"I remember you enjoy playing chess.");
});
test("era references require consent, adulthood and matching interest",()=>{
 const now=new Date("2026-12-11T00:00:00Z");
 assert.ok(eraCandidates("1990-01-01",true,"games",now).some(r=>r.id==="nintendo-ds"));
 assert.deepEqual(eraCandidates("1990-01-01",false,"games",now),[]);
 assert.deepEqual(eraCandidates("2015-01-01",true,"games",now),[]);
});
