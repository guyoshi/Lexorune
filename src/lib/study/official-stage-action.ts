// One official phase action, derived from persisted server history, not local completion.
export type OfficialStageProgress={approval:{transfer_at:string;retained_at:string|null}|null;legacyPracticed:boolean;openTransfer:boolean;openRetention:boolean};
export type OfficialStageAction="challenge"|"resume"|"review"|"passed";
export function officialStageAction(revisedReady:boolean,progress:OfficialStageProgress|null,now=Date.now()):OfficialStageAction|null{
 if(!progress)return null;
 if(progress.approval){
  const approvedAt=Date.parse(progress.approval.transfer_at);
  if(progress.openRetention||(!progress.approval.retained_at&&Number.isFinite(approvedAt)&&now-approvedAt>=86400000))return "review";
  return "passed";
 }
 if(progress.openTransfer)return "resume";
 return revisedReady||progress.legacyPracticed?"challenge":null;
}
