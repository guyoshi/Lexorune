import test from "node:test";import assert from "node:assert/strict";import {linePool,selectLine,occasion,parseLexoSuggestions,lexoSuggestionPrompt,weeklyLexoStyles,parseLineState,recentPracticeIds} from "../src/lib/lexo-lines.ts";
const ctx={worldId:"island",locale:"pt-BR",country:"PT",birthDate:"1995-04-30",interest:"games",practised:[{id:"hello",phrase:"Hello!"}],completed:0};
test("local lines include interests and real practice; ordinary visits are stable",()=>{const date=new Date(2026,11,7),pool=linePool(ctx,date);assert.ok(pool.length>=40);assert.ok(pool.some(x=>x.category==="interest"));assert.ok(pool.some(x=>x.category==="practice"&&x.text.includes("Hello!")));const first=selectLine(ctx,date,"scope",null);assert.equal(selectLine(ctx,date,"scope",first.state).line.id,first.line.id);const next=selectLine({...ctx,completed:1},date,"scope",first.state);assert.notEqual(next.line.id,first.line.id);const nextDay=selectLine({...ctx,completed:1},new Date(2026,11,8),"scope",next.state);assert.notEqual(nextDay.line.id,next.line.id);});
test("birthday takes priority over holiday and persists through lessons",()=>{const c={...ctx,birthDate:"1995-12-25"},date=new Date(2026,11,25);assert.equal(occasion(c,date),"birthday");const a=selectLine(c,date,"scope",null);assert.equal(a.line.category,"birthday");assert.equal(selectLine({...c,completed:10},date,"scope",a.state).line.id,a.line.id);assert.equal(occasion({...c,birthDate:null},date),"12-25");assert.equal(occasion(ctx,new Date(2027,3,25)),"PT:04-25");});
test("AI lines must match context, never export DOB",()=>{const c={locale:"pt-BR",target:"en-GB",interest:null,practised:[{id:"hello",phrase:"Hello!"}]};const a=parseLexoSuggestions('[{"template_id":"practice:hello:0"}]',c);assert.equal(a.length,1);assert.throws(()=>parseLexoSuggestions('[{"template_id":"interest:games:0"}]',c));assert.throws(()=>parseLexoSuggestions('[{"template_id":"practice:unknown:0"}]',c));assert.doesNotMatch(lexoSuggestionPrompt({...c,birthDate:ctx.birthDate}),/1995-04-30/);});

test("AI template imports reject free text and duplicated selections",()=>{const c={locale:"pt-BR",target:"en-GB",interest:null,practised:[{id:"hello",phrase:"Hello!"}]};const a=parseLexoSuggestions('[{"template_id":"practice:hello:0"}]',c);assert.ok(a[0].text.includes("Hello!"));assert.throws(()=>parseLexoSuggestions('[{"template_id":"general::0","text":"invented"}]',c));assert.throws(()=>parseLexoSuggestions('[{"template_id":"general::0"},{"template_id":"general::0"}]',c));assert.throws(()=>parseLexoSuggestions('[{"category":"general","binding":"","text":"invented"}]',c));assert.ok(linePool(ctx,new Date(2026,11,7),[]).some(x=>x.category==="general"));});

