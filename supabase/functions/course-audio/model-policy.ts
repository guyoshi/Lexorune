// Server clock in UTC. Never retry a free request with a paid model.
export const freeS3EndsAt=Date.UTC(2027,0,1);
export function resolveFishModel(configured:string,now=Date.now()){
 const choice=configured.trim();
 const auto=!choice||["s3-auto","s3-pro","s3-pro-free"].includes(choice);
 const model=auto?(now<freeS3EndsAt?"s3-pro-free":"s3-pro"):choice;
 const modelValid=["s3-pro-free","s3-pro","s2.1-pro","s2-pro","drama-3"].includes(model);
 const pricePerMillion=model==="s3-pro-free"?0:model==="drama-3"?50:15;
 return {model,modelValid,pricePerMillion,auto};
}
