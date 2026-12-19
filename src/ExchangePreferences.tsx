import {PageHeader} from "./PageHeader";
import {readAccountMemory,mergeAccountMemory} from "./lib/account-memory";
import {GithubConnection} from "./GithubConnection";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {useEffect,useState} from "react";
import type {Adventure} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {supabase} from "./lib/supabase";
import {DriveConnection} from "./DriveConnection";
import {defaultPreferences,transports,normaliseGithubRepository} from "./lib/ai-exchange";
import type {Preferences,Transport} from "./lib/ai-exchange";
const fields="transport,github_repository";
export const transportNames={manual:"Manual / JSON",mcp:"MCP",drive:"Google Drive",github:"GitHub"};
export const transportIcons={manual:"clipboard",mcp:"plug",drive:"cloud",github:"code"};
export function transportReason(t:Transport,en:boolean){return t==="manual"?(en?"Copy/paste or JSON file.":"Copiar/colar ou arquivo JSON."):t==="mcp"?(en?"Not connected: server OAuth and client write access required.":"Não conectado: falta OAuth do servidor e acesso de escrita no cliente."):t==="drive"?(en?"Private document exchange; check connection status.":"Intercâmbio por documentos privados; verifique a conexão."):(en?"Private repository exchange; check connection status.":"Intercâmbio por repositório privado; verifique a conexão.");}
export function useExchangePreferences(adventure:Adventure){
 const [prefs,setPrefs]=useState<Preferences>(defaultPreferences),[ready,setReady]=useState(false),[error,setError]=useState(false),[memoryError,setMemoryError]=useState(false),[revision,setRevision]=useState<number|null>(null);
 useEffect(()=>{let alive=true;setReady(false);setError(false);setMemoryError(false);setRevision(null);setPrefs(defaultPreferences);const client=supabase;if(!client){setError(true);return;}
 const timer=setTimeout(()=>{if(alive){alive=false;setError(true);}},8000);
 void(async()=>{try{const [r,m]=await Promise.all([client.from("ai_exchange_preferences").select(fields).eq("adventure_id",adventure.id).maybeSingle(),readAccountMemory(adventure.user_id).then(data=>({data,failed:false}),()=>({data:null,failed:true}))]);if(!alive)return;if(r.error){setError(true);return;}setPrefs(mergeAccountMemory((r.data as Pick<Preferences,"transport"|"github_repository">|null)??defaultPreferences,m.data));setRevision(m.data?.revision??null);setMemoryError(m.failed);setReady(true);}catch{if(alive)setError(true);}finally{clearTimeout(timer);}})();
 return()=>{alive=false;clearTimeout(timer);};},[adventure.id,adventure.user_id]);
 return {prefs,setPrefs,ready,error,memoryError,revision,setRevision};
}
export function ExchangePreferences({adventure,onExit}:{adventure:Adventure;onExit:()=>void}){
 const {locale}=useUi(),en=locale==="en-GB",l=(pt:string,enText:string)=>en?enText:pt;
 const {prefs,setPrefs,ready,error}=useExchangePreferences(adventure),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[repository,setRepository]=useState<string|null>(null);
 const input=repository??prefs.github_repository??"";
 async function save(){if(!supabase||busy||!ready)return;setBusy(true);setNotice("");try{
 let repo=prefs.github_repository;
 if(prefs.transport==="github")repo=normaliseGithubRepository(input);
 const r=await supabase.from("ai_exchange_preferences").upsert({adventure_id:adventure.id,transport:prefs.transport,github_repository:repo},{onConflict:"adventure_id"});if(r.error)throw r.error;
 setPrefs(p=>({...p,github_repository:repo}));setRepository(null);setNotice(prefs.transport==="github"?l("Endereço salvo. Conecte abaixo.","Address saved. Connect below."):l("Preferências salvas.","Preferences saved."));
 }catch{setNotice(l("Não foi possível salvar. Confira o endereço do repositório dedicado.","Could not save. Check the dedicated repository address."));}finally{setBusy(false);}}
 return <section><PageHeader title={l("Integração com IA","AI integration")} onBack={onExit} disabled={busy} actions={<Tip>{l("Manual funciona sempre. Drive e GitHub precisam estar conectados e testados.","Manual always works. Drive and GitHub must be connected and tested.")}</Tip>}/><div className="choices">{transports.map(k=><button key={k} className={"choice "+(prefs.transport===k?"selected":"")} aria-pressed={prefs.transport===k} disabled={!ready||busy||(k==="mcp"&&prefs.transport!==k)} onClick={()=>{setPrefs({...prefs,transport:k});setNotice("");}}><RuneIcon name={transportIcons[k]}/>{transportNames[k]}{k==="mcp"&&<small> · {l("em breve","soon")}</small>}</button>)}</div>
 {prefs.transport==="github"?<div className="notice github-setup"><div className="integration-heading"><h3><RuneIcon name="lock"/> {l("Repositório privado","Private repository")}</h3><Tip kind="note">{l("Use somente um repositório privado pessoal, exclusivo para o Lexorune. Não coloque senhas, tokens, dados pessoais ou código de outros projetos. O Git guarda versões anteriores.","Use only a dedicated private personal repository for Lexorune. Never add passwords, tokens, personal data or other project code. Git keeps previous versions.")}</Tip></div>
 <details className="integration-guide"><summary><RuneIcon name="help"/> {l("Como conectar?","How to connect?")}</summary><ol><li>{l("Abra Criar repositório. Entre no GitHub ou crie uma conta gratuita.","Open Create repository. Sign in to GitHub or create a free account.")}</li><li>{l("Escolha um nome, por exemplo lexorune-missoes. Marque Private e Add README. Clique em Create repository.","Choose a name, for example lexorune-missions. Select Private and Add README. Click Create repository.")}</li><li>{l("Copie o endereço do novo repositório, cole abaixo e salve.","Copy the new repository address, paste it below and save.")}</li><li>{l("Instale o aplicativo Lexorune escolhendo Only select repositories e apenas esse repositório.","Install the Lexorune app using Only select repositories and select only this repository.")}</li><li>{l("Autorize no GitHub com o código temporário, volte e confirme. Teste a conexão.","Authorise on GitHub with the temporary code, return and confirm. Test the connection.")}</li><li>{l("Para enviar resultados, a IA também precisa de acesso próprio de escrita a esse repositório. Se não estiver disponível, use Manual / JSON.","To send results, your AI also needs its own write access to this repository. If unavailable, use Manual / JSON.")}</li></ol></details>
 <a className="mission-link integration-create" href="https://github.com/new" target="_blank" rel="noopener noreferrer"><RuneIcon name="plus"/> {l("Criar repositório","Create repository")}</a>
 <label htmlFor="github-repository">{l("Endereço","Repository address")}</label><div className="integration-input"><input id="github-repository" type="text" autoComplete="off" spellCheck={false} placeholder="https://github.com/usuario/lexorune-missoes" value={input} disabled={!ready||busy} onChange={e=>{setRepository(e.target.value);setNotice("");}}/>{(input||prefs.github_repository)&&<button type="button" className="secondary integration-icon" title={l("Remover endereço","Remove address")} aria-label={l("Remover endereço","Remove address")} disabled={!ready||busy} onClick={()=>{setRepository("");setNotice(l("Salve para remover o endereço.","Save to remove the address."));}}><RuneIcon name="trash"/></button>}</div>
 {prefs.github_repository&&repository===null?<GithubConnection adventureId={adventure.id} repository={prefs.github_repository}/>:<p className="hint">{l("Salve o endereço para conectar.","Save the address to connect.")}</p>}</div>:prefs.transport==="drive"?<DriveConnection beforeConnect={async()=>{if(!supabase||!ready||busy)throw Error();const r=await supabase.from("ai_exchange_preferences").upsert({adventure_id:adventure.id,transport:"drive"},{onConflict:"adventure_id"});if(r.error)throw r.error;}}/>:<p role="status">{transportReason(prefs.transport,en)}</p>}
 <button disabled={busy||!ready} onClick={save}>{l("Salvar","Save")}</button>{error&&<p role="alert">{l("Preferências indisponíveis.","Preferences unavailable.")}</p>}{notice&&<p role="status">{notice}</p>}</section>;
}
