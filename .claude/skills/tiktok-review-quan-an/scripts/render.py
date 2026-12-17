# Render video review bằng Remotion từ <du-an>/work/edl.json.
#   python -I render.py <thu-muc-du-an> setup          chép template Remotion + npm install (1 lần/dự án)
#   python -I render.py <thu-muc-du-an> prep  [v1 v2]   dựng nền (ffmpeg), giọng, words -> public + src/data.json
#   python -I render.py <thu-muc-du-an> stills [v1 v2]  ảnh ghép các mốc chữ -> kiem-tra/ (để người dùng duyệt)
#   python -I render.py <thu-muc-du-an> final [v1 v2]   render 1080p60, chuẩn âm -14 LUFS, bản xem nhanh <30MB, thumbnail
import json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = os.path.join(os.path.dirname(HERE), "remotion-template")
proj = os.path.abspath(sys.argv[1]); mode = sys.argv[2]
W = os.path.join(proj, "work"); R = os.path.join(proj, "remotion"); PUB = os.path.join(R, "public")
E = json.load(open(os.path.join(W, "edl.json"), encoding="utf-8"))
keys = sys.argv[3:] or list(E["videos"].keys())
NPX = shutil.which("npx") or "npx"


def run(cmd, **kw):
    print(">", " ".join(map(str, cmd))[:160], flush=True)
    r = subprocess.run(cmd, **kw)
    if r.returncode != 0:
        sys.exit(f"LOI: {cmd[0]} thoat {r.returncode}")


