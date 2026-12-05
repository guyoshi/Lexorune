import {useEffect,useState} from "react";
import type {ReactNode} from "react";
import {supabase} from "./lib/supabase";
import {languages,supportedInstruction,goals,levels,targets,defaultProfile,defaultAdventure,langLabel,targetLabel,chooseTarget,validAdventure,validProfile,readDraft,saveDraft,clearDraft} from "./lib/onboarding";
import type {Profile,Adventure,AdventureInput} from "./lib/onboarding";
type Pair=readonly [string,string];
function Choices({items,value,onChange}:{items:readonly Pair[];value:string;onChange:(value:string)=>void}){
 return <div className="choices" role="group">{items.map(([v,label])=><button type="button" className={'choice '+(v===value?'selected':'')} aria-pressed={v===value} key={v} onClick={()=>onChange(v)}>{label}</button>)}</div>;
}
function Wizard({step,total,title,children,canNext,busy,lastLabel,onNext,onBack,notice}:{step:number;total:number;title:string;children:ReactNode;canNext:boolean;busy:boolean;lastLabel:string;onNext:()=>void;onBack:()=>void;notice:string}){
 return <div className="wizard"><div className="progress-label"><span>Passo {step+1} de {total}</span><progress max={total} value={step+1}/></div><h2 id="heading">{title}</h2><div className="step-body">{children}</div>{notice&&<p role="alert" className="notice">{notice}</p>}<button disabled={!canNext||busy} onClick={onNext}>{busy?'Salvando…':step===total-1?lastLabel:'Continuar'}</button>{step>0&&<button className="secondary" disabled={busy} onClick={onBack}>Voltar</button>}</div>;
}
function ProfileWizard({initial,onSave,onCancel}:{initial:Profile;onSave:(p:Profile)=>Promise<void>;onCancel?:()=>void}){
 const key='lexorune:profile-draft:'+initial.user_id;
 const [draft,setDraft]=useState(()=>readDraft(key,{profile:initial,step:0}));
 const p={...draft.profile,user_id:initial.user_id};
 const step=Math.max(0,Math.min(4,Number(draft.step)||0));
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{saveDraft(key,{profile:p,step});},[key,draft]); // draft only, no passwords or tokens
 const set=(change:Partial<Profile>)=>setDraft({profile:{...p,...change},step});
 const titles=['Como podemos chamar você?','De onde você vem?','Qual é sua língua materna?','Que outros idiomas você conhece?','Qual IA prefere usar?'];
 async function next(){if(step<4){setDraft({profile:p,step:step+1});return;}if(!validProfile(p))return;setBusy(true);setNotice('');try{await onSave({...p,display_name:p.display_name.trim(),origin_country:p.origin_country.trim(),residence_country:p.residence_country.trim(),onboarding_complete:true});clearDraft(key);}catch{setNotice('Não conseguimos salvar. Tente novamente.');}finally{setBusy(false);}}
 return <><Wizard step={step} total={5} title={titles[step]} canNext={step===0?Boolean(p.display_name.trim()):step===2?Boolean(p.native_language):step===4?validProfile(p):true} busy={busy} lastLabel="Salvar perfil" onNext={next} onBack={()=>setDraft({profile:p,step:step-1})} notice={notice}>
 {step===0&&<input aria-label="Seu nome" maxLength={80} autoComplete="nickname" value={p.display_name} onChange={e=>set({display_name:e.target.value})} placeholder="Seu nome ou apelido"/>}
 {step===1&&<div className="fields"><label htmlFor="origin">País de origem (opcional)</label><input id="origin" maxLength={80} value={p.origin_country} onChange={e=>set({origin_country:e.target.value})} placeholder="Ex.: Brasil"/><label htmlFor="residence">Onde mora hoje? (opcional)</label><input id="residence" maxLength={80} value={p.residence_country} onChange={e=>set({residence_country:e.target.value})} placeholder="Ex.: Portugal"/></div>}
 {step===2&&<Choices items={languages} value={p.native_language} onChange={v=>set({native_language:v,known_languages:p.known_languages.filter(x=>x!==v)})}/>}
 {step===3&&<><p className="hint">Selecione os idiomas que já consegue usar. Pode pular.</p><div className="choices">{languages.filter(x=>x[0]!==p.native_language).map(([v,label])=><button type="button" key={v} aria-pressed={p.known_languages.includes(v)} className={'choice '+(p.known_languages.includes(v)?'selected':'')} disabled={!p.known_languages.includes(v)&&p.known_languages.length>=12} onClick={()=>set({known_languages:p.known_languages.includes(v)?p.known_languages.filter(x=>x!==v):[...p.known_languages,v]})}>{label}</button>)}</div></>}
 {step===4&&<><p className="hint">Para missões de conversação futuras. Você pode mudar depois.</p><Choices items={[['chatgpt','ChatGPT'],['claude','Claude'],['other','Outra IA']]} value={p.preferred_ai} onChange={v=>set({preferred_ai:v as Profile['preferred_ai']})}/></>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);onCancel();}}>Cancelar</button>}</>;
}
function AdventureWizard({userId,profile,existing,initial,onSave,onCancel}:{userId:string;profile:Profile;existing:Adventure[];initial?:Adventure;onSave:(a:AdventureInput)=>Promise<void>;onCancel?:()=>void}){
 const key='lexorune:adventure-draft:'+userId+':'+(initial?.id??'new');
 const [draft,setDraft]=useState(()=>readDraft(key,{input:initial??defaultAdventure(),step:0}));
 const a=draft.input,step=Math.max(0,Math.min(5,Number(draft.step)||0));
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 useEffect(()=>{saveDraft(key,{input:a,step});},[key,draft]);
 const set=(change:Partial<AdventureInput>)=>setDraft({input:{...a,...change},step});
 const available=targets.filter(t=>initial?t[0].startsWith(initial.target_language+'-'):!existing.some(x=>x.target_language===t[0].split('-')[0]));
 const instructions=supportedInstruction.filter(t=>t[0].split('-')[0]!==a.target_language);
 const ordered=[...instructions].sort((x,y)=>Number(y[0]===profile.native_language)-Number(x[0]===profile.native_language));
 const can=[available.some(t=>t[0]===a.target_locale),ordered.some(t=>t[0]===a.instruction_locale),goals.some(t=>t[0]===a.goal),levels.some(t=>t[0]===a.self_reported_level),[15,30].includes(a.daily_minutes),validAdventure(a)][step];
 const titles=['Qual idioma quer aprender?','Em qual idioma prefere as explicações?','Por que quer aprender?','O que você já sabe?','Quanto tempo por dia?','Sua aventura está pronta'];
 async function next(){if(!can)return;if(step<5){setDraft({input:a,step:step+1});return;}setBusy(true);setNotice('');try{await onSave(a);clearDraft(key);}catch{setNotice('Não conseguimos salvar a aventura. Confira sua conexão e tente novamente.');}finally{setBusy(false);}}
 return <><Wizard step={step} total={6} title={titles[step]} canNext={can} busy={busy} lastLabel={initial?'Salvar alterações':'Criar aventura'} onNext={next} onBack={()=>setDraft({input:a,step:step-1})} notice={notice}>
 {step===0&&<><Choices items={available} value={a.target_locale} onChange={v=>setDraft({input:chooseTarget(a,v),step})}/><p className="hint">Mais idiomas chegarão depois. Inglês e espanhol são os primeiros.</p></>}
 {step===1&&<><p className="hint">Pode usar outro idioma que já conhece para aprender.</p><Choices items={ordered} value={a.instruction_locale} onChange={v=>set({instruction_locale:v})}/></>}
 {step===2&&<><Choices items={goals} value={a.goal} onChange={v=>set({goal:v})}/><label htmlFor="goal-detail">Algo específico? (opcional)</label><textarea id="goal-detail" maxLength={240} placeholder="Ex.: trabalhar em um hotel" value={a.goal_detail} onChange={e=>set({goal_detail:e.target.value})}/></>}
 {step===3&&(initial?<><p>{levels.find(x=>x[0]===a.self_reported_level)?.[1]}</p><p className="hint">Seu nível será ajustado pelas avaliações, não por este formulário.</p></>:<><Choices items={levels} value={a.self_reported_level} onChange={v=>set({self_reported_level:v})}/><p className="hint">Esta resposta não desbloqueia fases automaticamente.</p></>)}
 {step===4&&<><Choices items={[['15','15 minutos'],['30','30 minutos']]} value={String(a.daily_minutes)} onChange={v=>set({daily_minutes:v==='30'?30:15})}/><p className="hint">Quando tiver pouco tempo, haverá a missão de 5 minutos.</p></>}
 {step===5&&<dl className="summary"><dt>Idioma</dt><dd>{targetLabel(a.target_locale)}</dd><dt>Explicações</dt><dd>{langLabel(a.instruction_locale)}</dd><dt>Objetivo</dt><dd>{goals.find(x=>x[0]===a.goal)?.[1]}{a.goal_detail&&' · '+a.goal_detail}</dd><dt>Estudo diário</dt><dd>{a.daily_minutes} min</dd></dl>}
 </Wizard>{onCancel&&<button className="secondary" disabled={busy} onClick={()=>{clearDraft(key);onCancel();}}>Cancelar</button>}</>;
}
export function LearnerApp({userId,onLogout}:{userId:string;onLogout:()=>Promise<void>}){
 const [profile,setProfile]=useState<Profile|null>(null),[adventures,setAdventures]=useState<Adventure[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(''),[view,setView]=useState<'home'|'profile'|'new'|'edit'|'settings'>('home'),[retry,setRetry]=useState(0),[saving,setSaving]=useState(false),[password,setPassword]=useState(''),[notice,setNotice]=useState('');
 const [selected,setSelected]=useState(()=>readDraft('lexorune:active:'+userId,{id:''}).id);
 const active=adventures.find(a=>a.id===selected)??adventures[0];
 useEffect(()=>{let cancelled=false;async function load(){setLoading(true);setError('');try{if(!supabase)throw Error();const [p,a]=await Promise.all([supabase.from('profiles').select('*').eq('user_id',userId).maybeSingle(),supabase.from('adventures').select('*').eq('user_id',userId).order('created_at')]);if(p.error||a.error)throw Error();if(!cancelled){setProfile(p.data?{...defaultProfile(userId),...p.data,origin_country:p.data.origin_country??'',residence_country:p.data.residence_country??'',display_name:p.data.display_name??'',native_language:p.data.native_language??'pt-BR'}:defaultProfile(userId));setAdventures(a.data??[]);}}catch{if(!cancelled)setError('Não conseguimos abrir sua conta.');}finally{if(!cancelled)setLoading(false);}}void load();return()=>{cancelled=true;};},[userId,retry]);
 useEffect(()=>{if(profile){document.documentElement.dataset.theme=profile.theme;}return()=>{delete document.documentElement.dataset.theme;};},[profile?.theme]);
 async function saveProfile(p:Profile){
  if(!supabase||p.user_id!==userId)throw Error();
  // INSERT or UPDATE explicitly: user_id is immutable on UPDATE.
  const {user_id,...fields}=p;
  const check=await supabase.from('profiles').select('user_id').eq('user_id',userId).maybeSingle();
  if(check.error)throw check.error;
  const result=check.data?await supabase.from('profiles').update(fields).eq('user_id',userId).select().single():await supabase.from('profiles').insert({user_id,...fields}).select().single();
  if(result.error||!result.data)throw result.error??Error();setProfile(p);setView('home');
 }
 async function saveAdventure(a:AdventureInput,edit?:Adventure){
  if(!supabase||!validAdventure(a))throw Error();
  let result;
  if(edit){const {target_locale,instruction_locale,goal,goal_detail,daily_minutes}=a;result=await supabase.from('adventures').update({target_locale,instruction_locale,goal,goal_detail,daily_minutes}).eq('id',edit.id).eq('user_id',userId).select().single();}
  else result=await supabase.from('adventures').insert({target_language:a.target_language,target_locale:a.target_locale,instruction_locale:a.instruction_locale,goal:a.goal,goal_detail:a.goal_detail,self_reported_level:a.self_reported_level,daily_minutes:a.daily_minutes}).select().single();
  if(result.error||!result.data)throw result.error??Error();
  const saved=result.data as Adventure;setAdventures(prev=>edit?prev.map(x=>x.id===saved.id?saved:x):[...prev,saved]);select(saved.id);setView('home');
 }
 function select(id:string){setSelected(id);saveDraft('lexorune:active:'+userId,{id});}
 async function leave(){clearDraft('lexorune:profile-draft:'+userId);clearDraft('lexorune:adventure-draft:'+userId+':new');for(const a of adventures)clearDraft('lexorune:adventure-draft:'+userId+':'+a.id);clearDraft('lexorune:active:'+userId);await onLogout();}
 async function preference(change:Partial<Profile>){if(!profile||saving)return;setSaving(true);setNotice('');try{await saveProfile({...profile,...change});setView('settings');}catch{setNotice('Não conseguimos salvar a configuração.');}finally{setSaving(false);}}
 async function updatePassword(){if(!supabase||password.length<12||saving)return;setSaving(true);setNotice('');try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setPassword('');setNotice('Senha atualizada.');}catch{setNotice('Não foi possível alterar a senha. Pode ser necessário entrar novamente.');}finally{setSaving(false);}}
 if(loading)return <h2 id="heading" role="status">Abrindo sua aventura…</h2>;
 if(error||!profile)return <><h2 id="heading">Não foi possível abrir sua conta</h2><p role="alert">{error}</p><button onClick={()=>setRetry(x=>x+1)}>Tentar novamente</button><button className="secondary" onClick={leave}>Sair</button></>;
 if(!profile.onboarding_complete||view==='profile')return <><ProfileWizard initial={profile} onSave={saveProfile} onCancel={profile.onboarding_complete?()=>setView('home'):undefined}/><button className="text-button" onClick={leave}>Sair</button></>;
 if(view==='new'||adventures.length===0)return <><AdventureWizard userId={userId} profile={profile} existing={adventures} onSave={saveAdventure} onCancel={adventures.length?()=>setView('home'):undefined}/><button className="text-button" onClick={leave}>Sair</button></>;
 if(view==='edit'&&active)return <AdventureWizard key={active.id} userId={userId} profile={profile} existing={adventures} initial={active} onSave={a=>saveAdventure(a,active)} onCancel={()=>setView('home')}/>;
 if(view==='settings')return <><h2 id="heading">Configurações</h2><button className="secondary" onClick={()=>setView('profile')}>Editar perfil e IA preferida</button><button className="secondary" onClick={()=>setView('edit')}>Editar aventura atual</button><label htmlFor="theme">Tema</label><select id="theme" value={profile.theme} disabled={saving} onChange={e=>preference({theme:e.target.value as Profile['theme']})}><option value="auto">Automático</option><option value="light">Claro</option><option value="dark">Escuro</option></select><label className="toggle"><input type="checkbox" checked={profile.sound_enabled} disabled={saving} onChange={e=>preference({sound_enabled:e.target.checked})}/> Sons e efeitos</label><label htmlFor="new-password">Alterar senha</label><input type="password" id="new-password" value={password} autoComplete="new-password" minLength={12} placeholder="Pelo menos 12 caracteres" onChange={e=>setPassword(e.target.value)}/><button disabled={saving||password.length<12} className="secondary" onClick={updatePassword}>Salvar nova senha</button>{notice&&<p role="status">{notice}</p>}<button onClick={()=>{setPassword('');setNotice('');setView('home');}}>Voltar</button><button className="text-button" onClick={leave}>Sair</button></>;
 return <><h2 id="heading">Olá, {profile.display_name}!</h2><p className="hint">Sua aventura atual</p>{active&&<div className="adventure-card"><h3>{targetLabel(active.target_locale)}</h3><span>{active.daily_minutes} min por dia · {langLabel(active.instruction_locale)}</span><p>O primeiro mundo está sendo preparado.</p><button disabled>Continuar aventura</button></div>}<div className="choices">{adventures.filter(a=>a.id!==active?.id).map(a=><button key={a.id} className="secondary" onClick={()=>select(a.id)}>Trocar para {targetLabel(a.target_locale)}</button>)}</div>{adventures.length<2&&<button className="secondary" onClick={()=>setView('new')}>Nova aventura</button>}<button className="text-button" onClick={()=>setView('settings')}>Configurações</button><button className="text-button" onClick={leave}>Sair</button></>;
}
