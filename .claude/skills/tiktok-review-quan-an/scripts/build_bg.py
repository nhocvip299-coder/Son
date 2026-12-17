# Dựng nền hình (cắt cảnh, zoom chậm, tua x3) từ edl.json bằng ffmpeg -> <du-an>/remotion/public/bgN.mp4
# Chữ, phụ đề, giọng đọc, SFX do Remotion lo (xem render.py).
#   python -I build_bg.py <thu-muc-du-an> v1        (REBUILD=1 để dựng lại các đoạn đã cache)
import json, os, subprocess, sys

proj, key = os.path.abspath(sys.argv[1]), sys.argv[2]
E = json.load(open(os.path.join(proj, "work", "edl.json"), encoding="utf-8"))
V = E["videos"][key]
SRC = E["src"]
FPS = 60
tmp = os.path.join(proj, "work", "tmp_" + key)
os.makedirs(tmp, exist_ok=True)


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    if r.returncode != 0:
        print(" ".join(cmd)); print(r.stderr[-3000:]); sys.exit(1)


seglist = []
for i, s in enumerate(V["segments"]):
    t0, t1 = s["t"]
    d = t1 - t0
    nfr = round(t1 * FPS) - round(t0 * FPS)
    sp = s.get("speed", 1)
    out = os.path.join(tmp, f"s{i:02d}.mov")
    seglist.append(out)
    if os.path.exists(out) and not os.environ.get("REBUILD"):
        continue
    z0, z1 = s.get("zoom", [1.0, 1.0])
    vf = [f"setpts=(PTS-STARTPTS)/{sp}", f"fps={FPS}"]
    if z1 != z0 or z0 != 1.0:
        vf += ["scale=2160:3840:flags=bicubic",
               f"zoompan=z='{z0}+({z1}-{z0})*on/{max(nfr-1,1)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1920:fps={FPS}"]
    else:
        vf += ["scale=1080:1920:flags=lanczos"]
    vf += ["unsharp=5:5:0.35", "format=yuv420p"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", str(s["a"]), "-t", f"{d*sp+0.5:.3f}", "-i", os.path.join(SRC, s["clip"])]
    if sp != 1:  # tua nhanh: tắt tiếng gốc
        cmd += ["-f", "lavfi", "-t", f"{d:.3f}", "-i", "anullsrc=r=48000:cl=stereo"]
    cmd += ["-vf", ",".join(vf), "-frames:v", str(nfr)]
    if sp == 1:  # tiếng gốc giữ nhỏ (không khí quán)
        af = f"atrim=0:{d},asetpts=PTS-STARTPTS,aresample=48000,volume=0.18,afade=t=in:d=0.05,afade=t=out:st={max(d-0.08,0)}:d=0.08,apad"
        cmd += ["-map", "0:v:0", "-map", "0:a:0", "-af", af, "-t", f"{nfr/FPS:.4f}"]
    else:
        cmd += ["-map", "0:v:0", "-map", "1:a:0", "-t", f"{nfr/FPS:.4f}"]
    cmd += ["-c:v", "libx264", "-preset", "medium", "-crf", "14", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", out]
    run(cmd)
    print("canh", i + 1, s["clip"], f"{t0}-{t1}", "x%s" % sp, flush=True)

lst = os.path.join(tmp, "list.txt")
with open(lst, "w", encoding="utf-8") as f:
    for p in seglist:
        f.write("file '%s'\n" % p.replace("\\", "/"))
pub = os.path.join(proj, "remotion", "public")
os.makedirs(pub, exist_ok=True)
run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
     "-movflags", "+faststart", os.path.join(pub, f"bg{key[-1]}.mp4")])

# timeline để người dùng duyệt
def mmss(t): return "%d:%04.1f" % (int(t // 60), t % 60)
total = V["segments"][-1]["t"][1]
tl = [f"VIDEO {key[-1]} — tổng {mmss(total)} — 1080x1920 60fps", "", "CẢNH:"]
for i, s in enumerate(V["segments"]):
    sp = s.get("speed", 1); z = s.get("zoom")
    tl.append(f"{i+1:2d}. {mmss(s['t'][0])}–{mmss(s['t'][1])}  {'x%d' % sp if sp != 1 else '1x'}  {s['clip']} từ {s['a']}s  "
              f"{('zoom %.2f→%.2f' % tuple(z)) if z else ''}  {s.get('note','')}")
tl += ["", "CHỮ HIỆU ỨNG (vàng = *...*):"]
for t in V["titles"]:
    tl.append(f"  {mmss(t['at'])}–{mmss(t['at']+t['dur'])}  {t['effect']:<10} {t['text'].replace('|', ' / ')}")
os.makedirs(os.path.join(proj, "kiem-tra"), exist_ok=True)
open(os.path.join(proj, "kiem-tra", f"timeline-video-{key[-1]}.txt"), "w", encoding="utf-8").write("\n".join(tl) + "\n")
print("OK nen", key)
