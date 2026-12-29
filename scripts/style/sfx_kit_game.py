"""Bo SFX "D – game/reward": tu tong hop lai 10 am theo so do (cao do, nhip, dai tan) cua mau TikTok
@vietanh.videoeditor "10 sound effects – phan 2". KHONG cat am thanh goc (co am ban quyen: Iron Man, Epidemic Sound).
  click woosh reward blast chan riser coin levelup unlock choir  ->  public/sfx/vd-d-<ten>.wav (48 kHz stereo)
Dung: python3 scripts/style/sfx_kit_game.py [wav mau 48 kHz stereo de do lai duong bao]   (can numpy)
"""
import sys
import wave
from pathlib import Path
import numpy as np

SR = 48000
OUT = Path(__file__).resolve().parents[2] / "public" / "sfx"
T = lambda s: np.arange(int(SR * s)) / SR
rng = np.random.default_rng(11)
SEMI = dict(zip("C C# D D# E F F# G G# A A# B".split(), range(12)))
hz = lambda n: 440 * 2 ** ((SEMI[n[:-1]] + 12 * (int(n[-1]) + 1) - 69) / 12)

def band(x, lo, hi, o=4):
    X, f = np.fft.rfft(x), np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (lo / np.maximum(f, 1)) ** o) / np.sqrt(1 + (f / hi) ** o), len(x))
def noise(s, lo, hi):
    y = band(rng.standard_normal(int(SR * s)), lo, hi)
    return y / np.abs(y).max()
def dec(s, a, d):
    t = T(s); return np.clip(t / a, 0, 1) * np.exp(-np.maximum(t - a, 0) / d)
def mix(dur, *parts):
    y = np.zeros(int(SR * dur))
    for at, x in parts:
        i = int(at * SR); x = x[: len(y) - i]; y[i : i + len(x)] += x
    return y
def verb(x, wet, d=0.5, hi=8000, tail=1.2, lo=150):
    n = len(x) + int(SR * tail); out = []
    for s in (1, 2):
        r = np.random.default_rng(s); m = int(SR * d * 4)
        ir = band(r.standard_normal(m), lo, hi) * np.exp(-np.arange(m) / SR / d); ir /= np.sqrt((ir**2).sum())
        N = 1 << (n + m).bit_length()
        out.append(np.pad(x, (0, n - len(x))) + wet * np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:n])
    return np.stack(out)
def sweep(f0, f1, s, c=1.0):
    u = (T(s) / s) ** c; return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** u) / SR)
def bell(n, s, d, bright=1.0):
    """chuong kinh: am co ban + boi + hoi kim loai"""
    f = hz(n) if isinstance(n, str) else n; t = T(s)
    y = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t / (d * q)) for k, a, q in ((1, 1, 1), (2, 0.38 * bright, 0.7), (3, 0.14 * bright, 0.45), (5.09, 0.12 * bright, 0.3)))
    return y * np.clip(t / 0.002, 0, 1)
# ---- "match EQ" theo thoi gian: nan am tu tong hop theo duong bao nang luong (1/6 quang tam x thoi gian) da do tu mau.
# File sfx_kit_game_env.npz chi chua duong bao da lam min (khong chua am thanh). Tao lai: them tham so <wav mau>.
SEG = dict(click=(.05, .36), woosh=(.45, 1.2), reward=(1.255, 1.9), blast=(1.97, 2.72), chan=(2.84, 4.4), riser=(4.42, 5.17), coin=(5.32, 6.42), levelup=(6.44, 8.13), unlock=(8.175, 9.98), choir=(9.99, 12.93))
ENV = Path(__file__).with_name("sfx_kit_game_env.npz")
NB = 62
CF = 25 * 2 ** (np.arange(NB) / 6)
def win(name): return (512, 64) if name == "click" else (2048, 256)
def stft(x, n, h):
    x = np.pad(x, (n, n + (-len(x)) % h)); w = np.hanning(n + 1)[:n]
    return np.array([np.fft.rfft(x[i : i + n] * w) for i in range(0, len(x) - n + 1, h)])
def istft(S, n, h, L):
    w = np.hanning(n + 1)[:n]; y = np.zeros(len(S) * h + n); d = np.zeros_like(y)
    for i, X in enumerate(S):
        y[i * h : i * h + n] += np.fft.irfft(X, n) * w; d[i * h : i * h + n] += w * w
    return (y / np.maximum(d, 0.05))[n : n + L]
def wmat(n):
    f = np.fft.rfftfreq(n, 1 / SR); W = np.maximum(0, 1 - np.abs(np.log2(np.maximum(f, 12) / CF[:, None])) * 6)
    for i in np.where(W.sum(1) == 0)[0]: W[i, np.argmin(np.abs(f - CF[i]))] = 1
    return W / W.sum(1, keepdims=True), f
def envl(x, name):
    n, h = win(name); W, _ = wmat(n); return np.sqrt(np.abs(stft(x, n, h)) ** 2 @ W.T)
if len(sys.argv) > 1:
    with wave.open(sys.argv[1]) as w: R = np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, w.getnchannels()).T / 32768
    np.savez_compressed(ENV, **{k: np.stack([envl(c[int(a * SR) : int(b * SR)], k) for c in R]).astype("f2") for k, (a, b) in SEG.items()})
