"""Tach nguoi khoi nen tung khung (MODNet ONNX, Apache-2.0) -> video WebM VP9 co kenh alpha (chi giu nguoi).

Dung de dat chu "sau nguoi": nen video -> chu -> lop nguoi nay.
Dung: .venv/bin/python -I scripts/style/person_matte.py <video_vao> <webm_ra> [--fps 24] [--w 1080 --h 1920]
Model tai tu Hugging Face: Xenova/modnet (onnx/model.onnx).
"""
import argparse
import subprocess

import numpy as np
import onnxruntime as ort
from huggingface_hub import hf_hub_download

ap = argparse.ArgumentParser()
ap.add_argument("src")
ap.add_argument("out")
ap.add_argument("--fps", type=float, default=24)
ap.add_argument("--w", type=int, default=1080)
ap.add_argument("--h", type=int, default=1920)
ap.add_argument("--mw", type=int, default=288, help="chieu ngang dua vao model (boi so 32)")
ap.add_argument("--mh", type=int, default=512)
a = ap.parse_args()

sess = ort.InferenceSession(hf_hub_download("Xenova/modnet", "onnx/model.onnx"), providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name

W, H = a.w, a.h
dec = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-i", a.src, "-vf", f"fps={a.fps},scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
    stdout=subprocess.PIPE,
)
enc = subprocess.Popen(
    ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(a.fps), "-i", "-",
     "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "6M", "-deadline", "good", "-cpu-used", "4", "-row-mt", "1",
     "-auto-alt-ref", "0", a.out],
    stdin=subprocess.PIPE,
)

def resize(img, w, h):
    from PIL import Image
    return np.asarray(Image.fromarray(img).resize((w, h), Image.BILINEAR))

prev = None
n = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
    x = resize(rgb, a.mw, a.mh).astype(np.float32) / 255.0
    x = ((x - 0.5) / 0.5).transpose(2, 0, 1)[None]
    m = sess.run(None, {inp: x})[0][0, 0]
    m = resize((np.clip(m, 0, 1) * 255).astype(np.uint8), W, H).astype(np.float32)
    # lam muot theo thoi gian (giam rung mep), roi siet mep nhe
    m = m if prev is None else 0.6 * m + 0.4 * prev
    prev = m
    alpha = np.clip((m - 40) * (255 / 175), 0, 255).astype(np.uint8)
    enc.stdin.write(np.dstack([rgb, alpha]).tobytes())
    n += 1
    if n % 50 == 0:
        print("khung", n, flush=True)
enc.stdin.close()
enc.wait()
print("OK", n, "khung ->", a.out)
