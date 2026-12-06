"""Tach nguoi khoi nen cho cac tieu de "behind" (chu dat SAU LUNG nguoi, kieu CapCut).
Voi moi tieu de co "behind": true trong plan.json: lay tung frame dau ra -> frame nguon (theo segments/speed),
chay MediaPipe selfie_multiclass (models/selfie_multiclass_256x256.tflite), xuat video VP9 co alpha
public/<thu-muc-nguon>/fg/t<i>.webm (chi giu pixel nguoi) va ghi "fg" vao tieu de trong plan.json + plan-wbw.json.
ReviewEdit dat lop nay LEN TREN chu -> chu nam sau nguoi.
Dung: .venv/bin/python -I scripts/review/person_matte.py projects/<du-an> [source-goc1080 path tuong doi public/]
"""
import json, subprocess, sys
from pathlib import Path
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import BaseOptions, vision

proj = Path(sys.argv[1])
plan = json.loads((proj / "plan.json").read_text())
src_rel = sys.argv[2] if len(sys.argv) > 2 else plan["source"].replace("source.mp4", "source-goc1080.mp4")
src = Path("public") / src_rel
fps = plan.get("fps", 60) if isinstance(plan.get("fps"), int) else 60
W, H = 1080, 1920

segs, t = [], 0.0
for s in plan["segments"]:
    d = (s["srcEndMs"] - s["srcStartMs"]) / s["speed"]
    segs.append((t, t + d, s)); t += d

def src_ms(out_ms):
    for a, b, s in segs:
        if a <= out_ms < b:
            return s["srcStartMs"] + (out_ms - a) * s["speed"]
    return None

seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
    base_options=BaseOptions(model_asset_path="models/selfie_multiclass_256x256.tflite"),
    running_mode=vision.RunningMode.IMAGE, output_category_mask=True))

cap = cv2.VideoCapture(str(src))
outdir = Path("public") / Path(src_rel).parent / "fg"
outdir.mkdir(parents=True, exist_ok=True)
for i, ti in enumerate(plan["titles"]):
    if not ti.get("behind"):
        continue
    n = round(ti["durationMs"] / 1000 * fps)
    f0 = round(ti["startMs"] / 1000 * fps)
    out = outdir / f"t{i}.webm"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                            "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-deadline", "good", "-cpu-used", "4", "-auto-alt-ref", "0", str(out)],
                           stdin=subprocess.PIPE)
    prev = None
    for k in range(n):
        ms = src_ms((f0 + k) / fps * 1000)
        if ms is None:
            frame = np.zeros((H, W, 3), np.uint8); m = np.zeros((H, W), np.float32)
        else:
            cap.set(cv2.CAP_PROP_POS_MSEC, ms); ok, frame = cap.read()
            if not ok:
                frame = np.zeros((H, W, 3), np.uint8); m = np.zeros((H, W), np.float32)
            else:
                rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
                r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb))
                cm = r.category_mask.numpy_view()
                m = (cm > 0).astype(np.float32)  # 0 = nen; 1..5 = toc/da/mat/quan ao/phu kien
                m = cv2.resize(m, (W, H), interpolation=cv2.INTER_LINEAR)
                m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
                m = cv2.GaussianBlur(m, (0, 0), 3)  # mem vien
        if prev is not None:
            m = 0.6 * m + 0.4 * prev  # chong nhap nhay
        prev = m
        a = np.clip(m * 255, 0, 255).astype(np.uint8)
        enc.stdin.write(np.dstack([frame, a]).tobytes())
    enc.stdin.close(); enc.wait()
    ti["fg"] = str((Path(src_rel).parent / "fg" / f"t{i}.webm").as_posix())
    print("fg", i, ti["text"], n, "frames ->", out)

for name in ("plan.json", "plan-wbw.json"):
    p = proj / name
    d = json.loads(p.read_text())
    for a, b in zip(d["titles"], plan["titles"]):
        if "fg" in b:
            a["fg"] = b["fg"]
    p.write_text(json.dumps(d, ensure_ascii=False, indent=1))
