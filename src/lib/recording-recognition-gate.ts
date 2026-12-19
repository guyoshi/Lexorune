// A captured Blob identifies one ephemeral automatic attempt. React remounts must
// never send the same recording again. Manual retries are separate deliberate actions.
export function createRecordingRecognitionGate<T>(){
 const attempts=new WeakMap<Blob,Promise<T>>();
 return (recording:Blob,start:()=>Promise<T>,retry=false):Promise<T>=>{
  const prior=attempts.get(recording);
  if(prior&&!retry)return prior;
  const next=Promise.resolve().then(start);
  attempts.set(recording,next);
  return next;
 };
}
