"""Tong hop bo SFX rieng cho mau "Vang dem" (khong dung am whoosh/pop pho thong).

Hai bo:
  A "anh-vang": am co cao do (Re truong) — piano ni, chuong celesta, sub mem, vang reverb.
  B "chat-lieu": foley that — giay truot, con dau dong, but tick, go marimba.
Ra: public/sfx/vd-<bo>-<ten>.wav (48 kHz, stereo 16-bit).
Dung: .venv/bin/python scripts/style/sfx_kit_vang.py
"""
import wave
from pathlib import Path

import numpy as np

SR = 48000
OUT = Path(__file__).resolve().parents[2] / "public" / "sfx"
rng = np.random.default_rng(7)

# Re truong (D major) — tan so cac not dung chung
NOTE = {"D2": 73.42, "A2": 110.0, "D3": 146.83, "A3": 220.0, "D4": 293.66, "F#4": 369.99, "A4": 440.0,
        "D5": 587.33, "E5": 659.25, "F#5": 739.99, "A5": 880.0, "B5": 987.77, "D6": 1174.66, "F#6": 1479.98}


def t(sec):
    return np.arange(int(SR * sec)) / SR


def lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i, v in enumerate(x):  # don gian, du nhanh cho am ngan
        s = (1 - a) * v + a * s
        y[i] = s
    return y


def lp_fast(x, fc):
    # loc thong thap bac 2 qua FFT (khong pha), dung cho tin hieu dai
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4) ** 0.5, len(x))


def bp(x, lo, hi):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) ** 0.5 / (1 + (f / hi) ** 4) ** 0.5
    return np.fft.irfft(X * g, len(x))


def env(n, att, dec, hold=0.0):
    tt = np.arange(n) / SR
    a = np.clip(tt / max(att, 1e-4), 0, 1)
    d = np.where(tt < att + hold, 1.0, np.exp(-(tt - att - hold) / dec))
    return a * d


def pad(x, sec):
    n = int(SR * sec)
    return np.pad(x, (0, max(0, n - len(x))))[:n] if x.ndim == 1 else x


def reverb_ir(sec, dec, bright, seed):
    r = np.random.default_rng(seed)
    n = int(SR * sec)
    tt = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-tt / dec)
    ir = lp_fast(ir, bright)
    ir[: int(SR * 0.012)] *= np.linspace(0, 1, int(SR * 0.012))  # pre-delay mem
    return ir / np.sqrt(np.sum(ir**2))


IR_L = reverb_ir(2.6, 0.55, 6500, 1)
IR_R = reverb_ir(2.6, 0.55, 6500, 2)


def conv(x, ir):
    n = len(x) + len(ir) - 1
    N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:n]


def stereo_verb(x, wet, width=1.0):
    L = conv(x, IR_L)
    R = conv(x, IR_R)
    d = np.pad(x, (0, len(L) - len(x)))
    return np.stack([d + wet * L, d + wet * (R * width + L * (1 - width))])


# ---------- nguon am ----------
def felt_piano(f, dur=2.2, vel=1.0):
    tt = t(dur)
    y = np.zeros_like(tt)
    for k, amp in enumerate([1, 0.55, 0.28, 0.16, 0.09, 0.05], start=1):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)  # hoi lech nhu day dan
        y += amp * np.sin(2 * np.pi * fk * tt + rng.uniform(0, 6)) * np.exp(-tt * (1.1 + 0.9 * k))
    ham = lp(rng.standard_normal(int(SR * 0.02)), 1800) * 0.25  # tieng bua ni
    y[: len(ham)] += ham * np.linspace(1, 0, len(ham))
    return y * env(len(tt), 0.004, 9) * vel


def celesta(f, dur=1.8, vel=1.0):
    tt = t(dur)
    y = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 2.6)
    y += 0.35 * np.sin(2 * np.pi * f * 2.0 * tt) * np.exp(-tt * 5)
    y += 0.18 * np.sin(2 * np.pi * f * 4.07 * tt) * np.exp(-tt * 9)  # sac kim loai nhe
    y += 0.08 * np.sin(2 * np.pi * f * 6.3 * tt) * np.exp(-tt * 16)
    return y * env(len(tt), 0.002, 9) * vel


def marimba(f, dur=0.9, vel=1.0):
    tt = t(dur)
    y = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7)
    y += 0.4 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt * 22)  # boi am go
    y += 0.12 * np.sin(2 * np.pi * f * 9.2 * tt) * np.exp(-tt * 45)
    clk = bp(rng.standard_normal(int(SR * 0.008)), 1500, 6000) * 0.3
    y[: len(clk)] += clk
    return y * env(len(tt), 0.001, 9) * vel


