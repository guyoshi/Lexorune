import {useState} from "react";
import type {Profile} from "./lib/onboarding";
import {validProfile,suggestNativeLanguage} from "./lib/onboarding";
import {countryCode} from "./lib/countries";
import {useUi} from "./lib/i18n";
import {CountrySelect} from "./CountrySelect";
import {KnownLanguages,NativeAsk} from "./KnownLanguages";
// Edição do perfil em uma única tela; sem repassar pelo cadastro inteiro. A língua nativa vem do país de origem.
export function ProfileEditor({initial,onSave,onBack}:{initial:Profile;onSave:(p:Profile)=>Promise<void>;onBack:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const [p,setP]=useState(initial),[saved,setSaved]=useState(initial),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[asking,setAsking]=useState(false);
 const dirty=JSON.stringify(p)!==JSON.stringify(saved);
 const set=(c:Partial<Profile>)=>{setP({...p,...c});setNotice("");};
 const multi=["CA","CH","BE","LU"].includes(countryCode(p.origin_country));
 const ok=validProfile(p)&&!(multi&&p.native_language==="other");
 async function save(thenBack=false){if(!ok||busy)return;setBusy(true);setNotice("");try{await onSave({...p,display_name:p.display_name.trim()});setSaved(p);setAsking(false);if(thenBack){onBack();return;}setNotice(l("Perfil salvo.","Profile saved."));}catch{setNotice(l("Não conseguimos salvar. Tente novamente.","We could not save. Try again."));}finally{setBusy(false);}}
 return <section className="profile-editor"><h2 id="heading">{l("Perfil","Profile")}</h2>
 <label htmlFor="pe-name">{l("Nome","Name")}</label><input id="pe-name" maxLength={80} autoComplete="nickname" value={p.display_name} onChange={e=>set({display_name:e.target.value})}/>
 <label htmlFor="pe-birth">{l("Data de nascimento (opcional)","Date of birth (optional)")}</label><input id="pe-birth" type="date" min="1900-01-01" autoComplete="bday" value={p.birth_date??""} onChange={e=>set({birth_date:e.target.value||null})}/><small className="hint">{l("Para os parabéns do Lexo. Não é enviada à IA externa.","For Lexo’s birthday wishes. Not shared with external AI.")}</small>
 <label htmlFor="pe-origin">{l("País de origem","Country of origin")}</label><CountrySelect id="pe-origin" value={p.origin_country} onChange={v=>set({origin_country:v,native_language:suggestNativeLanguage(countryCode(v))})}/>
 <NativeAsk origin={p.origin_country} native={p.native_language} onChange={v=>set({native_language:v})}/>
 <label htmlFor="pe-residence">{l("Onde você mora","Where you live")}</label><CountrySelect id="pe-residence" value={p.residence_country} onChange={v=>set({residence_country:v})}/>
 <h3>{l("Outros idiomas","Other languages")}</h3><KnownLanguages value={p.known_languages} native={p.native_language} onChange={v=>set({known_languages:v})}/>
 <h3>{l("IA preferida","Preferred AI")}</h3><div className="choices" role="group">{([["chatgpt","ChatGPT"],["claude","Claude"],["gemini","Gemini"],["other",l("Outra","Other")]] as const).map(([v,label])=><button type="button" key={v} className={"choice "+(p.preferred_ai===v?"selected":"")} aria-pressed={p.preferred_ai===v} onClick={()=>set({preferred_ai:v})}>{label}</button>)}</div>
 {!(p.origin_country.trim()||p.residence_country.trim())&&<p className="hint" role="status">{l("Informe pelo menos um país.","Enter at least one country.")}</p>}
 {notice&&<p role="status">{notice}</p>}<button disabled={!ok||busy} onClick={()=>void save()}>{busy?l("Salvando…","Saving…"):l("Salvar","Save")}</button><button type="button" className="secondary" disabled={busy} onClick={()=>dirty?setAsking(true):onBack()}>{l("Voltar","Back")}</button>
 {asking&&<div className="confirm-backdrop" onClick={()=>setAsking(false)}><div className="confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="pe-confirm" onClick={e=>e.stopPropagation()}><h3 id="pe-confirm">{l("Gravar as alterações?","Save your changes?")}</h3><button type="button" disabled={!ok||busy} onClick={()=>void save(true)}>{l("Salvar e voltar","Save and go back")}</button><button type="button" className="secondary" disabled={busy} onClick={onBack}>{l("Descartar","Discard")}</button><button type="button" className="text-button" onClick={()=>setAsking(false)}>{l("Continuar editando","Keep editing")}</button></div></div>}</section>;
}
