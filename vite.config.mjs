import {defineConfig} from "vite";
import {execFileSync} from "node:child_process";
let build=process.env.CF_PAGES_COMMIT_SHA||process.env.GITHUB_SHA;
if(!build)try{build=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();}catch{}
// Stable vendor chunks keep third-party code cached across content-only deploys (lessons, world data, translations).
const vendorChunks={"vendor-react":/(?:^|[\\/])node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,"vendor-supabase":/(?:^|[\\/])node_modules[\\/]@supabase[\\/]/,"vendor-fsrs":/(?:^|[\\/])node_modules[\\/]ts-fsrs[\\/]/};
export default defineConfig({
 define:{"import.meta.env.VITE_BUILD_ID":JSON.stringify(/^[a-f0-9]{7,64}$/i.test(build||"")?build:"dev")},
 build:{rollupOptions:{output:{manualChunks(id){
  const normal=id.replace(/\\/g,"/");
  for(const [name,pattern] of Object.entries(vendorChunks))if(pattern.test(normal))return name;
 }}}}
});