def sub_drop(f0=70, f1=42, dur=0.9):
    tt = t(dur)
    f = f1 + (f0 - f1) * np.exp(-tt * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(len(tt), 0.006, 0.28)


def air_swell(dur=0.45, lo=1500, hi=9000):
    # khi mem dang len (khong phai whoosh): nhieu loc bang, ket thuc dot ngot dung diem cham
    n = int(SR * dur)
    x = bp(rng.standard_normal(n), lo, hi)
    shape = (np.arange(n) / n) ** 2.4
    return x * shape * 0.5


def paper_slide(dur=0.32):
    n = int(SR * dur)
    x = rng.standard_normal(n)
    grain = (rng.random(n) < 0.02) * rng.standard_normal(n) * 3  # soi giay
    x = bp(x + grain, 900, 7000)
    sh = np.sin(np.pi * np.arange(n) / n) ** 1.5
    return x * sh * 0.35


def stamp(dur=0.6):
    # con dau: cham go-cao su (than tram) + giay dap (dai cao ngan)
    n = int(SR * dur)
    tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 28) * 0.9
    body += np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 40) * 0.4
    thump = lp_fast(rng.standard_normal(n), 700) * np.exp(-tt * 45) * 1.2
    slap = bp(rng.standard_normal(n), 1800, 8000) * np.exp(-tt * 90) * 0.6
    return body + thump + slap


def pen_check(dur=0.28):
    # hai net but: ngan xuong, dai len
    n = int(SR * dur)
    y = np.zeros(n)
    for s0, ln, g in [(0.0, 0.05, 0.6), (0.07, 0.14, 0.9)]:
        a, m = int(SR * s0), int(SR * ln)
        seg = bp(rng.standard_normal(m), 2500, 9000) * np.sin(np.pi * np.arange(m) / m) * g
        y[a : a + m] += seg
    return y * 0.55


def tick(dur=0.06):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    return bp(rng.standard_normal(n), 2000, 9000) * np.exp(-tt * 140) * 0.8


# ---------- ghep ----------
def place(base_len, parts):
    y = np.zeros(int(SR * base_len))
    for off, sig, g in parts:
        a = int(SR * off)
        m = min(len(sig), len(y) - a)
        if m > 0:
            y[a : a + m] += sig[:m] * g
    return y


def norm(st, peak_db=-3.0):
    pk = np.max(np.abs(st)) + 1e-9
    return st / pk * 10 ** (peak_db / 20)


def fade_tail(st, ms=80):
    n = int(SR * ms / 1000)
    st[:, -n:] *= np.linspace(1, 0, n)
    return st


