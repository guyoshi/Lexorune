import {useState} from "react";
import type {ReactNode} from "react";
import type {Profile} from "./lib/onboarding";
import {uiFlag} from "./lib/onboarding";
import {useUi} from "./lib/i18n";
import {RuneIcon} from "./RuneIcon";
import {Tip} from "./Tip";
import {AudioAdminEntry} from "./AudioAdmin";
type Go="profile"|"edit"|"integration"|"memory"|"worldpack"|"audioadmin"|"intro";
function Item({icon,label,onClick}:{icon:string;label:string;onClick:()=>void}){return <button type="button" className="secondary settings-item" onClick={onClick}><RuneIcon name={icon}/><span>{label}</span></button>;}
function Row({icon,label,children}:{icon:string;label:string;children:ReactNode}){return <div className="settings-row"><span className="settings-label"><RuneIcon name={icon}/>{label}</span><div className="settings-controls">{children}</div></div>;}
export function SettingsView({profile,hasAdventure,saving,notice,go,onPreference,onPassword}:{profile:Profile;hasAdventure:boolean;saving:boolean;notice:string;go:(v:Go)=>void;onPreference:(c:Partial<Profile>)=>void;onPassword:(pw:string)=>Promise<boolean>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [pwOpen,setPwOpen]=useState(false),[pw,setPw]=useState("");
 const themes=[["auto","auto",l("Automático","Automatic")],["light","sun",l("Claro","Light")],["dark","moon",l("Escuro","Dark")]] as const;
 return <section className="settings"><h2 id="heading">{l("Configurações","Settings")}</h2>
 <div className="settings-grid"><Item icon="user" label={l("Perfil","Profile")} onClick={()=>go("profile")}/>{hasAdventure&&<><Item icon="map" label={l("Aventura","Adventure")} onClick={()=>go("edit")}/><Item icon="plug" label={l("IA","AI")} onClick={()=>go("integration")}/><Item icon="brain" label={l("Memória","Memory")} onClick={()=>go("memory")}/><Item icon="book" label={l("Personalização","Personalisation")} onClick={()=>go("worldpack")}/></>}</div>
 <Row icon="globe" label={l("Interface","Interface")}>{(["pt-BR","en-GB"] as const).map(v=><button key={v} type="button" className={"icon-choice "+(profile.interface_locale===v?"selected":"")} aria-pressed={profile.interface_locale===v} disabled={saving} aria-label={v==="en-GB"?"English":"Português"} title={v==="en-GB"?"English":"Português"} onClick={()=>onPreference({interface_locale:v})}><span aria-hidden="true">{uiFlag(v)}</span></button>)}<Tip>{l("Idioma dos menus e das explicações. Não é o idioma que você aprende.","Language of menus and explanations. It is not the language you are learning.")}</Tip></Row>
 <Row icon="sun" label={l("Tema","Theme")}>{themes.map(([v,icon,label])=><button key={v} type="button" className={"icon-choice "+(profile.theme===v?"selected":"")} aria-pressed={profile.theme===v} disabled={saving} aria-label={label} title={label} onClick={()=>onPreference({theme:v})}><RuneIcon name={icon}/></button>)}</Row>
 <Row icon="sound" label={l("Sons e efeitos","Sounds and effects")}><button type="button" className={"icon-choice "+(profile.sound_enabled?"selected":"")} aria-pressed={profile.sound_enabled} disabled={saving} aria-label={l("Sons e efeitos","Sounds and effects")} onClick={()=>onPreference({sound_enabled:!profile.sound_enabled})}><RuneIcon name="sound"/></button></Row>
 {pwOpen?<div className="settings-password"><input type="password" value={pw} autoComplete="new-password" minLength={12} aria-label={l("Nova senha","New password")} placeholder={l("Pelo menos 12 caracteres","At least 12 characters")} onChange={e=>setPw(e.target.value)}/><div className="optional-pair"><button type="button" className="secondary" onClick={()=>{setPw("");setPwOpen(false);}}>{l("Cancelar","Cancel")}</button><button type="button" disabled={saving||pw.length<12} onClick={async()=>{if(await onPassword(pw)){setPw("");setPwOpen(false);}}}>{l("Salvar","Save")}</button></div></div>:<Item icon="key" label={l("Alterar senha","Change password")} onClick={()=>setPwOpen(true)}/>}
 {notice&&<p role="status" className="hint">{notice}</p>}
 <Item icon="play" label={l("Rever abertura (teste)","Replay opening (test)")} onClick={()=>go("intro")}/>
 <AudioAdminEntry onOpen={()=>go("audioadmin")}/></section>;
}