def peak(f):
    r = subprocess.run(["ffmpeg", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True, errors="ignore")
    return float(re.search(r"max_volume: ([-0-9.]+)", r.stderr).group(1))


def gain(name, rel=-22):  # hệ số để SFX đạt đỉnh rel dBFS
    return 10 ** ((rel - peak(os.path.join(PUB, "sfx", name))) / 20)


if mode == "setup":
    shutil.copytree(TPL, R, dirs_exist_ok=True)
    run(["npm", "install", "--no-audit", "--no-fund"], cwd=R, shell=os.name == "nt")
    sys.exit(0)

if mode == "prep":
    for k in keys:
        V = E["videos"][k]; n = k[-1]
        run([sys.executable, "-I", os.path.join(HERE, "build_bg.py"), proj, k])
        run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(W, V["vo"]), "-af", f"atempo={V.get('tempo', 1.0)}", "-ar", "48000",
             os.path.join(PUB, f"vo{n}.wav")])
        shutil.copy(os.path.join(W, V["words"]), os.path.join(PUB, f"words{n}.json"))
    MAP = {"zoomPunch": "pop-whoosh", "popBounce": "bubble-pop", "slideMask": "short-sweep", "typewriter": "type-click"}
    # SFX phải NGHE RÕ trên giọng: bản "sáng" (tăng treble) + gain theo năng lượng cao tần của giọng tại từng mốc
    import numpy as np
    BR = os.path.join(PUB, "sfx", "bright"); os.makedirs(BR, exist_ok=True)
    TARGET = float(os.environ.get("SFX_TARGET_DB", "-2"))   # SFX - giọng (dải >4 kHz), dB
    CAP = float(os.environ.get("SFX_PEAK_DB", "-4"))        # trần đỉnh SFX, dBFS

    def hp(args):
        r = subprocess.run(["ffmpeg", "-v", "error", *args, "-af", "highpass=f=4000,highpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                           capture_output=True)
        return np.frombuffer(r.stdout, dtype=np.float32)

    def bright(name):
        out_ = os.path.join(BR, name)
        if not os.path.exists(out_):
            run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(PUB, "sfx", name), "-af", "highshelf=f=3500:g=8,alimiter=limit=0.95", out_])
        return "sfx/bright/" + name

    def rms_db(x): return 20 * np.log10(np.sqrt((x.astype(np.float64) ** 2).mean()) + 1e-9)

    def loud_gain(file, at, voice, base_rel):
        x = hp(["-i", os.path.join(PUB, file)]); e = np.convolve(x ** 2, np.ones(800) / 800, "same")
        on = int(np.argmax(e > e.max() * 0.1)); x = x[on:on + 4800]       # 0.3 s từ lúc SFX bắt đầu kêu
        i = int(at * 16000) + on; y = voice[i:i + len(x)]
        g = gain(file[4:], base_rel)
        if len(y) and len(x):
            need = TARGET - (rms_db(x) + 20 * np.log10(g) - rms_db(y))
            if need > 0: g *= 10 ** (need / 20)
        return round(min(g, gain(file[4:], CAP)), 3)
    out = {}
    for k, V in E["videos"].items():
        n = k[-1]; wf = os.path.join(PUB, f"words{n}.json")
        if not os.path.exists(wf):
            continue
        Wd = json.load(open(wf, encoding="utf-8"))
        voice = hp(["-i", os.path.join(PUB, f"vo{n}.wav"), "-i", os.path.join(PUB, f"bg{n}.mp4"), "-filter_complex", "[0:a][1:a]amix=inputs=2:normalize=0"]) \
            if os.path.exists(os.path.join(PUB, f"bg{n}.mp4")) else np.zeros(1, np.float32)
        sfx, badges = [], []
        LEAD = {"short-sweep.wav": 0.25}  # đỉnh sweep đến muộn -> kêu sớm hơn
        def add(at, name, rel=-16):
            at = max(0.0, at - LEAD.get(name, 0))
            if any(abs(x["at"] - at) < 0.35 and "correct-tone" not in name for x in sfx):
                return  # 2 SFX dồn nhau -> bỏ bớt
            f = bright(name); sfx.append({"at": round(at, 3), "file": f, "volume": loud_gain(f, at, voice, rel)})
        for s in V["segments"]:
            if s.get("speed", 1) != 1:
                badges.append({"from": s["t"][0], "to": s["t"][1], "speed": s["speed"]})
                add(s["t"][0], "short-sweep.wav")  # đỉnh sweep rơi đúng lúc vào cảnh tua
        for t in V["titles"]:
            add(t["at"], MAP[t["effect"]] + ".wav")
            if re.search(r"\d+K", t["text"]):  # giá tiền -> tiếng "ting"
                add(t["at"] + 0.15, "correct-tone.wav", -18)
        d = {"duration": V["segments"][-1]["t"][1], "bg": f"bg{n}.mp4", "vo": f"vo{n}.wav", "titles": V["titles"], "badges": badges,
             "words": [{"w": w["w"], "s": w["s"], "e": w["e"], "phrase_end": w["phrase_end"]} for w in Wd["words"]], "sfx": sfx}
        d["accent"] = sorted({w for t in V["titles"] for m in re.findall(r"\*([^*]+)\*", t["text"]) for w in m.split()})
        if V.get("thumb"):
            d["thumb"] = {"bg": f"bg{n}.mp4", "zoom": 1.0, **V["thumb"]}
        out["V" + n] = d
    json.dump(out, open(os.path.join(R, "src", "data.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("OK data.json:", list(out))
    sys.exit(0)

KT = os.path.join(proj, "kiem-tra"); os.makedirs(KT, exist_ok=True)
for k in keys:
    V = E["videos"][k]; n = k[-1]; comp = "V" + n
    if mode == "stills":
        frames = [round((t["at"] + 0.45) * 60) for t in V["titles"]]
        ins = []
        for fr in frames:
            p = os.path.join(R, "stills", f"{k}_{fr}.png")
            run([NPX, "remotion", "still", "src/index.ts", os.environ.get("COMP") or comp, p, f"--frame={fr}", "--scale=0.33"], cwd=R, shell=os.name == "nt")
            ins += ["-i", p]
        cols = 6; m = len(frames)
        layout = "|".join(f"{'+'.join(['w0']*(i%cols)) or '0'}_{'+'.join(['h0']*(i//cols)) or '0'}" for i in range(m))
        run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", f"xstack=inputs={m}:layout={layout}:fill=black" if m > 1 else "null",
             os.path.join(KT, f"video-{n}-cac-moc-chu.jpg")])
    elif mode == "final":
        # bản thường (V) + bản chạy chữ từng chữ (W) — WBW=0 để bỏ bản W
        for c, suf, kt in [(comp, "", f"xem-nhanh-video-{n}.mp4"), ("W" + n, "-chu-tung-chu", f"xem-nhanh-video-{n}-chu-tung-chu.mp4")]:
            if suf and os.environ.get("WBW") == "0":
                continue
            raw = os.path.join(R, "out", f"{c}.mp4"); os.makedirs(os.path.dirname(raw), exist_ok=True)
            run([NPX, "remotion", "render", "src/index.ts", c, raw, "--codec=h264", "--crf=16", "--x264-preset=medium",
                 "--audio-codec=aac", "--audio-bitrate=320k", "--concurrency=" + os.environ.get("CONC", "50%")], cwd=R, shell=os.name == "nt")
            final = os.path.join(proj, V["out"] + suf + ".mp4")
            run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
                 "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final])
            run(["ffmpeg", "-v", "error", "-y", "-i", final, "-vf", "fps=30", "-c:v", "libx264", "-b:v", "3400k", "-maxrate", "3800k",
                 "-bufsize", "7M", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", os.path.join(KT, kt)])
        if V.get("thumb"):
            run([NPX, "remotion", "still", "src/index.ts", "T" + n, os.path.join(proj, V["out"] + "-thumbnail.jpg"),
                 "--image-format=jpeg", "--jpeg-quality=92"], cwd=R, shell=os.name == "nt")
        print("OK", final)