def write(name, st):
    OUT.mkdir(parents=True, exist_ok=True)
    st = fade_tail(norm(st))
    data = (np.clip(st.T, -1, 1) * 32767).astype("<i2")
    with wave.open(str(OUT / f"vd-{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print("ghi", name, f"{st.shape[1] / SR:.2f}s")


def chord(fn, notes, dur, vel=1.0, spread=0.012):
    return place(dur, [(i * spread, fn(NOTE[n], dur, vel), 1.0) for i, n in enumerate(notes)])


# Diem cham (hit) cua moi am dat o 0s; rieng am co "dang len" thi diem cham o PRE giay — Remotion dich som tuong ung.
PRE = 0.40


def kit_a():
    # tu lon sau nguoi: sub mem + piano ni hop am Re-La
    write("a-word", stereo_verb(place(2.6, [(0, sub_drop(62, 40, 0.8), 0.55), (0.0, chord(felt_piano, ["D3", "A3", "D4", "F#4"], 2.5, 0.8), 0.7)]), 0.35))
    # tu khoa dong chu: mot not celesta (3 bien the cao do, xoay vong)
    for i, n in enumerate(["A5", "F#5", "D6"], start=1):
        write(f"a-key{i}", stereo_verb(celesta(NOTE[n], 1.6, 0.8), 0.45))
    # the toan man: khi dang len (PRE) -> sub + hop am tram
    card = place(PRE + 2.8, [(0, air_swell(PRE, 2000, 10000), 0.5), (PRE, sub_drop(70, 38, 1.1), 0.9),
                              (PRE, chord(felt_piano, ["D2", "A2", "D3", "F#4", "A4"], 2.7, 1.0), 0.85), (PRE, celesta(NOTE["D6"], 1.8), 0.25)])
    write("a-card", stereo_verb(card, 0.4))
    # duong cong: net ve (khi nhe) + chuong theo nut 1-2-3 (Re-Fa#-La)
    for i, n in enumerate(["D5", "F#5", "A5"], start=1):
        node = place(PRE + 2.0, [(0, air_swell(PRE, 3000, 11000), 0.28), (PRE, celesta(NOTE[n], 1.9), 1.0), (PRE + 0.09, celesta(NOTE[n] * 2, 1.4), 0.3)])
        write(f"a-node{i}", stereo_verb(node, 0.5))
    # danh sach: tick + not marimba di len theo hang
    for i, n in enumerate(["D5", "E5", "F#5", "A5"], start=1):
        write(f"a-row{i}", stereo_verb(place(1.0, [(0, tick(), 0.7), (0.005, celesta(NOTE[n], 0.9, 0.7), 0.8)]), 0.3))
    # vong % : hop am rai len
    arp = place(2.4, [(k * 0.07, celesta(NOTE[n], 1.8), 0.8) for k, n in enumerate(["D5", "F#5", "A5", "D6", "F#6"])])
    write("a-ring", stereo_verb(arp, 0.5))


def kit_b():
    write("b-word", stereo_verb(place(1.6, [(0, sub_drop(60, 42, 0.6), 0.6), (0, marimba(NOTE["D3"], 1.2), 0.8), (0, marimba(NOTE["A3"], 1.0), 0.5)]), 0.25))
    for i, n in enumerate(["A4", "F#4", "D5"], start=1):
        write(f"b-key{i}", stereo_verb(place(0.9, [(0, marimba(NOTE[n], 0.8, 0.8), 1.0)]), 0.2))
    write("b-card", stereo_verb(place(PRE + 1.4, [(0, paper_slide(PRE + 0.02), 1.0), (PRE, stamp(), 1.0), (PRE, sub_drop(64, 40, 0.8), 0.5)]), 0.22))
    for i, n in enumerate(["D4", "F#4", "A4"], start=1):
        write(f"b-node{i}", stereo_verb(place(PRE + 1.2, [(0, paper_slide(PRE), 0.6), (PRE, marimba(NOTE[n], 1.0), 1.0), (PRE, marimba(NOTE[n] * 2, 0.7), 0.35)]), 0.22))
    for i in range(1, 5):
        write(f"b-row{i}", stereo_verb(place(0.6, [(0, pen_check(), 1.0)]), 0.12))
    arp = place(1.8, [(k * 0.06, marimba(NOTE[n], 0.9), 0.8) for k, n in enumerate(["D4", "F#4", "A4", "D5", "F#5"])])
    write("b-ring", stereo_verb(arp, 0.25))


# ---------- bo C: "UI cong nghe" (theo mau TikTok tham khao: glitch, granular, short/dreamy whoosh, Enter, tick, pluck) ----------
def grains(dur, n_grains, lo, hi, shape="up", seed=3):
    r = np.random.default_rng(seed)
    n = int(SR * dur)
    y = np.zeros(n)
    for _ in range(n_grains):
        u = r.random() ** (0.5 if shape == "up" else 2.0)  # mat do tang dan ve cuoi (up) hoac giam (down)
        a = int(u * (n - SR * 0.02))
        gl = int(SR * r.uniform(0.004, 0.014))
        f = r.uniform(lo, hi)
        tt = np.arange(gl) / SR
        g = np.sin(2 * np.pi * f * tt) * np.hanning(gl) * r.uniform(0.3, 1.0)
        y[a : a + gl] += g
    return y


def short_whoosh(dur=0.22, lo=200, hi=3000):
    n = int(SR * dur)
    x = bp(rng.standard_normal(n), lo, hi)
    tt = np.arange(n) / n
    return x * np.sin(np.pi * tt**0.7) ** 2


def dreamy_whoosh(dur=0.7):
    n = int(SR * dur)
    x = bp(rng.standard_normal(n), 2500, 12000)
    tt = np.arange(n) / n
    sh = np.where(tt < 0.55, (tt / 0.55) ** 2, np.exp(-(tt - 0.55) * 9))
    shimmer = sum(np.sin(2 * np.pi * f * np.arange(n) / SR) for f in (NOTE["D6"], NOTE["A5"] * 2)) * 0.04
    return (x * 0.5 + shimmer) * sh


def glitch(dur=0.16):
    n = int(SR * dur)
    y = np.zeros(n)
    pos = 0
    while pos < n:  # cac manh lap cat vun (stutter) + nhieu bitcrush
        ln = int(SR * rng.uniform(0.008, 0.03))
        seg = bp(rng.standard_normal(ln), 1500, 14000) if rng.random() < 0.6 else np.sign(np.sin(2 * np.pi * rng.uniform(180, 900) * np.arange(ln) / SR)) * 0.5
        seg = np.round(seg * 6) / 6
        y[pos : pos + ln] += seg[: n - pos] * rng.uniform(0.3, 1)
        pos += ln + int(SR * rng.uniform(0, 0.01))
    return y * 0.6


def key_enter(dur=0.25):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    clk = bp(rng.standard_normal(n), 2500, 9000) * np.exp(-tt * 260)
    clk2 = np.roll(bp(rng.standard_normal(n), 1800, 7000) * np.exp(-tt * 300), int(SR * 0.035)) * 0.6
    body = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 45) * 0.7 + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 22) * 0.5
    return clk + clk2 + body


