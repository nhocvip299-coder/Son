# Ghép chữ ĐÚNG của kịch bản với mốc thời gian từng từ của Whisper (chính xác hơn align.py).
#   python -I asr_to_words.py <kich-ban.txt> <asr.json {"words":[{w,s,e}]}> <tempo> <out words.json> <duration_giay>
import json, re, sys, difflib, unicodedata
txt, asr, tempo, out, dur = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4], float(sys.argv[5])
words = open(txt, encoding="utf-8").read().split()
A = json.load(open(asr, encoding="utf-8"))["words"]
NUM = {"1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm", "6": "sáu", "7": "bảy", "8": "tám", "9": "chín", "10": "mười"}
def norm(w):
    w = unicodedata.normalize("NFC", w.lower()); w = re.sub(r"[^\w]", "", w)
    return w.replace("tr", "ch")  # whisper hay nghe "trâu" -> "châu"
def expand(w):  # "600" -> ["sáu","trăm"]; "250" -> ["hai","trăm","rưỡi"]
    c = re.sub(r"[^\w]", "", w)
    if c.isdigit():
        n = int(c)
        if n < 11: return [NUM[str(n)]]
        if n % 100 == 0 and n < 1000: return [NUM[str(n // 100)], "trăm"]
        if n % 100 == 50 and n < 1000: return [NUM[str(n // 100)], "trăm", "rưỡi"]
    return [w]
At = []  # (token, s, e) sau khi tách số
for a in A:
    ex = expand(a["w"]); L = (a["e"] - a["s"]) / len(ex)
    for i, t in enumerate(ex): At.append((norm(t), a["s"] + i * L, a["s"] + (i + 1) * L))
S = [norm(w) for w in words]
sm = difflib.SequenceMatcher(a=S, b=[t[0] for t in At], autojunk=False)
T = [None] * len(words)
for blk in sm.get_opcodes():
    tag, i1, i2, j1, j2 = blk
    if tag == "equal":
        for k in range(i2 - i1): T[i1 + k] = At[j1 + k][1:]
    elif tag == "replace" and j2 > j1:  # chia đều khoảng thời gian của đoạn ASR
        s0, e0 = At[j1][1], At[j2 - 1][2]
        for k in range(i2 - i1):
            T[i1 + k] = (s0 + (e0 - s0) * k / (i2 - i1), s0 + (e0 - s0) * (k + 1) / (i2 - i1))
# từ chưa có mốc: nội suy giữa 2 từ có mốc
for i in range(len(T)):
    if T[i] is None:
        p = max([j for j in range(i) if T[j]], default=None); q = min([j for j in range(i + 1, len(T)) if T[j]], default=None)
        a = T[p][1] if p is not None else 0.0; b = T[q][0] if q is not None else dur
        T[i] = (a, b)
matched = sum(1 for b in sm.get_opcodes() if b[0] == "equal" for _ in range(b[2] - b[1]))
res = [{"w": w, "s": round(T[i][0] / tempo, 3), "e": round(T[i][1] / tempo, 3), "phrase_end": bool(re.search(r"[.,!?:;]$", w))} for i, w in enumerate(words)]
json.dump({"duration": dur / tempo, "words": res}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"tu {len(words)} khop {matched} ({100*matched/len(words):.0f}%)")
