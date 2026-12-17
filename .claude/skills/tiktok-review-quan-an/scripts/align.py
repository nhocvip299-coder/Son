# Căn thời gian từng từ của kịch bản theo khoảng lặng của giọng đọc (DP đơn điệu, không cần Whisper).
# python -I align.py <script.txt> <vo.mp3> <tempo> <out.json>
import json, re, subprocess, sys

txt_path, audio, tempo, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
text = open(txt_path, encoding="utf-8").read().strip()

r = subprocess.run(["ffmpeg", "-hide_banner", "-i", audio, "-af", "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"],
                   capture_output=True, text=True, encoding="utf-8", errors="ignore")
starts = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", r.stderr)]
ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", r.stderr)]
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audio],
                           capture_output=True, text=True).stdout)
pauses = [(s, e) for s, e in zip(starts, ends)]
# điểm đầu / cuối
t0 = pauses[0][1] if pauses and pauses[0][0] < 0.05 else 0.0
pauses = [p for p in pauses if p[0] > t0 + 0.05]
tend = pauses[-1][0] if pauses and pauses[-1][1] > dur - 0.05 else dur
pauses = [p for p in pauses if p[1] < tend - 0.05]
P = [(t0, t0)] + pauses + [(tend, tend)]
M = len(P)

def weight(w):
    core = re.sub(r"[^\w]", "", w)
    if core.isdigit():
        return {1: 1, 2: 2}.get(len(core), 3)
    return 1

words = text.split()
W = [weight(w) for w in words]
# cụm theo dấu câu
phr, cur = [], []
for i, w in enumerate(words):
    cur.append(i)
    if re.search(r"[.,!?:;]$", w):
        phr.append(cur); cur = []
if cur:
    phr.append(cur)
n = len(phr)
syl = [sum(W[i] for i in p) for p in phr]
speech_total = (tend - t0) - sum(e - s for s, e in pauses)
rate = speech_total / sum(syl)
pref = [0]
for s in syl:
    pref.append(pref[-1] + s)

INF = 1e18
# dp[i][k]: cụm 0..i-1 xong, kết thúc tại khoảng lặng k
dp = [[INF] * M for _ in range(n + 1)]
bk = [[None] * M for _ in range(n + 1)]
dp[0][0] = 0.0
for i in range(1, n + 1):
    for k in range(1, M):
        if i == n and k != M - 1:
            continue
        if i < n and k == M - 1:
            continue
        best = INF; arg = None
        for j in range(0, i):
            for kp in range(0, k):
                if dp[j][kp] >= INF:
                    continue
                a = P[kp][1]; b = P[k][0]
                if b <= a:
                    continue
                inner = sum(e - s for s, e in P[kp + 1:k])
                span = (b - a) - inner
                exp = (pref[i] - pref[j]) * rate
                c = ((span - exp) ** 2) / max(exp, 0.3) * 4
                c += 0.15 * (i - j - 1)          # gộp cụm (ranh giới dấu câu không có khoảng lặng)
                c += 0.25 * (k - kp - 1)         # khoảng lặng giữa cụm
                v = dp[j][kp] + c
                if v < best:
                    best, arg = v, (j, kp)
        dp[i][k] = best; bk[i][k] = arg
# truy vết
segs = []
i, k = n, M - 1
while i > 0:
    j, kp = bk[i][k]
    segs.append((j, i, kp, k)); i, k = j, kp
segs.reverse()
res = []
for j, i, kp, k in segs:
    idx = [x for p in phr[j:i] for x in p]
    # các vùng có giọng trong khoảng [P[kp].end, P[k].start]
    regs, c0 = [], P[kp][1]
    for s, e in P[kp + 1:k]:
        regs.append((c0, s)); c0 = e
    regs.append((c0, P[k][0]))
    L = sum(b - a for a, b in regs); tw = sum(W[x] for x in idx)

    def at(x):
        acc = 0
        for a, b in regs:
            if x <= acc + (b - a) + 1e-9:
                return a + (x - acc)
            acc += b - a
        return regs[-1][1]
    c = 0
    for x in idx:
        s = at(L * c / tw); c += W[x]; e = at(L * c / tw)
        res.append({"w": words[x], "s": round(s / tempo, 3), "e": round(e / tempo, 3),
                    "phrase_end": x in [p[-1] for p in phr]})
json.dump({"duration": dur / tempo, "words": res}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("words", len(res), "phrases", n, "groups", len(segs), "pauses", M - 2, "cost", round(dp[n][M - 1], 2))
