import test from "node:test";
import assert from "node:assert/strict";
import {BackHistory,backMarker,readBackMark,screenPath} from "../src/lib/back-history.ts";
function harness(){
 let queue=[],states=[{external:true},{initial:true}],cursor=1,path=["home"],controller;
 const flush=()=>{let n=0;while(queue.length){assert.ok(++n<100,"history reconciliation loop");queue.shift()();}};
 const port={state:()=>states[cursor],replace:m=>{states[cursor]={...states[cursor],[backMarker]:m};},push:m=>{states=states.slice(0,cursor+1);states.push({[backMarker]:m});cursor++;},go:n=>{cursor+=n;assert.ok(cursor>=0&&cursor<states.length);queue.push(()=>controller.pop(states[cursor]));},schedule:f=>queue.push(f)};
 controller=new BackHistory(port,()=>path.length-1,()=>{if(path.length<=1)return false;path=path.slice(0,-1);return true;});
 controller.attach("fixture-document");flush();
 return {controller,port,flush,depth:()=>readBackMark(port.state())?.depth??null,view:()=>path.at(-1),navigate:(v)=>{path=screenPath(path,v,"home",["intro","memory-consent"]);controller.request();flush();},back:()=>{port.go(-1);flush();},forward:()=>{port.go(1);flush();}};
}
test("history reflects actual screens; root does not capture Back; forward cannot resurrect a stage",()=>{
 const h=harness();assert.equal(h.depth(),0);
 h.navigate("map");h.navigate("study");assert.equal(h.depth(),2);
 h.back();assert.equal(h.view(),"map");assert.equal(h.depth(),1);
 h.forward();assert.equal(h.view(),"map");assert.equal(h.depth(),1);
 h.navigate("settings");h.navigate("home");assert.equal(h.depth(),0);
 h.back();assert.equal(h.depth(),null);assert.equal(h.view(),"home");
});
test("local layers close top first, guard restores entry, busy cannot exit",()=>{
 const h=harness();h.navigate("map");h.navigate("study");
 let open=false,busy=true,overlay=true,remove;
 const guard=h.controller.register(Symbol(),1,50,()=>{if(!busy)open=!open;return false;});
 remove=h.controller.register(Symbol(),1,90,()=>{overlay=false;remove();return true;});h.flush();assert.equal(h.depth(),4);
 h.back();assert.equal(overlay,false);assert.equal(h.depth(),3);
 h.back();assert.equal(open,false);assert.equal(h.view(),"study");assert.equal(h.depth(),3);
 busy=false;h.back();assert.equal(open,true);assert.equal(h.depth(),3);
 h.back();assert.equal(open,false);assert.equal(h.depth(),3);
 guard();h.navigate("map");assert.equal(h.depth(),1);
 h.back();assert.equal(h.depth(),0);
});
test("wizard depth unwinds individual steps and irreversible onboarding screens are not replayed",()=>{
 const h=harness();let step=2,remove;const id=Symbol();
 const register=()=>{remove?.();remove=h.controller.register(id,step,30,()=>{step--;register();return true;});};
 register();h.flush();assert.equal(h.depth(),2);h.back();assert.equal(step,1);assert.equal(h.depth(),1);h.back();assert.equal(step,0);assert.equal(h.depth(),0);
 h.navigate("memory-consent");assert.equal(h.depth(),0);h.navigate("intro");h.navigate("map");assert.equal(h.depth(),1);
 h.back();assert.equal(h.view(),"home");assert.equal(h.depth(),0);
});
test("a stale marker from a previous document is replaced without travelling to old history",()=>{
 let state={[backMarker]:{id:"old-document",depth:9}},go=0;
 const c=new BackHistory({state:()=>state,replace:m=>{state={[backMarker]:m};},push:()=>assert.fail("no push"),go:()=>go++,schedule:f=>f()},()=>0,()=>false);
 c.attach("fresh-document");assert.deepEqual(readBackMark(state),{id:"fresh-document",depth:0});assert.equal(go,0);
});
