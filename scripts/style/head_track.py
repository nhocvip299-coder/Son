"""Do vi tri dau nguoi theo thoi gian (MODNet ONNX) -> JSON [{ms,x,y,r}] toa do khung 1080x1920.

Dung cho hieu ung bam dau khi KHONG tach nen (tia sang sau dau, vong quanh dau).
Dung: .venv/bin/python -I scripts/style/head_track.py <video> <out.json> [--fps 10]
"""
import argparse
import json
import subprocess

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--fps", type=float, default=10)
ap.add_argument("--mw", type=int, default=576)
ap.add_argument("--mh", type=int, default=1024)
a = ap.parse_args()

sess = ort.InferenceSession(hf_hub_download("Xenova/modnet", "onnx/model.onnx"), providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
W, H = a.mw, a.mh
SX, SY = 1080 / W, 1920 / H
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.src, "-vf", f"fps={a.fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
out, n = [], 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    x = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32) / 255.0
    m = sess.run(None, {inp: ((x - 0.5) / 0.5).transpose(2, 0, 1)[None]})[0][0, 0] > 0.5
    # chi lay khoi nguoi cham dat: do tu hang thap nhat len, bam dai cot quanh tam (bo vet sang nham tren nha/cay)
    rows = np.where(m.sum(1) > 1)[0]
    ms = round(n * 1000 / a.fps)
    if len(rows) > 20:
        bot = rows.max()
        cx = float(np.median(np.where(m[bot - 3 : bot + 1])[1]))
        half = W * 0.12
        top, gap, y = bot, 0, bot
        while y > 0 and gap < 4:
            lo, hi = int(max(0, cx - half)), int(min(W, cx + half))
            cols = np.where(m[y, lo:hi])[0]
            if len(cols):
                top, gap = y, 0
                cx = 0.8 * cx + 0.2 * (lo + float(np.median(cols)))
                half = max(W * 0.04, min(W * 0.2, (cols.max() - cols.min()) * 0.9 + 6))
            else:
                gap += 1
            y -= 1
        hh = max(6, int((bot - top) * 0.13))  # dau ~ 1/7.5 chieu cao nguoi
        lo, hi = int(max(0, cx - W * 0.08)), int(min(W, cx + W * 0.08))
        ys, xs = np.where(m[top : top + hh, lo:hi])
        hx = lo + float(np.median(xs)) if len(xs) else cx
        out.append({"ms": ms, "x": round(hx * SX), "y": round((top + hh / 2) * SY), "r": round(hh / 2 * SY * 1.15)})
    n += 1
dec.wait()
# lam muot (trung binh truot 5 mau)
for k in ("x", "y", "r"):
    v = np.array([o[k] for o in out], float)
    s = np.convolve(np.pad(v, 2, mode="edge"), np.ones(5) / 5, "valid")
    for o, z in zip(out, s):
        o[k] = round(float(z))
json.dump(out, open(a.out, "w"))
print("OK", len(out), "mau ->", a.out)