TARGET = np.load(ENV)
def match(y, name):
    n, h = win(name); W, f = wmat(n); a, b = SEG[name]; L = int(b * SR) - int(a * SR); out = []
    for ch in (0, 1):
        x = np.pad(y[ch], (0, max(0, L - len(y[ch]))))[:L]
        x = x / np.abs(x).max() + 2e-3 * np.random.default_rng(5 + ch).standard_normal(L)  # nen nhieu nhe de moi dai deu co chat lieu
        tgt = TARGET[name][ch].astype(float)
        for _ in range(3):
            S = stft(x, n, h); e = np.sqrt(np.abs(S) ** 2 @ W.T); m = min(len(e), len(tgt))
            g = np.clip(tgt[:m] / (e[:m] + 1e-5), 0, 60)
            G = np.array([np.interp(np.log2(np.maximum(f, 12)), np.log2(CF), r) for r in g])
            x = istft(S[:m] * G, n, h, L)
        out.append(x)
    return np.stack(out)
def loud(y):
    """do to tuc thoi lon nhat (cua so 200 ms, loc gan giong tai nghe/loa dien thoai: 200 Hz tro len)"""
    m = band(y.mean(0), 200, 12000); k = int(0.2 * SR); m = np.pad(m, (0, max(0, k - len(m))))
    c = np.cumsum(np.r_[0, m**2]); return 10 * np.log10(((c[k:] - c[:-k]) / k).max() + 1e-12)
