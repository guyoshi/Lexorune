// Recording quality only. Neither signal strength nor transcription proves phoneme accuracy.
export function recordingQuality(samples:readonly {rms:number;clipped:number}[]):"unknown"|"quiet"|"clipped"|"usable"{if(samples.length<3)return "unknown";if(samples.filter(x=>x.clipped>.025).length>=Math.ceil(samples.length*.2))return "clipped";if(!samples.some(x=>x.rms>=.012))return "quiet";return "usable";}
export function acousticFrame(samples:Float32Array){let sum=0,clips=0;for(const x of samples){sum+=x*x;if(Math.abs(x)>=.98)clips++;}return {rms:Math.sqrt(sum/Math.max(1,samples.length)),clipped:clips/Math.max(1,samples.length)};}
export function pronunciationTip(item:string,locale:string,ui:string){
 const en=ui==="en-GB",es=locale.startsWith("es"),l=(pt:string,eng:string)=>en?eng:pt;
 if(!es&&["thanks","help-thanks"].includes(item))return l("No início de thank, encoste levemente a língua entre os dentes e deixe o ar passar, sem voz.","For the start of thank, place your tongue lightly between your teeth and let air pass without voicing.");
 if(!es&&item==="what-this")return l("Em this, a língua fica entre os dentes, com vibração da voz.","For this, place your tongue between your teeth and use your voice.");
 if(!es&&["hello","can-help","need-help"].includes(item))return l("Em hello e help, o h tem uma saída de ar suave.","In hello and help, h starts with a gentle breath.");
 if(es&&item==="hello")return l("Em hola, o h não tem som.","In hola, h is silent.");
 if(es&&["thanks","help-thanks"].includes(item))return locale==="es-MX"?l("Em gracias, use o som de s. Ouça o modelo.","In gracias, use an s sound. Listen to the model."):l("Ouça o modelo de gracias: há pronúncias com som interdental e com s na Espanha.","Listen to the model of gracias: both interdental and s pronunciations occur in Spain.");
 return l("Compare os sons, o ritmo e a sílaba mais forte com o modelo. Não precisa imitar uma voz ou sotaque perfeitamente.","Compare sounds, rhythm and stress with the model. You do not need to imitate a voice or accent perfectly.");
}

// UX evidence of an attempted recording, never evidence of correct speech.
export function recordingAttemptReady(state:string,hasBlob:boolean,durationMs:number,quality:ReturnType<typeof recordingQuality>){return state==="ready"&&hasBlob&&Number.isFinite(durationMs)&&durationMs>=300&&quality!=="quiet";}
