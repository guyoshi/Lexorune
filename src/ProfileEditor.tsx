import {useState} from "react";
import type {Profile} from "./lib/onboarding";
import {validProfile,suggestNativeLanguage} from "./lib/onboarding";
import {countryCode} from "./lib/countries";
import {useUi} from "./lib/i18n";
import {CountrySelect} from "./CountrySelect";
import {KnownLanguages,NativeAsk} from "./KnownLanguages";
// Edição do perfil em uma única tela; sem repassar pelo cadastro inteiro. A língua nativa vem do país de origem.
export function ProfileEditor({initial,onSave}:{initial:Profile;onSave:(p:Profile)=>Promise<void>}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [p,setP]=useState(initial),[busy,setBusy]=useState(false),[notice,setNotice]=useState("");
 const set=(c:Partial<Profile>)=>{setP({...p,...c});setNotice("");};
 const multi=["CA","CH","BE","LU"].includes(countryCode(p.origin_country));
 const ok=validProfile(p)&&!(multi&&p.native_language==="other");
 async function save(){if(!ok||busy)return;setBusy(true);setNotice("");try{await onSave({...p,display_name:p.display_name.trim()});setNotice(l("Perfil salvo.","Profile saved."));}catch{setNotice(l("Não conseguimos salvar. Tente novamente.","We could not save. Try again."));}finally{setBusy(false);}}
 return <section className="profile-editor"><h2 id="heading">{l("Perfil","Profile")}</h2>
 <label htmlFor="pe-name">{l("Nome","Name")}</label><input id="pe-name" maxLength={80} autoComplete="nickname" value={p.display_name} onChange={e=>set({display_name:e.target.value})}/>
 <label htmlFor="pe-origin">{l("País de origem","Country of origin")}</label><CountrySelect id="pe-origin" value={p.origin_country} onChange={v=>set({origin_country:v,native_language:suggestNativeLanguage(countryCode(v))})}/>
 <NativeAsk origin={p.origin_country} native={p.native_language} onChange={v=>set({native_language:v})}/>
 <label htmlFor="pe-residence">{l("Onde você mora","Where you live")}</label><CountrySelect id="pe-residence" value={p.residence_country} onChange={v=>set({residence_country:v})}/>
 <h3>{l("Outros idiomas","Other languages")}</h3><KnownLanguages value={p.known_languages} native={p.native_language} onChange={v=>set({known_languages:v})}/>
 <h3>{l("IA preferida","Preferred AI")}</h3><div className="choices" role="group">{([["chatgpt","ChatGPT"],["claude","Claude"],["other",l("Outra","Other")]] as const).map(([v,label])=><button type="button" key={v} className={"choice "+(p.preferred_ai===v?"selected":"")} aria-pressed={p.preferred_ai===v} onClick={()=>set({preferred_ai:v})}>{label}</button>)}</div>
 {!(p.origin_country.trim()||p.residence_country.trim())&&<p className="hint" role="status">{l("Informe pelo menos um país.","Enter at least one country.")}</p>}
 {notice&&<p role="status">{notice}</p>}<button disabled={!ok||busy} onClick={save}>{busy?l("Salvando…","Saving…"):l("Salvar","Save")}</button></section>;
}
