import test from "node:test";import assert from "node:assert/strict";import {readFileSync,readdirSync} from "node:fs";
import {createAccountState,mirrored} from "../src/lib/account-state-core.ts";
// P03-10 · os três testes da base (I-109), sem API nova: reenvio sem duplicar, troca de conta sem vazar, sessão vencida sem apagar.
function world(){
 const ls=new Map(),db=new Map(),calls=[],mode={fail:false};
 const store={keys:()=>[...ls.keys()],get:k=>ls.has(k)?ls.get(k):null,set:k=>0,remove:k=>0};
 let core;
 store.set=(k,v)=>{ls.set(k,String(v));core.onSet(k,String(v));};store.remove=k=>{ls.delete(k);core.onRemove(k);};
 const client={from:()=>({
  upsert:async(rows)=>{calls.push(["upsert",rows.length]);if(mode.fail)return {error:{message:"401"}};for(const r of rows)db.set(r.user_id+"|"+r.key,r.value);return {error:null};},
  delete:()=>({eq:(c,uid)=>({in:async(c2,keys)=>{calls.push(["delete",keys.length]);if(mode.fail)return {error:{message:"401"}};for(const k of keys)db.delete(uid+"|"+k);return {error:null};}})}),
  select:()=>({eq:(c,uid)=>({limit:async()=>({data:[...db].filter(([k])=>k.startsWith(uid+"|")).map(([k,v])=>({key:k.split("|")[1],value:v}))})})})
 })};
 core=createAccountState({client:()=>client,store,delay:1,now:()=>"t"});
 return {ls,db,calls,mode,core,store};
}
const wait=()=>new Promise(r=>setTimeout(r,15));
test("1 · resend: a failed upload is kept and a double resend stores the answer once",async()=>{
 const w=world();await w.core.start("A");
 w.mode.fail=true;w.store.set("lexorune:progress:island.greet","3");await wait();
 assert.equal(w.core.pending(),1,"failed send must stay queued");assert.equal(w.db.size,0);
 w.mode.fail=false;await w.core.flush();await w.core.flush();await w.core.flush();
 assert.equal(w.db.size,1);assert.equal(w.db.get("A|lexorune:progress:island.greet"),"3");assert.equal(w.core.pending(),0);
 assert.equal(w.calls.filter(c=>c[0]==="upsert"&&c[1]>0).length,2,"only the failed attempt and one success; later flushes send nothing");
});
test("2 · account switch in the same page never leaks progress, nor deletes the new account's data",async()=>{
 const w=world();await w.core.start("A");w.store.set("lexorune:progress:a","A-secret");await w.core.flush();
 w.store.set("lexorune:progress:pending","A-late"); // ainda na fila quando A sai
 w.core.stop();
 w.db.set("B|lexorune:progress:b","B-data");
 await w.core.start("B");await w.core.flush();await wait();
 assert.equal(w.store.get("lexorune:progress:a"),null,"A's local progress removed on switch");
 assert.equal(w.store.get("lexorune:progress:b"),"B-data");
 assert.equal([...w.db.keys()].some(k=>k.startsWith("B|")&&/a$|pending$/.test(k)),false,"A's writes never land in B");
 assert.equal(w.db.get("B|lexorune:progress:b"),"B-data","B's remote data intact");
 assert.equal(w.db.get("A|lexorune:progress:a"),"A-secret");
 // volta à conta anterior: encontra tudo como estava
 w.core.stop();await w.core.start("A");assert.equal(w.store.get("lexorune:progress:a"),"A-secret");assert.equal(w.store.get("lexorune:progress:b"),null);
});
test("2b · switching without an explicit stop (same page) still clears the queue before the new account is active",async()=>{
 const w=world();await w.core.start("A");w.store.set("lexorune:progress:x","A-x");
 await w.core.start("B");await w.core.flush();await wait();
 assert.equal([...w.db.keys()].filter(k=>k.startsWith("B|")).length,0,"nothing from A under B");
});
test("3 · expired session: local progress, answer and settings survive; sync resumes after login",async()=>{
 const w=world();await w.core.start("A");w.store.set("lexorune:progress:p","5");w.store.set("lexorune:effects","off");await w.core.flush();
 w.mode.fail=true;w.store.set("lexorune:progress:p","6");await wait();
 assert.equal(w.store.get("lexorune:progress:p"),"6");assert.equal(w.store.get("lexorune:effects"),"off");assert.equal(w.core.pending(),1);
 w.core.stop(); // tela de login
 assert.equal(w.store.get("lexorune:progress:p"),"6","cache stays for the same account");
 w.mode.fail=false;await w.core.start("A");await w.core.flush();
 assert.equal(w.db.get("A|lexorune:progress:p"),"6","newer local value is re-sent after login, not overwritten by the stale remote one");
 assert.equal(w.store.get("lexorune:progress:p"),"6");
});
test("device-only keys, including funnel and demo, are never mirrored into the account",()=>{
 for(const k of ["lexorune.funnel.visitor.v1","lexorune.funnel.sent.v1","lexorune.demo.v1.en-GB","lexorune:ui-locale"])assert.equal(mirrored(k),false,k);
 assert.equal(mirrored("lexorune:progress:x"),true);
});
test("server receipts and evidence rows are idempotent by unique request or key (static)",()=>{
 const dir=new URL("../supabase/migrations/",import.meta.url),sql=readdirSync(dir).map(f=>readFileSync(new URL(f,dir),"utf8")).join("\n");
 assert.match(sql,/primary key\s*\(?\s*user_id\s*,\s*key/i);
 assert.match(sql,/on conflict[^;]*do nothing/i);
 assert.match(sql,/unique[^;]*(request|id)/i);
});
