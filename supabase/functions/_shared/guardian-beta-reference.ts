// Isolated fixed synthetic controls, not lesson audio or learner speech.
export const betaReferenceFixtures=[
 {form:0,ordinal:7,locale:"en-GB",text:"Water, please."},
 {form:0,ordinal:0,locale:"en-GB",text:"Good morning!"},
 {form:0,ordinal:3,locale:"en-GB",text:"Can you repeat that, please?"}
] as const;
export function betaReferenceFixture(form:unknown,ordinal:unknown,locale:unknown){return betaReferenceFixtures.find(r=>r.form===form&&r.ordinal===ordinal&&r.locale===locale)??null;}
export async function betaReferenceKey(form:number,ordinal:number,locale:string){
 const ref=betaReferenceFixture(form,ordinal,locale);if(!ref)throw Error("reference");
 // Same storage/ledger format; disjoint identity from courseAudioKey([locale,text]).
 const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(["guardian-beta-reference-v1",locale,ref.text])));
 return "v1/"+locale+"/"+Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("")+".mp3";
}
export const betaReferenceFreeEndsAt=Date.UTC(2027,0,1);
export function betaReferenceFreeAllowed(model:unknown,now=Date.now()){return model==="s3-pro-free"&&now<betaReferenceFreeEndsAt;}
