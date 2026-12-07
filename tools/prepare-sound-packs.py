"""One-off offline preparation of the two creator-selected sound packs.
The original uploaded tracks are never modified by this script.
Output only to a temporary directory, no network/credentials.
"""
import array, json, math, pathlib, subprocess, sys
root=pathlib.Path(__file__).resolve().parents[1]
src=root/"assets/sounds"
out=pathlib.Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
packs=[
 ("liecio-menu-button-pack-190040.mp3",[(0,.30,"ui-map-select"),(.30,.75,"ui-back"),(.75,None,"liecio-menu-button-pack-190040-unused-03-05")]),
 ("liecio-message-alert-190042.mp3",[(0,2.25,"liecio-message-alert-190042-unused-01"),(2.25,None,"skill-reward")])
]
for name,cuts in packs:
 f=src/name
 raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(f),"-f","s16le","-ac","1","-ar","44100","pipe:1"])
 pcm=array.array("h");pcm.frombytes(raw)
 if sys.byteorder!="little":pcm.byteswap()
 # 50 ms RMS bins expose attack and tail boundaries; no claims about subjective sound.
 bins=[]
 for i in range(0,len(pcm),2205):
  chunk=pcm[i:i+2205]
  rms=math.sqrt(sum(v*v for v in chunk)/max(1,len(chunk)))/32768
  bins.append(round(20*math.log10(max(rms,1e-8)),1))
 print("ENVELOPE "+name+" "+json.dumps({"seconds":len(pcm)/44100,"rms_50ms_dbfs":bins}),flush=True)
 for start,end,stem in cuts:
  target=out/(stem+".mp3")
  args=["ffmpeg","-hide_banner","-loglevel","error","-y","-i",str(f),"-ss",str(start)]
  if end is not None:args+=["-t",str(end-start)]
  args+=["-map_metadata","-1","-c:a","libmp3lame","-q:a","4",str(target)]
  subprocess.run(args,check=True)
  subprocess.run(["ffmpeg","-v","error","-i",str(target),"-f","null","-"],check=True)
  print("CUT "+stem+" "+str(start)+" "+str(end)+" bytes="+str(target.stat().st_size),flush=True)

# Re-run with runner-provided FFmpeg installation if missing.