test("37 selected general lines and 8 per interest; independent of AI",()=>{
 const d=new Date(2026,11,7),base={...ctx,interest:null,practised:[],target:"es-ES",completed:0};
 assert.equal(linePool(base,d).filter(x=>x.category==="general").length,37);
 for(const interest of ["games","films","travel","nature","food","sport","reading"])assert.equal(linePool({...base,interest},d).filter(x=>x.category==="interest").length,8);
});
test("seven-day rotation, thirty-day no-repeat window and no adjacent repeated target phrase",()=>{
 const c={...ctx,target:"es-ES",completed:12,practised:[{id:"hello",phrase:"¡Hola!"},{id:"bye",phrase:"¡Adiós!"}]};
 assert.equal(weeklyLexoStyles.length,7);
 let state=null,seen=[],prevPhrase="";
 for(let i=0;i<60;i++){
 const d=new Date(2027,1,1+i,12),special=occasion(c,d),r=selectLine(c,d,"test-scope",state);
 assert.equal(selectLine(c,d,"test-scope",r.state).line.id,r.line.id);
 if(!special){assert.ok(!seen.filter(x=>i-x.day<=30).some(x=>x.text===r.line.text),r.line.text);if(r.state.lastPhrase&&prevPhrase)assert.notEqual(r.state.lastPhrase,prevPhrase);}
 if(!special)seen.push({day:i,text:r.line.text});prevPhrase=r.state.lastPhrase;state=parseLineState(r.state);
 }
 const sat=new Date(2027,1,6,12),sun=new Date(2027,1,7,12);
 assert.equal(selectLine(c,sat,"s",null).line.category,"practice");
 assert.equal(selectLine(c,sun,"s",null).line.category,"general");
});

test("30 calendar days of visits survive multiple same-day achievements",()=>{
 const c={...ctx,target:"es-MX",practised:[],interest:null};let state=null,seen=[];
 for(let i=0;i<35;i++)for(let completed=0;completed<3;completed++){
 const d=new Date(2027,4,1+i,12),r=selectLine({...c,completed},d,"s",state);
 if(!occasion(c,d)){const fresh=linePool({...c,completed},d).some(x=>!seen.some(v=>i-v.day<=30&&v.text===x.text));if(fresh)assert.ok(!seen.some(x=>i-x.day<=30&&x.text===r.line.text));seen.push({day:i,text:r.line.text});}
 state=parseLineState(r.state);
 }
});

test("real recent expressions receive priority after two or three calendar days, not birthdays",()=>{
 const now=new Date(2027,1,1,12),at=new Date(2027,0,30,12).toISOString();
 const c={...ctx,target:"es-ES",completed:2,practised:[{id:"hello",phrase:"¡Hola!",practisedAt:at},{id:"bye",phrase:"¡Adiós!",practisedAt:new Date(2027,0,20,12).toISOString()}]};
 assert.deepEqual([...recentPracticeIds(c.practised,now)],["hello"]);
 const a=selectLine(c,now,"recent",null);
 assert.equal(a.line.category,"practice");assert.equal(a.line.binding,"hello");
 const b=selectLine(c,new Date(2027,1,2,12),"recent",a.state);
 assert.notEqual(b.line.phrase,a.line.phrase);
 assert.equal(selectLine({...c,birthDate:"1995-02-01"},now,"recent",null).line.category,"birthday");
 assert.ok(!lexoSuggestionPrompt({...c,interest:null}).includes(at));
});
test("existing fixed occasions get three variations, birthdays have humorous alternatives",()=>{
 const dates=[["PT",2027,0,1],["PT",2027,11,24],["PT",2027,11,25],["PT",2027,11,31],["PT",2027,9,31],["PT",2027,3,25],["PT",2027,5,10],["BR",2027,8,7],["BR",2027,10,15],["US",2027,6,4],["CA",2027,6,1],["ES",2027,9,12],["ES",2027,0,6],["MX",2027,8,16],["MX",2027,10,2],["GB",2027,11,26],["IE",2027,2,17],["FR",2027,6,14],["DE",2027,9,3],["IT",2027,5,2],["PT",2027,9,5],["BR",2027,5,24]];
 for(const [country,y,m,d] of dates){const pool=linePool({...ctx,country,birthDate:null},new Date(y,m,d,12));assert.equal(pool.length,3,country+":"+m+":"+d);assert.equal(new Set(pool.map(x=>x.text)).size,3);}
 const b=linePool({...ctx,birthDate:"1995-02-01"},new Date(2027,1,1,12));assert.ok(b.length>=6);assert.ok(b.some(x=>x.text.includes("polegares")));
});
