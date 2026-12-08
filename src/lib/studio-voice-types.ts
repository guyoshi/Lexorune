import type {LocalPronunciationResult} from "./local-pronunciation";
export type VoiceMode="recording"|"retry"|"rigor"|"reference";
export type VoiceTest={id:string;recording_id:string;variant:string;reference:string;rigor:number;threshold:number;mode:VoiceMode;elapsed_ms:number;status:string;result:LocalPronunciationResult|null};
export type VoiceRow=VoiceTest&{session_id:string;created_at:string;note:string};
export type VoiceHistorySink=(test:VoiceTest)=>void;
