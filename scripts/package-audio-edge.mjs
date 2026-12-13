// Reproducible, secret-free package for deployment through the management API.
import {build} from "esbuild";
import {createHash} from "node:crypto";
import {writeFileSync,mkdirSync} from "node:fs";
import {execFileSync} from "node:child_process";
mkdirSync("audio-edge-package",{recursive:true});
for(const name of ["course-audio","lexo-fixed-audio"]){
 const result=await build({entryPoints:["supabase/functions/"+name+"/index.ts"],bundle:true,format:"esm",platform:"neutral",target:"es2022",minify:true,write:false,external:["npm:*","jsr:*"],legalComments:"inline"});
 const bytes=Buffer.from(result.outputFiles[0].contents),path="audio-edge-package/"+name+".mjs";
 writeFileSync(path,bytes);execFileSync(process.execPath,["--check",path]);
 const encoded=bytes.toString("base64"),hash=createHash("sha256").update(bytes).digest("hex");
 console.log("AUDIO_EDGE_BEGIN "+name+" "+hash+" "+bytes.length);
 for(let i=0;i<encoded.length;i+=4096)console.log("AUDIO_EDGE_PART "+name+" "+encoded.slice(i,i+4096));
 console.log("AUDIO_EDGE_END "+name);
}
