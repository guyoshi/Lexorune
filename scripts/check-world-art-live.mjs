import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
const origin="https://lexorune.pages.dev";
const rules=readFileSync(new URL("../public/_redirects",import.meta.url),"utf8").split(/\r?\n/).filter(l=>l.trim()&&!l.startsWith("#")).map(l=>l.trim().split(/\s+/));
const sha=bytes=>createHash("sha256").update(bytes).digest("hex");
const canonical=new Map();let failures=0;
for(const [oldPath,newPath,status] of rules){
 try{
  if(status!=="302"||!oldPath.startsWith("/worlds/")||!newPath.startsWith("/worlds/"))throw Error("unexpected redirect rule");
  const legacy=await fetch(origin+oldPath,{redirect:"manual",signal:AbortSignal.timeout(15000)});
  await legacy.body?.cancel();
  if(legacy.status!==302||new URL(legacy.headers.get("location")??"/",origin).href!==origin+newPath)throw Error("legacy status/location "+legacy.status+" "+legacy.headers.get("location"));
  if(!canonical.has(newPath)){
   const res=await fetch(origin+newPath,{redirect:"manual",signal:AbortSignal.timeout(15000)});
   const mime=newPath.endsWith(".svg")?"image/svg+xml":"image/webp";
   if(res.status!==200||!res.headers.get("content-type")?.startsWith(mime)){await res.body?.cancel();throw Error("canonical status/MIME "+res.status+" "+res.headers.get("content-type"));}
   const actual=sha(Buffer.from(await res.arrayBuffer())),expected=sha(readFileSync(new URL("../public"+newPath,import.meta.url)));
   if(actual!==expected)throw Error("published bytes differ from checkout");
   canonical.set(newPath,true);
  }
  console.log("OK",oldPath,newPath);
 }catch(e){failures++;console.error("FAIL",oldPath,e.message);}
}
console.log(JSON.stringify({aliases:rules.length,canonicalVerified:canonical.size,failures}));
if(failures||rules.length!==30||canonical.size!==29)process.exitCode=1;
