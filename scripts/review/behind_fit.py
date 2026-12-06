"""Sau person_matte.py: chon do cao cho chu "behind" de chu khong bi nguoi che mat.
Do do phu cua nguoi (alpha trung binh trong khung chu) o cac do cao; chon do cao dau tien phu < 5%,
neu khong co thi do cao phu it nhat (< 30%); neu nguoi chiem gan het khung (can canh) -> bo behind, dat chu duoi cam (y=1120).
Dung: .venv/bin/python -I scripts/review/behind_fit.py projects/<du-an>
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

proj = Path(sys.argv[1])
plan = json.loads((proj / "plan.json").read_text())
YS = (620, 520, 430, 350, 270)
choice = {}
for i, t in enumerate(plan["titles"]):
    if not t.get("fg"):
        continue
    raw = subprocess.run(["ffmpeg", "-v", "error", "-c:v", "libvpx-vp9", "-i", "public/" + t["fg"], "-vf", "alphaextract,scale=270:480", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    m = (np.frombuffer(raw, np.uint8).reshape(-1, 480, 270) / 255.0).mean(0)
    cov = {y: float(m[int((y - 110) / 4):int((y + 110) / 4), 25:245].mean()) for y in YS}
    ok = [y for y in YS if cov[y] < 0.05]
    if ok:
        choice[i] = ("behind", ok[0])
    else:
        y = min(YS, key=lambda y: cov[y])
        choice[i] = ("behind", y) if cov[y] < 0.3 else ("front", 1120)
    print(i, t["text"][:28], {y: round(c, 2) for y, c in cov.items()}, "->", choice[i])
for name in ("plan.json", "plan-wbw.json"):
    p = proj / name
    d = json.loads(p.read_text())
    for i, (mode, y) in choice.items():
        d["titles"][i]["y"] = y
        if mode == "front":
            d["titles"][i]["behind"] = False
            d["titles"][i].pop("fg", None)
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
