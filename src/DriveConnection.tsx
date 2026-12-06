import {useEffect,useRef,useState} from "react";
import {useUi} from "./lib/i18n";
import {driveCall,safeGoogleUrl} from "./lib/drive-exchange";
import type {DriveStatus} from "./lib/drive-exchange";
export function DriveConnection({beforeConnect}:{beforeConnect:()=>Promise<void>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [status,setStatus]=useState<DriveStatus|null>(null),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),lock=useRef(false);
 async function refresh(){try{setStatus(await driveCall<DriveStatus>({action:"status"}));}catch{setStatus(null);setNotice(l("Não foi possível verificar o Drive.","Could not check Drive."));}}
 useEffect(()=>{void refresh();},[]);
 async function act(action:"begin"|"test"|"disconnect"){if(lock.current)return;lock.current=true;setBusy(true);setNotice("");try{
 if(action==="begin"){await beforeConnect();const r=await driveCall<{url:string}>({action});if(!safeGoogleUrl(r.url,"auth"))throw Error();location.assign(r.url);return;}
 if(action==="test"){const r=await driveCall<{verified:boolean}>({action});if(!r.verified)throw Error();setNotice(l("Leitura e escrita do arquivo de teste confirmadas.","Test document read and write confirmed."));}
 else{const r=await driveCall<{disconnected:boolean;revoked:boolean}>({action});if(!r.disconnected)throw Error();setNotice(r.revoked?l("Conexão removida. Os arquivos continuam no seu Drive.","Disconnected. Your files remain in Drive."):l("Conexão removida localmente. Revogue também o acesso na conta Google.","Disconnected locally. Also revoke access in your Google account."));}
 await refresh();
 }catch{setNotice(l("Não foi possível concluir. Confira as permissões e tente novamente.","Could not complete the action. Check permissions and retry."));}finally{lock.current=false;setBusy(false);}}
 return <div className="notice"><h3>Google Drive</h3><p>{l("O Lexorune cria documentos privados exclusivos para suas missões. Não precisa acessar todo o seu Drive.","Lexorune creates dedicated private mission documents. It does not need access to your entire Drive.")}</p>
 <p role="status">{!status?l("Verificando disponibilidade…","Checking availability…"):!status.configured?l("A configuração OAuth do Lexorune ainda não foi ativada.","Lexorune OAuth configuration has not been enabled yet."):status.verified?l("Conexão verificada pelo Lexorune.","Connection verified by Lexorune."):status.authorised?l("Autorizado. Falta testar leitura e escrita.","Authorised. Read/write test required."):l("Não conectado.","Not connected.")}</p>
 {status?.configured&&!status.authorised&&<button disabled={busy} onClick={()=>void act("begin")}>{l("Conectar Google Drive","Connect Google Drive")}</button>}
 {status?.configured&&status.authorised&&<button disabled={busy} onClick={()=>void act("test")}>{status.verified?l("Verificar conexão novamente","Check connection again"):l("Testar conexão","Test connection")}</button>}
 {status?.authorised&&<button className="secondary" disabled={busy} onClick={()=>void act("disconnect")}>{l("Desconectar","Disconnect")}</button>}
 <button className="text-button" disabled={busy} onClick={()=>void refresh()}>{l("Atualizar status","Refresh status")}</button>{notice&&<p role="status">{notice}</p>}<a className="text-button" href="https://myaccount.google.com/connections" target="_blank" rel="noopener noreferrer">{l("Gerenciar acessos na conta Google","Manage Google account access")}</a></div>;
}
