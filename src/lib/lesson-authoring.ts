// Versioned authoring contract. Offline structural checks are not pedagogical approval.
export const lessonManifestSchema="lexorune.lesson.v1";
export const lessonStages=["learn","real-life","create","celebration","challenge","retention"] as const;
export const lessonModalities=["listening","speaking","reading","writing"] as const;
export const lessonEvidenceKeys=["linguistic","curriculum","visual","mobile","desktop","accessibility","audio","microphone","resume","assessment","review","metrics","human-transfer","human-retention"] as const;
export type Localised=Record<string,string>;
export type Modality=typeof lessonModalities[number];
export type Stage=typeof lessonStages[number];
export type Evidence={status:"pending"|"verified";reference:string;note:string};
export type TemplateRef={id:string;version:number;binding:"planned"|"integrated"};
export type LanguageProfile={locale:string;script:string;direction:"ltr"|"rtl";input:"direct"|"ime";normalisation:"NFC";segmentation:"word"|"grapheme"|"language-specific";readingSupport:"none"|"authored";answerPolicy:string};
export type ManifestUnit={id:string;form:string;meaning:Localised;function:Localised;senses:string[];source:string;classification:"core"|"reinforcement"|"extra";aliases:string[]};
export type ManifestStep={id:string;stage:Stage;purpose:"exposure"|"practice"|"assessment"|"transition";chunkIds:string[];introduces:string[];modalities:Modality[];prompt:Localised;context:string;template:TemplateRef|null;rubric:Localised;answers:string[];fallback:"none"|"reading-unassessed"|"unassessed";fallbackGrantsMastery:false};
export type ManifestMedia={chunkId:string;sense:string;audio:{status:"pending"|"verified";phrase:string;role:string;reference:string};video:{status:"missing"|"candidate"|"approved";reference:string;rights:"pending"|"verified";accent:"pending"|"verified";context:"pending"|"verified";playback:"pending"|"verified";fallback:string}};
export type Confusion={chunkId:string;trigger:Localised;feedback:Localised;retry:Localised;status:"draft"|"integrated"};
export type ManifestVariant={language:LanguageProfile;prerequisiteChunks:string[];units:ManifestUnit[];steps:ManifestStep[];media:ManifestMedia[];confusions:Confusion[];voices:{role:string;locale:string;status:"pending"|"verified";reference:string}[];evidence:Record<typeof lessonEvidenceKeys[number],Evidence>};
export type LessonManifest={schema:typeof lessonManifestSchema;manifestVersion:number;lessonId:string;revision:string;state:"draft"|"ready-for-review";level:string;objective:Localised;interfaceLocales:string[];targetLocales:string[];prerequisiteLessons:string[];adaptation:Localised;dailyReview:Localised;assessment:{engine:string;status:"preview"|"integrated";officialChallenges:1;separateIntentAndPronunciation:true;inconclusiveIsMastery:false;retentionHours:number};lexo:{status:"draft"|"integrated";guidance:Localised;achievement:Localised;selectiveVoice:true};sources:string[];variants:ManifestVariant[]};
export type AuthoringContext={templates:readonly {id:string;version:number}[];reviews?:Readonly<Record<string,{status:"pending"|"approved"|"revise"|"rejected"}>>;expectedTargets?:readonly string[];expectedInterfaces?:readonly string[];expectedUnits?:Readonly<Record<string,readonly string[]>>;expectedRuntimeSteps?:Readonly<Record<string,readonly string[]>>;expectedPrerequisiteChunks?:Readonly<Record<string,readonly string[]>>};
export const authoringMessages={
 shape:["Formato inválido ou campo obrigatório ausente.","Invalid shape or missing field."],
 duplicate:["Identificador duplicado.","Duplicate identifier."],
 locale:["Locale inválido ou não declarado.","Invalid or undeclared locale."],
 coverage:["Cobertura diferente da fonte ou incompleta.","Coverage differs from the source or is incomplete."],
 profile:["Perfil de escrita, entrada ou normalização incompatível.","Incompatible script, input or normalisation profile."],
 translation:["Texto ausente no idioma de interface.","Missing interface-language text."],
 prerequisite:["Unidade usada antes de ser ensinada.","Unit used before teaching."],
 sequence:["Sequência obrigatória incompleta ou fora de ordem.","Required sequence is incomplete or out of order."],
 template:["Modelo ou versão desconhecidos.","Unknown template or version."],
 approval:["Modelo sem aprovação central confirmada.","No confirmed central template approval."],
 binding:["Modelo ainda não integrado.","Template not yet integrated."],
 missingTemplate:["Atividade sem modelo selecionado.","Activity has no selected template."],
 evidence:["Evidência real pendente.","Actual evidence pending."],
 evidenceRef:["Evidência sem referência.","Evidence has no reference."],
 media:["Mídia por expressão/sentido ausente ou duplicada.","Media per phrase/sense missing or duplicated."],
 audio:["Áudio ainda não verificado.","Audio not yet verified."],
 video:["Vídeo, sotaque, contexto, direitos ou reprodução pendentes.","Video, accent, context, rights or playback pending."],
 voice:["Voz por papel e locale não verificada.","Voice by role and locale not verified."],
 feedback:["Confusão, feedback ou recuperação não integrados.","Confusion, feedback or recovery not integrated."],
 assessment:["Motor oficial, separação oral ou retenção não integrados.","Official engine, oral distinction or retention not integrated."],
 fallback:["Fallback não pode conceder domínio.","Fallback must not grant mastery."],
 lexo:["Orientações e conquista do Lexo não integradas.","Lexo guidance and achievement not integrated."]
} as const;
export type AuthoringCode=keyof typeof authoringMessages;
export type AuthoringIssue={severity:"error"|"blocker";code:AuthoringCode;path:string};
export type AuthoringReport={schema:string;structurallyValid:boolean;readyForReview:boolean;errors:AuthoringIssue[];blockers:AuthoringIssue[]};
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const text=(x:unknown):x is string=>typeof x==="string"&&x.trim().length>0;
const arr=(x:unknown):unknown[]=>Array.isArray(x)?x:[];
const strings=(x:unknown):x is string[]=>Array.isArray(x)&&x.every(text);
const id=(x:unknown):x is string=>text(x)&&/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/.test(x);
const int=(x:unknown):x is number=>typeof x==="number"&&Number.isSafeInteger(x)&&x>0;
const locale=(x:unknown):x is string=>{try{return text(x)&&Intl.getCanonicalLocales(x)[0]===x;}catch{return false;}};
const sameSet=(a:readonly string[],b:readonly string[])=>new Set(a).size===a.length&&a.length===b.length&&a.every(x=>b.includes(x));
export function validateLessonManifest(input:unknown,ctx:AuthoringContext):AuthoringReport{
 const errors:AuthoringIssue[]=[],blockers:AuthoringIssue[]=[];
 const add=(code:AuthoringCode,path:string,severity:"error"|"blocker"="error")=>(severity==="error"?errors:blockers).push({severity,code,path});
 const pending=(code:AuthoringCode,path:string)=>add(code,path,"blocker");
 const report=():AuthoringReport=>({schema:lessonManifestSchema,structurallyValid:!errors.length,readyForReview:!errors.length&&!blockers.length,errors,blockers});
 if(!obj(input)){add("shape","manifest");return report();}
 const m=input;
 const requiredText=(x:unknown,path:string)=>{if(!text(x))add("shape",path);};
 const list=(x:unknown,path:string,nonempty=false):string[]=>{if(!strings(x)||nonempty&&!x.length){add("shape",path);return [];}if(new Set(x).size!==x.length)add("duplicate",path);return x;};
 const locList=(x:unknown,path:string)=>{const a=list(x,path,true);if(a.some(y=>!locale(y)))add("locale",path);return a;};
 const interfaces=locList(m.interfaceLocales,"interfaceLocales"),targets=locList(m.targetLocales,"targetLocales");
 const tr=(x:unknown,path:string)=>{if(!obj(x)||interfaces.some(l=>!text(x[l])))add("translation",path);};
 const ev=(x:unknown,path:string)=>{if(!obj(x)||!["pending","verified"].includes(String(x.status))||typeof x.reference!=="string"||!text(x.note)){add("shape",path);return;}if(x.status==="verified"&&!text(x.reference))add("evidenceRef",path);if(x.status==="pending")pending("evidence",path);};
 if(m.schema!==lessonManifestSchema||!int(m.manifestVersion)||!id(m.lessonId)||!id(m.revision)||!["draft","ready-for-review"].includes(String(m.state)))add("shape","identity");
 requiredText(m.level,"level");tr(m.objective,"objective");tr(m.adaptation,"adaptation");tr(m.dailyReview,"dailyReview");
 list(m.sources,"sources",true);const preLessons=list(m.prerequisiteLessons,"prerequisiteLessons");if(preLessons.some(x=>!id(x)||x===m.lessonId))add("prerequisite","prerequisiteLessons");
 if(ctx.expectedTargets&&!sameSet(targets,ctx.expectedTargets))add("coverage","targetLocales");
 if(ctx.expectedInterfaces&&!sameSet(interfaces,ctx.expectedInterfaces))add("coverage","interfaceLocales");
 const a=m.assessment;
 if(!obj(a)||!text(a.engine)||!["preview","integrated"].includes(String(a.status))||a.officialChallenges!==1||a.separateIntentAndPronunciation!==true||a.inconclusiveIsMastery!==false||!int(a.retentionHours)||a.retentionHours<24)add("assessment","assessment");
 else if(a.status!=="integrated")pending("assessment","assessment.status");
 const lexo=m.lexo;
 if(!obj(lexo)||!["draft","integrated"].includes(String(lexo.status))||lexo.selectiveVoice!==true)add("shape","lexo");
 else{tr(lexo.guidance,"lexo.guidance");tr(lexo.achievement,"lexo.achievement");if(lexo.status!=="integrated")pending("lexo","lexo.status");}
 if(!Array.isArray(m.variants)||!m.variants.length){add("shape","variants");return report();}
 const observed:string[]=[];
 for(const raw of m.variants){
  if(!obj(raw)||!obj(raw.language)){add("shape","variants.language");continue;}
  const v=raw,p=raw.language,tag=p.locale;
  if(!locale(tag)||!targets.includes(tag)){add("locale","variants.language.locale");continue;}
  observed.push(tag);const base="variants."+tag,script=String(p.script);
  let inferred="";try{inferred=new Intl.Locale(tag).maximize().script??"";}catch{}
  const rtl=["Arab","Hebr","Thaa","Nkoo","Adlm","Rohg","Syrc"].includes(script);
  if(!/^[A-Z][a-z]{3}$/.test(script)||script!==inferred||p.direction!==(rtl?"rtl":"ltr")||!["direct","ime"].includes(String(p.input))||p.normalisation!=="NFC"||!["word","grapheme","language-specific"].includes(String(p.segmentation))||!["none","authored"].includes(String(p.readingSupport))||!text(p.answerPolicy)||(["Jpan","Hans","Hant","Kore"].includes(script)&&(p.input!=="ime"||p.segmentation!=="language-specific"))||(script==="Jpan"&&p.readingSupport!=="authored")||(script==="Arab"&&p.segmentation!=="language-specific"))add("profile",base+".language");
  const pre=list(v.prerequisiteChunks,base+".prerequisiteChunks"),units=new Map<string,Record<string,unknown>>();
  if(!Array.isArray(v.units)||!v.units.length)add("shape",base+".units");
  for(const u of arr(v.units)){
   if(!obj(u)||!id(u.id)){add("shape",base+".units");continue;}
   const q=base+".units."+u.id;if(units.has(u.id))add("duplicate",q);units.set(u.id,u);
   requiredText(u.form,q+".form");requiredText(u.source,q+".source");tr(u.meaning,q+".meaning");tr(u.function,q+".function");
   list(u.senses,q+".senses",true);list(u.aliases,q+".aliases",true);
   if(!["core","reinforcement","extra"].includes(String(u.classification)))add("shape",q+".classification");
  }
  if(ctx.expectedUnits?.[tag]&&!sameSet([...units.keys()],ctx.expectedUnits[tag]))add("coverage",base+".units");
  if(ctx.expectedPrerequisiteChunks?.[tag]&&!sameSet(pre,ctx.expectedPrerequisiteChunks[tag]))add("coverage",base+".prerequisiteChunks");
  const known=new Set(pre),stepIds:string[]=[],seenStages=new Set<string>(),modalities=new Set<string>();let lastStage=-1,celebrations=0;
  if(!Array.isArray(v.steps)||!v.steps.length)add("shape",base+".steps");
  for(const s of arr(v.steps)){
   if(!obj(s)||!id(s.id)){add("shape",base+".steps");continue;}
   const q=base+".steps."+s.id;stepIds.push(s.id);
   const i=lessonStages.indexOf(s.stage as Stage);
   if(i<0||i<lastStage)add("sequence",q+".stage");else{lastStage=i;seenStages.add(String(s.stage));}
   if(!["exposure","practice","assessment","transition"].includes(String(s.purpose)))add("shape",q+".purpose");
   if(s.stage==="celebration")celebrations++;
   if(s.stage==="challenge"&&s.purpose!=="assessment")add("assessment",q+".purpose");
   tr(s.prompt,q+".prompt");tr(s.rubric,q+".rubric");requiredText(s.context,q+".context");
   const chunks=list(s.chunkIds,q+".chunkIds"),introduces=list(s.introduces,q+".introduces"),mods=list(s.modalities,q+".modalities");
   list(s.answers,q+".answers");
   if(s.purpose!=="transition"&&(!chunks.length||!mods.length))add("shape",q);
   if(mods.some(x=>!lessonModalities.includes(x as Modality)))add("shape",q+".modalities");mods.forEach(x=>modalities.add(x));
   if(introduces.length&&(s.stage!=="learn"||s.purpose!=="exposure"||introduces.some(x=>!units.has(x)||!chunks.includes(x))))add("prerequisite",q+".introduces");
   for(const c of chunks)if(!known.has(c)&&!introduces.includes(c))add("prerequisite",q+".chunkIds."+c);
   introduces.forEach(c=>known.add(c));
   if(!["none","reading-unassessed","unassessed"].includes(String(s.fallback))||s.fallbackGrantsMastery!==false)add("fallback",q+".fallback");
   if((mods.includes("speaking")||mods.includes("listening"))&&s.purpose!=="exposure"&&s.fallback==="none")add("fallback",q+".fallback");
   if(s.purpose!=="transition"){
    if(s.template===null)pending("missingTemplate",q+".template");
    else if(!obj(s.template)||!id(s.template.id)||!int(s.template.version)||!["planned","integrated"].includes(String(s.template.binding)))add("shape",q+".template");
    else{const t=s.template,k=t.id+":v"+t.version;if(!ctx.templates.some(x=>x.id===t.id&&x.version===t.version))add("template",q+".template");else if(ctx.reviews?.[k]?.status!=="approved")pending("approval",q+".template");if(t.binding!=="integrated")pending("binding",q+".template");}
   }
  }
  if(new Set(stepIds).size!==stepIds.length)add("duplicate",base+".steps");
  if(lessonStages.some(s=>!seenStages.has(s))||celebrations!==1)add("sequence",base+".steps");
  if(lessonModalities.some(s=>!modalities.has(s)))pending("coverage",base+".modalities");
  for(const [k,u] of units)if(u.classification==="core"&&!known.has(k))add("prerequisite",base+".units."+k);
  if(ctx.expectedRuntimeSteps?.[tag]){const expected=ctx.expectedRuntimeSteps[tag],actual=stepIds.filter(x=>expected.includes(x));if(actual.length!==expected.length||actual.some((x,i)=>x!==expected[i]))add("coverage",base+".runtimeSteps");}
  const mediaKeys=new Set<string>();if(!Array.isArray(v.media))add("shape",base+".media");
  for(const row of arr(v.media)){
   if(!obj(row)||!id(row.chunkId)||!id(row.sense)||!obj(row.audio)||!obj(row.video)){add("shape",base+".media");continue;}
   const k=row.chunkId+":"+row.sense,q=base+".media."+k,u=units.get(row.chunkId);
   if(mediaKeys.has(k)||!u||!arr(u.senses).includes(row.sense))add("media",q);mediaKeys.add(k);
   const a=row.audio,b=row.video;
   if(!["pending","verified"].includes(String(a.status))||!text(a.role)||!text(a.phrase)||a.phrase!==u?.form||typeof a.reference!=="string")add("shape",q+".audio");else if(a.status!=="verified")pending("audio",q+".audio");else if(!text(a.reference))add("evidenceRef",q+".audio");
   if(!["missing","candidate","approved"].includes(String(b.status))||typeof b.reference!=="string"||!text(b.fallback)||["rights","accent","context","playback"].some(k=>!["pending","verified"].includes(String(b[k]))))add("shape",q+".video");else if(b.status!=="approved"||["rights","accent","context","playback"].some(k=>b[k]!=="verified"))pending("video",q+".video");else if(!text(b.reference))add("evidenceRef",q+".video");
  }
  for(const [k,u] of units)for(const sense of arr(u.senses))if(!mediaKeys.has(k+":"+String(sense)))add("media",base+".media."+k+":"+String(sense));
  const feedback=new Set<string>();if(!Array.isArray(v.confusions))add("shape",base+".confusions");
  for(const c of arr(v.confusions)){
   if(!obj(c)||!id(c.chunkId)||!units.has(c.chunkId)||!["draft","integrated"].includes(String(c.status))){add("shape",base+".confusions");continue;}
   const q=base+".confusions."+c.chunkId;feedback.add(c.chunkId);tr(c.trigger,q+".trigger");tr(c.feedback,q+".feedback");tr(c.retry,q+".retry");if(c.status!=="integrated")pending("feedback",q);
  }
  for(const k of units.keys())if(!feedback.has(k))pending("feedback",base+".confusions."+k);
  const roles=new Set<string>();if(!Array.isArray(v.voices)||!v.voices.length)add("shape",base+".voices");
  for(const voice of arr(v.voices)){if(!obj(voice)||!id(voice.role)||voice.locale!==tag||!["pending","verified"].includes(String(voice.status))||typeof voice.reference!=="string"){add("shape",base+".voices");continue;}const q=base+".voices."+voice.role;if(roles.has(voice.role))add("duplicate",q);roles.add(voice.role);if(voice.status!=="verified")pending("voice",q);else if(!text(voice.reference))add("evidenceRef",q);}
  for(const row of arr(v.media))if(obj(row)&&obj(row.audio)&&text(row.audio.role)&&!roles.has(row.audio.role))add("voice",base+".voices."+row.audio.role);
  if(!obj(v.evidence))add("shape",base+".evidence");else for(const k of lessonEvidenceKeys)ev(v.evidence[k],base+".evidence."+k);
 }
 if(!sameSet(observed,targets))add("coverage","variants");
 return report();
}