def ui_tick(f=1600, dur=0.08):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    chirp = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.8 * np.exp(-tt * 120))) / SR) * np.exp(-tt * 70)
    clk = bp(rng.standard_normal(n), 3000, 10000) * np.exp(-tt * 400) * 0.6
    return chirp * 0.8 + clk


def pluck(f, dur=0.9):
    # Karplus-Strong (tieng "jug" gay day)
    n = int(SR * dur)
    p = int(SR / f)
    buf = rng.uniform(-1, 1, p)
    y = np.empty(n)
    for i in range(n):
        v = buf[i % p]
        y[i] = v
        buf[i % p] = 0.5 * (v + buf[(i + 1) % p]) * 0.996
    return y * env(n, 0.001, 0.35)


def sparkle(dur=0.6):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    y = np.zeros(n)
    for k, f in enumerate([3150, 7700, 8400, 5300]):
        y += np.sin(2 * np.pi * f * tt) * np.exp(-tt * (6 + 3 * k)) * (1 + 0.5 * np.sin(2 * np.pi * 22 * tt)) * 0.3
    return y


def pop(f0=480, ratio=2.7, dur=0.16):
    # "pop" cuoi mau tham khao: nhat no + not vut len ~500->1300 Hz trong ~60 ms + tram ~70 Hz
    n = int(SR * dur)
    tt = np.arange(n) / SR
    f = f0 * ratio ** np.clip(tt / 0.06, 0, 1)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 38)
    low = np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 30) * 0.8
    clk = bp(rng.standard_normal(n), 800, 9000) * np.exp(-tt * 600) * 0.5
    return tone + low + clk


def kit_c():
    write("c-word", stereo_verb(place(PRE + 1.0, [(0.0, grains(PRE, 70, 1200, 9000, "up"), 0.55), (PRE - 0.12, short_whoosh(0.2, 150, 2500), 0.9),
                                                   (PRE, sub_drop(80, 45, 0.4), 0.7), (PRE, grains(0.35, 25, 2000, 8000, "down", 9), 0.3)]), 0.18))
    for i, f in enumerate([1500, 1800, 2200], start=1):
        write(f"c-key{i}", stereo_verb(place(0.4, [(0, ui_tick(f), 1.0)]), 0.12))
    write("c-card", stereo_verb(place(PRE + 1.2, [(PRE - 0.18, glitch(0.16), 0.8), (PRE - 0.05, short_whoosh(0.12, 400, 6000), 0.5),
                                                   (PRE, key_enter(), 1.0), (PRE, sub_drop(75, 40, 0.6), 0.8), (PRE + 0.02, dreamy_whoosh(0.8), 0.45)]), 0.2))
    for i, n in enumerate(["D4", "F#4", "A4"], start=1):
        write(f"c-node{i}", stereo_verb(place(PRE + 1.2, [(0, dreamy_whoosh(PRE + 0.1), 0.7), (PRE, pluck(NOTE[n]), 0.9), (PRE, ui_tick(2000), 0.35)]), 0.22))
    for i, f0 in enumerate([440, 480, 520, 570], start=1):  # moi dong mot tieng pop, cao dan
        write(f"c-row{i}", stereo_verb(place(0.5, [(0, pop(f0), 1.0)]), 0.08))
    write("c-ring", stereo_verb(place(1.2, [(k * 0.055, ui_tick(1700 + 120 * k, 0.05), 0.6) for k in range(5)] + [(0.3, sparkle(), 1.0)]), 0.25))


if __name__ == "__main__":
    import sys

    kits = sys.argv[1:] or ["a", "b", "c"]
    for k in kits:
        {"a": kit_a, "b": kit_b, "c": kit_c}[k]()
