"""Prepare pinned, same-origin Pronunciada WASM assets. No learner data or runtime server.
The model is split for the Cloudflare Pages 25 MiB per-file limit."""
import hashlib, json, os, pathlib, shutil, subprocess, sys, tempfile, urllib.request, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
REV = "568fda17cd0064dc49fd4ded480e5dd7c002e3a0"
SHA = "b096f9a2c54b58a880e90b74bf75db7d4f27e513a7391f87c6e2eff82cd6bfa8"
SOURCE = "https://huggingface.co/kimitonatsu/pronunciada/resolve/" + REV + "/browser/pronunciada-browser.zip"
UPSTREAM = "https://raw.githubusercontent.com/moglearn/pronunciada/d2bbedcf558accab8f27c32e0585a1cff43315d1/"
PREFIX = "pronunciada-browser/"
CHUNK = 20 * 1024 * 1024
CACHE = ROOT / "node_modules/.cache/lexorune-pronunciada"
DEST = ROOT / "dist/pronunciada/v2"

def get(url, maximum):
    with urllib.request.urlopen(url, timeout=100) as response:
        data = response.read(maximum + 1)
    if len(data) > maximum:
        raise ValueError("download too large")
    return data

def prepare(smoke=False):
    from pronunciada.core import phones_for, reference_from_target
    from pronunciada import uncertain_word as UW, word_lang as WL
    CACHE.mkdir(parents=True, exist_ok=True)
    archive = CACHE / (REV + ".zip")
    if not archive.exists() or hashlib.sha256(archive.read_bytes()).hexdigest() != SHA:
        data = get(SOURCE, 120 * 1024 * 1024)
        if hashlib.sha256(data).hexdigest() != SHA:
            raise ValueError("upstream archive SHA256 mismatch")
        archive.write_bytes(data)
    if not (ROOT / "dist").is_dir():
        raise ValueError("build the app first")
    with tempfile.TemporaryDirectory(dir=ROOT / "dist") as temp:
        out = pathlib.Path(temp)
        def write(path, data):
            file = out / path
            file.parent.mkdir(parents=True, exist_ok=True)
            file.write_bytes(data)
        with zipfile.ZipFile(archive) as z:
            for name in ("pronunciada-wasm-main.js","pronunciada-wasm-main.wasm","pronunciada.js",
                         "models/pronunciada-en.bin","models/pronunciada-es.bin"):
                data = z.read(PREFIX + name)
                assert 0 < len(data) < 25 * 1024 * 1024
                write(name, data)
            model = z.read(PREFIX + "models/model.onnx")
            assert len(model) == 52323977
            parts = []
            for index, offset in enumerate(range(0, len(model), CHUNK)):
                name = "models/model-" + str(index) + ".bin"
                data = model[offset:offset+CHUNK]
                write(name, data)
                parts.append({"path":name,"size":len(data),"sha256":hashlib.sha256(data).hexdigest()})
            if smoke:
                for lang in ("en","es"):
                    for ext in (".wav",".target.json"):
                        name = "samples/" + lang + ext
                        write(name,z.read(PREFIX+name))
        references=json.loads(subprocess.check_output(["node","--experimental-strip-types","scripts/pronunciation-references.mjs"],cwd=ROOT,text=True))
        counts={}
        for lang,texts in references.items():
            targets={}
            skipped=0
            for text in texts:
                try:
                    t=phones_for(text,lang)
                    if not t.get("words"): raise ValueError("empty reference")
                    ref=reference_from_target(t,lang)
                    for w,u,o in zip(t["words"], UW.flags(ref), WL.oov_words(ref)):
                        w["uncertain"]=bool(u)
                        w["oov"]=bool(o)
                    targets[text]=t
                except Exception as exc:
                    skipped+=1
                    print("Skipping pronunciation reference",lang,repr(text),exc,flush=True)
            if not targets: raise ValueError("no references generated for "+lang)
            counts[lang]=len(targets)
            if skipped: print("Pronunciada skipped",lang,skipped,flush=True)
            write("targets/"+lang+".json",json.dumps(targets,ensure_ascii=False,separators=(",",":")).encode())
        for name,path in (("LICENSE.txt","LICENSE"),("NOTICE.txt","NOTICE"),("LEXICON-LICENSE.txt","pronunciada/data/lex/LICENSE.txt"),("LICENSING.md","docs/LICENSING.md")):
            write("licenses/"+name,get(UPSTREAM+path,1024*1024))
        write("licenses/README.txt",("Pronunciada (Moglearn), Apache-2.0; ZIPA by Zhu et al., CC BY 4.0, compressed upstream copy. Model archive SHA256 "+SHA+". Upstream https://github.com/moglearn/pronunciada; model https://huggingface.co/kimitonatsu/pronunciada; https://creativecommons.org/licenses/by/4.0/. Lexorune splits the model for delivery and generates fixed text references. See notices.").encode())
        manifest={"protocol":1,"revision":REV,"modelSize":len(model),"modelParts":parts,"counts":counts}
        write("manifest.json",json.dumps(manifest,separators=(",",":")).encode())
        if DEST.exists(): shutil.rmtree(DEST)
        DEST.parent.mkdir(parents=True,exist_ok=True)
        shutil.copytree(out,DEST)
    print("Pronunciada packaged:",counts,"model",len(model),"all assets",sum(f.stat().st_size for f in DEST.rglob("*") if f.is_file()),flush=True)

if __name__=="__main__":
    prepare("--smoke" in sys.argv)
