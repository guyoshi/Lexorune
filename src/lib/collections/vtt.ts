// Minimal WebVTT reader for the cinema: cues with optional <v Speaker> voice tag.
export type Cue={start:number;end:number;speaker?:string;text:string};
const time=(s:string)=>{const p=s.trim().split(":").map(Number);return p.length===3?p[0]*3600+p[1]*60+p[2]:p[0]*60+p[1];};
export function parseVtt(source:string):Cue[]{
 const cues:Cue[]=[];
 for(const block of source.replace(/\r/g,"").split(/\n{2,}/)){
  const lines=block.split("\n"),at=lines.findIndex(x=>x.includes("-->"));
  if(at<0)continue;
  const [a,b]=lines[at].split("-->"),start=time(a),end=time(b.trim().split(/\s+/)[0]);
  let raw=lines.slice(at+1).join("\n").trim(),speaker:string|undefined;
  const voice=raw.match(/^<v(?:\.[^ >]*)?\s+([^>]+)>/);if(voice){speaker=voice[1].trim();raw=raw.slice(voice[0].length);}
  const text=raw.replace(/<\/?[^>]+>/g,"").trim();
  if(text&&Number.isFinite(start)&&Number.isFinite(end))cues.push({start,end,speaker,text});
 }
 return cues;
}
export const cueAt=(cues:readonly Cue[],t:number)=>cues.find(c=>t>=c.start&&t<c.end)??null;
