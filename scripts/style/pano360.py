"""Dung clip chuyen dong camera tu anh 360 (equirectangular) -> mp4 doc 1080x1920.

Phep chieu tong quat: tam chieu dat sau tam cau mot doan d.
  d = 0  -> phoi canh thuong (rectilinear, nhu ong kinh may anh)
  d = 1  -> stereographic ("hanh tinh nho" khi nhin thang xuong)
Noi suy d theo thoi gian -> hieu ung hanh tinh nho mo ra thanh canh thuong.

Dung: .venv/bin/python -I scripts/style/pano360.py <anh-360.jpg> <spec.json> <out-dir>
spec.json: {"fps":60,"w":1080,"h":1920,"clips":[{"name":"a","dur":3.8,"keys":[
   {"t":0,"yaw":0,"pitch":-90,"h":2.4,"d":1}, {"t":2.6,"yaw":40,"pitch":-25,"h":0.9,"d":0}, ...]}]}
  yaw/pitch: do; h = nua chieu cao mat phang anh (phoi canh thuong: h = tan(vfov/2)).
"""
import json, math, os, subprocess, sys
import cv2
import numpy as np


def ease(u):
    return 0.5 - 0.5 * math.cos(math.pi * min(1, max(0, u)))


def at(keys, t):
    if t <= keys[0]["t"]:
        return dict(keys[0])
    for a, b in zip(keys, keys[1:]):
        if t <= b["t"]:
            u = ease((t - a["t"]) / (b["t"] - a["t"]))
            return {k: a[k] + (b[k] - a[k]) * u for k in ("yaw", "pitch", "h", "d")}
    return dict(keys[-1])


def maps(W, H, PW, PH, yaw, pitch, h, d):
    ys, xs = np.mgrid[0:H, 0:W].astype(np.float32)
    s = 2 * h / H
    x = (xs - W / 2 + 0.5) * s
    y = -(ys - H / 2 + 0.5) * s
    # tia tu C=(0,0,-d) qua diem (x,y,1) cat mat cau don vi (nghiem xa)
    vx, vy, vz = x, y, np.full_like(x, 1 + d)
    vv = vx * vx + vy * vy + vz * vz
    cv = -d * vz
    disc = np.maximum(cv * cv - vv * (d * d - 1), 0)
    t = (-cv + np.sqrt(disc)) / vv
    px, py, pz = t * vx, t * vy, -d + t * vz
    # xoay: pitch quanh truc x, roi yaw quanh truc y
    cp, sp = math.cos(math.radians(pitch)), math.sin(math.radians(pitch))
    py2 = py * cp + pz * sp
    pz2 = -py * sp + pz * cp
    cy, sy = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    px3 = px * cy + pz2 * sy
    pz3 = -px * sy + pz2 * cy
    lon = np.arctan2(px3, pz3)
    lat = np.arcsin(np.clip(py2, -1, 1))
    mx = ((lon / (2 * np.pi) + 0.5) * PW) % PW
    my = (0.5 - lat / np.pi) * PH
    return mx.astype(np.float32), np.clip(my, 0, PH - 1).astype(np.float32)


def main():
    src, spec_path, out_dir = sys.argv[1:4]
    spec = json.load(open(spec_path))
    fps, W, H = spec.get("fps", 60), spec.get("w", 1080), spec.get("h", 1920)
    full = cv2.imread(src, cv2.IMREAD_COLOR)
    levels = [full]
    while levels[-1].shape[1] > 2048:
        levels.append(cv2.pyrDown(levels[-1]))
    os.makedirs(out_dir, exist_ok=True)
    only = set(sys.argv[4:])
    for clip in spec["clips"]:
        if only and clip["name"] not in only:
            continue
        out = os.path.join(out_dir, clip["name"] + ".mp4")
        n = round(clip["dur"] * fps)
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                               "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
        for i in range(n):
            k = at(clip["keys"], i / fps)
            # chon muc anh: moi pixel ra ~ bao nhieu pixel anh 360 (tranh rang cua khi nhin goc rong)
            ppd_out = H / (2 * math.degrees(math.atan(k["h"])) * (1 + k["d"]))
            img = levels[0]
            for lv in levels:
                if lv.shape[1] / 360 >= ppd_out * 1.2:
                    img = lv
            PH, PW = img.shape[:2]
            mx, my = maps(W, H, PW, PH, k["yaw"], k["pitch"], k["h"], k["d"])
            frame = cv2.remap(img, mx, my, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
            ff.stdin.write(frame.tobytes())
        ff.stdin.close()
        ff.wait()
        print("OK", out, n, "frames")


if __name__ == "__main__":
    main()
