"""Do SFX co nghe ro tren giong: chenh lech nang luong >2,5 kHz (dB) giua ban tron va giong goc quanh tung moc.
Dung: python3 sfx_check.py <mix_hp.wav> <giong_hp.wav> <plan.json>"""
import json, sys, wave, array, math
def rd(p):
    w = wave.open(p); return array.array("h", w.readframes(w.getnframes()))
def pk(x, c):  # RMS lon nhat cua cua so 40 ms trong [-60, +260] ms
    b = 0
    for s in range(int((c - .06) * 48000), int((c + .26) * 48000), 960):
        seg = x[max(0, s):max(0, s) + 1920]
        if seg: b = max(b, math.sqrt(sum(v * v for v in seg) / len(seg)))
    return 20 * math.log10(max(b, 1))
m, v = rd(sys.argv[1]), rd(sys.argv[2])
for c in json.load(open(sys.argv[3]))["plan"]["cues"]:
    ts = [r["at"] for r in c["rows"]] if c["type"] == "the" else [next((w for w in c["big"] if w.get("v")), c["big"][0])["at"]] if c["type"] == "pd" else [c["at"]]
    for t in ts:
        a, b = pk(m, t / 1000), pk(v, t / 1000)
        print(f'{c["type"]:8} {t/1000:6.2f}s  tron {a:5.1f}  giong {b:5.1f}  +{a-b:4.1f} dB')
