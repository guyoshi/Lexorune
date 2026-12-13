// Experimental evidence thresholds, not a calibrated pronunciation or silence guarantee.
export type BetaVadSummary={model:"silero-v5";frames:number;peak:number;highMs:number;longestMs:number;threshold:number};
export function betaVadSummary(probs:readonly number[],sampleCount:number):BetaVadSummary{
 const threshold=.55;let peak=0,highMs=0,longestMs=0,run=0;
 for(let i=0;i<probs.length;i++){const p=probs[i],ms=Math.min(512,Math.max(0,sampleCount-i*512))/16;
  if(!Number.isFinite(p)||p<0||p>1)throw Error("vad probability");peak=Math.max(peak,p);
  if(p>=threshold){highMs+=ms;run+=ms;longestMs=Math.max(longestMs,run);}else run=0;
 }
 return {model:"silero-v5",frames:probs.length,peak:Math.round(peak*1000)/1000,highMs:Math.round(highMs),longestMs:Math.round(longestMs),threshold};
}
export function betaVadSpeech(s:BetaVadSummary){return s.highMs>=256&&s.longestMs>=192;}
