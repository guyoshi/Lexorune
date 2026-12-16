// Kit de criação de mundo: lê o checklist vivo, verifica o que já existe e gera o esqueleto do que falta.
// Uso: node scripts/world-kit.mjs <id> [--folder 04-city] [--run] [--scaffold]
import {readFileSync,existsSync,writeFileSync,mkdirSync,readdirSync,statSync} from "node:fs";
import {dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync} from "node:child_process";
const root=fileURLToPath(new URL("..",import.meta.url));
export const parseChecklist=text=>[...text.matchAll(/^- \[( |x)\] \*\*(WQC-\d+[a-z]?) — ([^*]+?)\.?\*\*(.*)$/gm)].map(m=>({id:m[2],done:m[1]==="x",title:m[3].trim(),text:m[4].trim()}));
export const fill=(s,w)=>s.replaceAll("{id}",w.id).replaceAll("{ID}",w.id.toUpperCase()).replaceAll("{NN}",w.folder.split("-")[0]).replaceAll("{folder}",w.folder);
export function folderFor(id){const dir=join(root,"curriculum/worlds");return readdirSync(dir).find(f=>f.replace(/^\d+-/,"")===id&&statSync(join(dir,f)).isDirectory())??null;}
export function evaluate(world,kit,items,{run=false}={}){
 return items.map(it=>{
  const checks=kit.checks[it.id]??[];
  const results=checks.map(c=>{
   if(c.dir){const re=new RegExp(fill(c.match,world)),hit=existsSync(join(root,c.dir))&&readdirSync(join(root,c.dir)).find(f=>re.test(f));return {kind:"dir",target:c.dir+"/"+(hit??fill(c.match,world)),ok:!!hit};}
   if(c.file){const p=fill(c.file,world);return {kind:"file",target:p,ok:existsSync(join(root,p))};}
   const cmd=fill(c.command,world);
   if(!run)return {kind:"command",target:cmd,ok:null};
   const r=spawnSync(cmd,{shell:true,cwd:root,encoding:"utf8"});return {kind:"command",target:cmd,ok:r.status===0};
  });
  const status=!checks.length?"manual":results.some(r=>r.ok===false)?"faltando":results.every(r=>r.ok===true)?"ok":"não executado";
  return {...it,status,results};
 });
}
export function dossier(world,items){
 return "# Dossiê — mundo "+world.id+"\n\n> Gerado por `scripts/world-kit.mjs` a partir de `docs/standards/WORLD_CREATION_CHECKLIST.md`. Preencher cada seção antes de autorar (WQC-01..08). Gui aprova os itens nomeados.\n\n"+
  items.filter(i=>/^WQC-0[1-8]$/.test(i.id)).map(i=>"## "+i.id+" — "+i.title+"\n\n"+i.text+"\n\n_Rascunho:_ (pendente)\n").join("\n");
}
export function expressionSkeleton(world){
 const locales=Object.fromEntries(["en-GB","en-US","es-ES"].map(l=>[l,{phaseReviews:[],candidates:[]}]));
 return JSON.stringify({schema:"lexorune.expression-research.v1",worldId:world.id,locales},null,2)+"\n";
}
export function brief(world,rows){
 const out=["# Estado do mundo "+world.id+" ("+world.folder+")",""];
 for(const r of rows){
  out.push("- "+r.id+" "+r.title+": **"+r.status+"**"+(r.done?" (marcado no checklist)":""));
  for(const c of r.results)out.push("    - "+(c.ok===true?"ok":c.ok===false?"FALTA":"?")+" "+c.target);
 }
 const todo=rows.filter(r=>r.status==="faltando").map(r=>r.id);
 out.push("","Faltando: "+(todo.join(", ")||"nada automático")+". Itens manuais exigem decisão do Gui.");
 return out.join("\n");
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const a=process.argv.slice(2),id=a[0];
 if(!id||!/^[a-z][a-z0-9-]*$/.test(id)){console.error("Uso: node scripts/world-kit.mjs <id> [--folder NN-id] [--run] [--scaffold]");process.exit(1);}
 const fi=a.indexOf("--folder"),folder=fi>=0?a[fi+1]:folderFor(id);
 if(!folder){console.error("Pasta em curriculum/worlds não encontrada; use --folder.");process.exit(1);}
 const world={id,folder},kit=JSON.parse(readFileSync(join(root,"curriculum/world-kit.json"),"utf8"));
 const items=parseChecklist(readFileSync(join(root,"docs/standards/WORLD_CREATION_CHECKLIST.md"),"utf8"));
 if(a.includes("--scaffold"))for(const [path,tpl] of Object.entries(kit.scaffold)){
  const p=join(root,fill(path,world));
  if(existsSync(p)){console.log("já existe: "+fill(path,world));continue;}
  mkdirSync(dirname(p),{recursive:true});writeFileSync(p,tpl==="dossier"?dossier(world,items):expressionSkeleton(world));console.log("criado: "+fill(path,world));
 }
 console.log(brief(world,evaluate(world,kit,items,{run:a.includes("--run")})));
}
