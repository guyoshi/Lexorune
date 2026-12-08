// Optional build-only dependencies live in a private venv, not the web application.
import {spawnSync} from "node:child_process";
import {existsSync,rmSync} from "node:fs";
import {resolve} from "node:path";
const required=process.argv.includes("--required"),smoke=process.argv.includes("--smoke");
if(!required&&!process.env.CF_PAGES)process.exit(0);
const venv=resolve("node_modules/.cache/lexorune-pronunciada/venv"),python=resolve(venv,"bin/python");
function run(command,args){const r=spawnSync(command,args,{stdio:"inherit",timeout:360000});if(r.status!==0)throw Error(command+" failed: "+(r.error?.message??r.status));}
try{
 if(!existsSync(python))run("python3",["-m","venv",venv]);
 run(python,["-m","pip","install","--disable-pip-version-check","pronunciada==1.3.0"]);
 run(python,["scripts/prepare-pronunciada.py",...(smoke?["--smoke"]:[])]);
}catch(e){
 rmSync("dist/pronunciada/v1",{recursive:true,force:true});
 console.error("Optional pronunciation package unavailable; core app remains usable:",String(e));
 if(required)process.exitCode=1;
}
