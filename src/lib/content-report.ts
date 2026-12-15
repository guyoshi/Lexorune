// Authored identifiers only: never copy a learner answer, recording, account or run ID.
export type ReportKind="video"|"image"|"exercise";
export type ContentReportContext={phase?:string;lesson?:string;item?:string;variant?:string;phrase?:string};
export type ContentReport=ContentReportContext&{kind:ReportKind;asset:string;reason:string};
export type ContentReportTarget=Omit<ContentReport,"reason">;
export const contentReportReasons={
 video:[["unavailable","Vídeo não carrega","Video won't load"],["mismatch","Não corresponde à expressão","Doesn't match the phrase"],["accent","Pronúncia ou variante inadequada","Pronunciation or regional variety"],["audio","Áudio ou corte inadequado","Audio or clip timing"],["captions","Legenda incorreta","Incorrect captions"],["other","Outro problema","Other issue"]],
 image:[["unavailable","Imagem não carrega","Image won't load"],["mismatch","Não corresponde à expressão","Doesn't match the phrase"],["incorrect","Imagem incorreta","Incorrect image"],["quality","Baixa qualidade","Poor quality"],["other","Outro problema","Other issue"]],
 exercise:[["prompt","Enunciado incorreto ou confuso","Incorrect or confusing instructions"],["translation","Tradução ou expressão incorreta","Incorrect translation or phrase"],["options","Alternativas incorretas","Incorrect options"],["grading","Correção da resposta incorreta","Incorrect answer feedback"],["technical","Problema técnico","Technical issue"],["other","Outro problema","Other issue"]]
} as const;
export const contentReportStatuses=["pending","reviewing","resolved"] as const;
export type ContentReportStatus=typeof contentReportStatuses[number];
export function reportReasonLabel(kind:ReportKind,reason:string,en:boolean){return contentReportReasons[kind]?.find(x=>x[0]===reason)?.[en?2:1]??reason;}
export function validReportAsset(id:string){return /^[A-Za-z0-9._:/-]{1,180}$/.test(id)&&!/^https?:/i.test(id);}
export function authoredExerciseAsset(where:ContentReportContext){return "exercise:"+[where.phase??where.lesson??"context",where.item??where.lesson??"general"].join(":");}
export function contentReport(target:ContentReportTarget,reason:string):ContentReport|null{
 if(!validReportAsset(target.asset)||!contentReportReasons[target.kind]?.some(x=>x[0]===reason))return null;
 const result:ContentReport={kind:target.kind,asset:target.asset,reason};
 for(const k of ["phase","lesson","item","variant","phrase"] as const){const v=target[k];if(typeof v==="string"&&v.trim()&&(k!=="variant"||["en-GB","en-US","es-ES","es-MX"].includes(v)))result[k]=Array.from(v.trim()).slice(0,240).join("");}
 return result;
}