def save(name, y, peak=0.95, fade=0.03):
    y = np.atleast_2d(y); y = np.repeat(y, 2, 0) if len(y) == 1 else y
    y = match(y, name)
    g = min(10 ** ((-15 - loud(y)) / 20), 2.2 * peak / np.abs(y).max())  # cung do to; dinh vuot thi go mem
    y = y * g; y = np.where(np.abs(y) > 0.6, np.sign(y) * (0.6 + 0.35 * np.tanh((np.abs(y) - 0.6) / 0.35)), y)
    n = int(SR * fade); y[:, -n:] *= np.linspace(1, 0, n)
    with wave.open(str(OUT / f"vd-d-{name}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y.T * 32767).astype("<i2").tobytes())
    print(name, round(y.shape[1] / SR, 2), "s, do to", round(loud(y), 1))

# 1. MOUSE CLICK: nhan + nha, cach 105 ms
def tick(f, g): return g * (2.2 * noise(0.03, 2500, 14000) * dec(0.03, 0.0004, 0.0035) + 0.8 * np.sin(2 * np.pi * f * T(0.03)) * dec(0.03, 0.0005, 0.005) + 0.4 * np.sin(2 * np.pi * 420 * T(0.03)) * dec(0.03, 0.001, 0.006))
save("click", mix(0.2, (0, tick(1350, 0.75)), (0.105, tick(1750, 1))), fade=0.02)
# 2. WOOSH: nang, tram, dinh tai 0,17 s
s = 0.75; t = T(s); e = np.exp(-(((t - 0.17) / np.where(t < 0.17, 0.07, 0.17)) ** 2))
save("woosh", np.stack([e * (1.0 * noise(s, 25, 95) + 0.62 * noise(s, 120, 700)) + e**2 * 0.4 * noise(s, 700, 7000) for _ in (0, 1)]))
# 3. REWARD: hai nhip Do6-Mi6-Sol6-Do7
chord = lambda ns, s, d: sum(a * np.sin(2 * np.pi * hz(n) * T(s)) for n, a in ns) * dec(s, 0.003, d)
save("reward", verb(mix(0.75, (0, 0.8 * chord([("C6", 0.3), ("E6", 0.35), ("G6", 0.5), ("C7", 1)], 0.1, 0.09)), (0.1, chord([("C6", 0.35), ("G6", 0.65), ("C7", 1)], 0.62, 0.15)), (0, 0.22 * noise(0.05, 6000, 14000) * dec(0.05, 0.001, 0.012)), (0.1, 0.22 * noise(0.05, 6000, 14000) * dec(0.05, 0.001, 0.012))), 0.1, 0.18, tail=0.25))
# 4. ENERGY BLAST: phat no + dien tich nap len 1230->1330 / 2460->2660 Hz
save("blast", verb(mix(0.7, (0, noise(0.25, 70, 9000) * dec(0.25, 0.002, 0.035)), (0, 0.7 * noise(0.6, 5000, 14000) * dec(0.6, 0.002, 0.12)), (0, 0.8 * sweep(150, 52, 0.4, 0.5) * dec(0.4, 0.003, 0.12)), (0.06, (0.22 * sweep(2400, 2700, 0.55) + 0.13 * sweep(1200, 1350, 0.55)) * dec(0.55, 0.04, 0.4)), (0.05, 0.14 * noise(0.6, 180, 3500) * dec(0.6, 0.02, 0.3)), (0.38, 0.3 * sweep(300, 420, 0.2) * dec(0.2, 0.05, 0.06))), 0.18, 0.2, tail=0.3))
# 5. CHAN: cu danh dan nhac kich tinh, vang dai
hit = sum(a * np.sign(np.sin(2 * np.pi * hz(n) * 2 ** (c / 1200) * T(1.2) + c)) for n, a in (("C2", 0.8), ("G2", 1), ("C3", 0.7), ("G3", 0.6), ("C4", 0.75), ("C5", 0.45), ("D#5", 0.12)) for c in (-9, 0, 8))
hit = band(hit / 8, 30, 1500, 3) * dec(1.2, 0.008, 0.9)
save("chan", verb(mix(1.3, (0, hit), (0, 0.9 * sweep(120, 48, 0.6, 0.5) * dec(0.6, 0.003, 0.2)), (0, 1.1 * noise(1.2, 900, 12000) * dec(1.2, 0.001, 0.16))), 0.55, 0.42, 6000, 0.9, 60))
# 6. BASS RISER: 0,74 s, dinh o cuoi file roi ngat
s = 0.74; u = T(s) / s
save("riser", (0.55 * np.sin(2 * np.pi * 339 * T(s)) * (0.75 + 0.25 * np.sin(2 * np.pi * 8.5 * T(s))) + 0.28 * np.sin(2 * np.pi * 895 * T(s)) * u + 0.2 * np.sin(2 * np.pi * 1658 * T(s)) * u**2 + 0.45 * np.sin(2 * np.pi * 4060 * T(s)) * u**4) * u**0.7 + 0.55 * noise(s, 25, 75) * u**2 + 0.5 * noise(s, 3000, 12000) * u**5, fade=0.012)
# 7. COIN: Sol5 -> Re6 cach 65 ms
sq = lambda n, s, d: (np.sin(2 * np.pi * hz(n) * T(s)) + 0.12 * np.sin(6 * np.pi * hz(n) * T(s)) + 0.16 * np.sin(2 * np.pi * hz(n) * 5.09 * T(s))) * dec(s, 0.002, d)
save("coin", verb(mix(1.1, (0, sq("G5", 1.0, 0.16)), (0.065, 0.95 * sq("D6", 1.0, 0.26)), (0, 1.0 * noise(0.5, 5000, 15000) * dec(0.5, 0.001, 0.09)), (0.065, 0.8 * noise(0.5, 5000, 15000) * dec(0.5, 0.001, 0.16))), 0.12, 0.25, tail=0.3))
# 8/9. LEVEL UP, UNLOCK SKILL: cu tram tut xuong + chuoi not leo len + hop am ngan
def climb(notes, step, hold, sub, dur):
    p = [(0, 0.75 * sweep(sub, 36, 0.6, 0.35) * dec(0.6, 0.004, 0.22)), (0, 1.1 * noise(0.9, 5000, 15000) * dec(0.9, 0.001, 0.22))]
    p += [(i * step, (0.62 + 0.05 * i) * bell(n, dur - i * step, 0.2)) for i, n in enumerate(notes)]
    p += [((len(notes) - 1) * step, 0.3 * bell(n, dur - (len(notes) - 1) * step, 0.55, 1.4)) for n in hold]
    p += [(k * 0.05, 0.16 * bell(rng.uniform(5500, 9500), 0.3, 0.07)) for k in range(4, 18)]
    return mix(dur, *p)
save("levelup", verb(climb("C4 G4 B4 D5 E5 G5 C6 D6 F#6".split(), 0.06, "G4 G5 D6 F#6 C7".split(), 200, 1.45), 0.22, 0.4, 12000, 0.35))
save("unlock", verb(climb("A4 E5 G#5 B5 C#6 E6 A6 B6".split(), 0.06, "A4 E5 C#6 A6 B6".split(), 210, 1.5), 0.22, 0.45, 12000, 0.4))
# 10. WIN CHOIR: hop xuong "aa" Re truong, dang len 1,2 s roi tan
s = 3.0; t = T(s); e = np.interp(t, [0, 0.35, 1.0, 1.45, 2.1, 3.0], [0.02, 0.32, 0.85, 1, 0.45, 0]); L = []
for ch in (0, 1):
    y = np.zeros_like(t)
    for n, a in (("A4", 0.45), ("D5", 0.65), ("F#5", 1), ("A5", 0.6), ("D6", 0.4), ("E6", 0.22), ("F#6", 0.18)):
        for v in range(5):  # 5 giong moi not: lech cao do, rung khac pha
            f = hz(n) * 2 ** (rng.normal(0, 9) / 1200) * (1 + 0.0045 * np.sin(2 * np.pi * rng.uniform(4.6, 6) * t + rng.uniform(0, 6)))
            p = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 6)
            y += a * sum(np.sin(k * p) / k**1.6 for k in (1, 2, 3, 4))
    y = band(y, 380, 4500) + 1.2 * band(y, 700, 1250, 6)  # formant "a"
    L.append((y / np.abs(y).max() + 0.05 * noise(s, 5000, 12000)) * e)
w = [verb(x, 0.4, 0.6, 7000, 0.4)[i] for i, x in enumerate(L)]
save("choir", np.stack(w), fade=0.4)
