"""Ghep token whisper.cpp (chay voi -dtw ... -ojf) thanh tu, moc thoi gian theo DTW (khop giong hon timestamp mac dinh).

Whisper mac dinh co the lech ~1-2 s (danh dau tu som hon giong that). DTW can theo attention -> lech ~<0.1 s.
Tao json:  cd whisper.cpp && ./build/bin/whisper-cli -m ggml-large-v3-turbo.bin -f <wav 16k tuyet doi> -l vi \
             -dtw large.v3.turbo -ojf -of <out tuyet doi khong duoi>
Dung:      python3 -I scripts/pipeline/dtw_words.py <out>.json <captions.json>
Ket qua:   [{text, startMs, endMs}] giong captions.json cua transcribe.mjs (text co dau cach dau tu).
"""
import json
import sys

LEAD_MS = 60  # t_dtw thuong roi vao giua am dau -> lui nhe de chu hien vua kip luc noi

src, dst = sys.argv[1], sys.argv[2]
# whisper.cpp co the cat 1 ky tu UTF-8 qua 2 token -> doc byte tho (latin-1), ghep token roi moi giai ma UTF-8
d = json.load(open(src, encoding="latin-1"))
words = []
for seg in d["transcription"]:
    for t in seg["tokens"]:
        txt = t["text"]
        if txt.startswith("[_") or not txt.strip():
            continue
        ms = int(t["t_dtw"]) * 10
        new_word = txt.startswith(" ") or not words
        if new_word and txt.strip() in {",", ".", "!", "?"} and words:  # dau cau dinh vao tu truoc
            new_word = False
        if new_word:
            words.append({"text": txt, "startMs": max(0, ms - LEAD_MS), "endMs": ms})
        else:
            words[-1]["text"] += txt
            words[-1]["endMs"] = ms
# ket thuc tu = luc tu sau bat dau (toi da +600 ms sau token cuoi)
for i, w in enumerate(words):
    nxt = words[i + 1]["startMs"] if i + 1 < len(words) else w["endMs"] + 400
    w["endMs"] = min(nxt, w["endMs"] + 600)
for w in words:
    w["text"] = w["text"].encode("latin-1").decode("utf-8", errors="replace")
json.dump(words, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(words), "tu ->", dst)
