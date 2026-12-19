import {useUi} from "./lib/i18n";
import "./speech-transcript.css";

// Only show the recogniser's actual, temporary output. Never substitute the model phrase.
export function SpeechTranscript({text,variant,localOnly=false,pending=false,onRequest}:{text?:string|null;variant:string;localOnly?:boolean;pending?:boolean;onRequest?:()=>void}){
 const {locale}=useUi(),l=(pt:string,en:string)=>locale==="en-GB"?en:pt;
 const label=l("O que o sistema ouviu","What the system heard");
 return <details className="speech-transcript"><summary aria-label={label} title={label}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></summary><div className="speech-transcript-content"><small>{label}</small><p lang={text?.trim()?variant:undefined}>{text?.trim()|| (pending?l("Reconhecendo sua fala…","Recognising your speech…"):localOnly?l("Sem transcrição: a avaliação local compara a pronúncia, não transcreve.","No transcript: local assessment compares pronunciation, it does not transcribe."):l("Nenhuma transcrição disponível nesta tentativa.","No transcript available for this attempt."))}</p>{onRequest&&!text&&!pending&&<button type="button" className="secondary text-button" onClick={onRequest}>{l("Transcrever áudio","Transcribe audio")}</button>}</div></details>;
}
