"""Lap ke hoach dung Happy Home Pho Hien -> plan.json (ban thuong) + plan-chay-chu.json.
Truc thoi gian = thoi gian video goc (khong cat bo doan nao). Chay: python3 -I build_plan.py"""
import json, os, copy
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
words = json.load(open(os.path.join(ROOT, "work/happyhome-pho-hien/words-raw.json")))

# Sua loi nhan dang theo chi so tu (da doi chieu voi loi noi)
FIX = {36: "Happy Home", 122: "Happy Home", 208: "Happy Home", 104: "sưu", 143: "sưu", 117: "Nằm",
       172: "uất", 195: "dãy", 221: "ở", 246: "sàn", 258: "trệt", 308: "nối", 312: "Hưng Yên",
       359: "ninh", 467: "pickleball", 501: "4,5", 504: "10", 214: "hecta", 248: "233m²", 256: "70m²"}
for i in (10, 74, 126, 304, 347, 391, 451):
    FIX[i] = "Vinhomes"
for i, t in FIX.items():
    words[i]["text"] = t
json.dump(words, open(os.path.join(HERE, "words.json"), "w"), ensure_ascii=False, indent=0)

END = 136600
# Punch-in luan phien tai dau moi cau (tu viet hoa)
cuts = [0] + [w["startMs"] - 60 for i, w in enumerate(words) if i and w["text"][:1].isupper() and w["text"] not in ("Happy", "Happy Home", "Vinhomes", "Phố", "Hiến", "Thịnh", "Vượng", "Thương", "Cảng", "Hưng Yên", "Sơn", "Học", "An")]
cuts = sorted(set(c for c in cuts if c >= 0))
merged = [0]
for c in cuts[1:]:
    if c - merged[-1] >= 2200:
        merged.append(c)
segments = []
for k, a in enumerate(merged):
    b = merged[k + 1] if k + 1 < len(merged) else END
    segments.append({"srcStartMs": a, "srcEndMs": b, "zoom": 1 if k % 2 == 0 else 1.12})

FLY = "inputs/hh/flycam.mp4"
def pan(src, a, b, f=0.3, t=0.7, note=None, zoom=None):
    d = {"src": f"inputs/hh/{src}.jpg", "kind": "pan", "startMs": a, "durationMs": b - a, "from": f, "to": t, "note": note or src}
    if zoom: d["zoom"] = zoom
    return d
def fit(src, a, b, note=None):
    return {"src": f"inputs/hh/{src}.jpg", "kind": "fit", "startMs": a, "durationMs": b - a, "cy": 680, "note": note or src}
def p360(name, a, b, note):  # clip dung tu anh 360 Kuula (scripts/style/pano360.py)
    return {"src": f"inputs/hh/360/{name}.mp4", "kind": "video", "startMs": a, "durationMs": b - a, "srcStartMs": 0, "zoom": [1.0, 1.0], "note": note}
def tt(a, b, s, note):  # phim 3D dien hoa (TikTok, 854x480 ngang) -> khung ngang tren nen mo
    return {"src": "inputs/hh/tt3d.mp4", "kind": "videofit", "startMs": a, "durationMs": b - a, "srcStartMs": s, "cy": 680, "zoom": [1.0, 1.04], "note": note}
def td(a, b, s, note):  # flycam TIEN DO 11/2026 (TikTok romanproperty, 1920x1080 ngang) -> khung ngang tren nen mo
    return {"src": "inputs/hh/tiendo.mp4", "kind": "videofit", "startMs": a, "durationMs": b - a, "srcStartMs": s, "cy": 680, "zoom": [1.0, 1.05], "note": note}
def ph(a, b, s, note):  # video Pho Hien phuc dung (Facebook Hoang Cuong, cat bo vien den -> 1080x608 ngang)
    return {"src": "inputs/hh/phohien.mp4", "kind": "videofit", "startMs": a, "durationMs": b - a, "srcStartMs": s, "cy": 680, "zoom": [1.0, 1.06], "note": note}
def fly(a, b, s, note):
    return {"src": FLY, "kind": "video", "startMs": a, "durationMs": b - a, "srcStartMs": s, "zoom": [1.0, 1.08], "note": note}

broll = [
    # [NGUOI DUNG 12/2026] CHI tram khi: khong co hinh nguoi (camera chia xuong duong / khung lech) hoac dang doc kich ban (gaze.json).
    # Doan nguoi noi tu nhien (1:20 tro di) giu mat.
    p360("mo-dau", 11400, 15200, "360 hanh tinh nho mo ra"),                       # 0:11-0:28 khong co nguoi
    {"src": "", "kind": "scene", "name": "hhVoucher", "startMs": 15200, "durationMs": 11300,
     "cues": {"what": 1.0, "pay": 4.3, "rest": 6.6, "deadline": 7.6, "stamp": 9.9}, "note": "giai thich voucher 30% (3 nhip)"},
    tt(26500, 30100, 1000, "3D: 303 can phat sang"),                             # 0:26-0:54 khung lech / mat khuat
    p360("dai-du-an", 30100, 33600, "360 ranh gioi du an"),
    td(33600, 35300, 26500, "tien do: cong truong lien ke"),          # "khoi cong 12/2025" -> tien do thuc te 11/2026
    td(35300, 37100, 45200, "tien do: toa nha dang len"),
    fit("sk-9", 37100, 40700, "bo suu tap"),
    # [NGUOI DUNG 12/2026] doan ke Pho Hien: video Pho Hien that (tu lieu phuc dung) cho song dong
    ph(40700, 42800, 5000, "Pho Hien: song nuoc tu tren cao"),          # nguoi xua co cau / thu nhat Kinh Ky
    ph(42800, 44200, 400, "Pho Hien: tieu de Pho Hien Hung Yen"),       # thu nhi Pho Hien
    ph(44200, 47000, 8500, "Pho Hien: thuong cang thuyen buom"),        # thuong cang sam uat bac nhat Dang Ngoai
    ph(47000, 48800, 28400, "Pho Hien: pho den long"),                  # tinh than giao thuong
    ph(48800, 50600, 31600, "Pho Hien: pho dem"),                       # duoc danh thuc tren manh dat nay
    tt(50600, 53900, 92500, "3D: day shophouse"),
    # 53.9-62.3 lo mat (canh dep)
    fit("sk-17", 62300, 65300, "4 tang"),                                          # 1:02-1:20 doc kich ban (mat nhin xuong, khung cat nua mat)
    fit("sk-20", 65300, 69300, "233m2"),
    tt(69300, 70800, 83000, "3D: cua hang tang tret"),
    tt(70800, 73500, 86600, "3D: van phong"),
    tt(73500, 76300, 24600, "3D: ban cong phong khach"),
    fit("sk-16", 76300, 80300, "an cu + kinh doanh"),
]

def big(t, a, b):
    return {"text": t, "startMs": a, "durationMs": b - a}
bigNumbers = [
    big("THANH TOÁN 30%", 20900, 22600), big("CHỈ TRONG THÁNG 12", 24400, 26400),
    big("KHỞI CÔNG 12/2025", 35200, 37000), big("RA MẮT 18/11", 39300, 40700),
    big("31 HA", 55800, 57400), big("4.400 CĂN NOXH", 57500, 59500), big("303 CĂN LIỀN KỀ", 60600, 62300),
    big("4 TẦNG", 63600, 65300), big("SÀN 233 M²", 65400, 67400), big("ĐẤT 70 M²", 67700, 69300),
    big("10.000+ CƯ DÂN", 110400, 112400), big("4,5 – 10 TỶ", 131400, 133400),
]

# Chu hieu ung: preset CapCut "Kobe Text" (skill text-presets-bds)
F = {"cx": 540, "cy": 1200, "width": 800}
def it(p, a, d, texts, note, fitw=800):
    return {"preset": f"Kobe Text {p:02d}", "startMs": a, "durationMs": d, "texts": texts, "fit": dict(F, width=fitw), "note": note}
items = [
    it(9, 4400, 2400, {"Tiết kiệm": "Voucher", "50 TRIỆU": "30%", "50 Triệu": "30%"}, "voucher"),
]
items[0]["fit"]["cy"] = 1400
items[0]["extraSfx"] = "shine"  # SFX goc bi giong noi lan -> them lop sang  # ha xuong vung nguc: khong de chu de len mat nguoi noi (canh can mat 0-7s)
items += [
    it(1, 9300, 2100, {"Bất động sản": "Happy Home", "Đáng sống": "Phố Hiến"}, "ten du an"),
    it(25, 27600, 2500, {"Phù Hợp": "303 căn", "với mọi khách hàng": "nhà phố thương mại"}, "303 can"),
    it(31, 41700, 2500, {"Hãy nắm bắt": "Thứ nhất", "Cơ hội": "Kinh Kỳ", "Ngay bây giờ": "thứ nhì Phố Hiến"}, "cau ca dao"),
    it(17, 77400, 2800, {"Cơ hội": "1 căn nhà", "Đầu Tư": "An cư", "Sinh lời": "Kinh doanh"}, "2 gia tri"),
    it(33, 82400, 2700, {"Vị Trí": "10 phút", "trung tâm đắc địa": "tới TP Hưng Yên"}, "vi tri"),
    it(1, 94500, 2300, {"Bất động sản": "Học viện An ninh", "Đáng sống": "2 phân khu"}, "hoc vien"),
    it(15, 100700, 2200, {"Bí quyết": "Ai mua"}, "cau hoi", 640),
    it(21, 119000, 1700, {"Tiện ích": "30 tiện ích", "Nổi Bật": "Chuẩn Vinhomes"}, "tien ich"),
    it(12, 133500, 3000, {"Đăng Ký": "Liên hệ", "Ngay hôm nay": "Em Sơn ngay"}, "CTA"),
]

# Chu + SFX: skill reference-video-edit-thinking ("chuyen gia") thay Kobe + so lon (nguoi dung chot 12/2026)
REF = json.load(open(os.path.join(HERE, "ref-layer.json")))
items = []
bigNumbers = []

plan = {"source": "inputs/hh/goc.mp4", "fps": 60, "segments": segments, "broll": broll, "bigNumbers": bigNumbers, "items": items, "refLayer": {k: REF[k] for k in ("items", "sfx", "reveal")}, "mix": REF["mix"], "subs": REF["subs"]}
json.dump(plan, open(os.path.join(HERE, "plan.json"), "w"), ensure_ascii=False, indent=1)
cc = copy.deepcopy(plan)
for x in cc["items"]:
    x["fit"]["cy"] -= 80  # skill: preset doi len ~80px nhuong phu de chay chu
cc["words"] = [{"text": w["text"], "startMs": w["startMs"], "endMs": w["endMs"]} for w in words]
cc["wordsY"] = 1430
cc["accentRe"] = r"^(\d|Happy|Home|Phố|Hiến|Vinhomes|Thịnh|Vượng|voucher|Hưng|Yên|tầng|căn|tiện|Sơn|tỷ)"
json.dump(cc, open(os.path.join(HERE, "plan-chay-chu.json"), "w"), ensure_ascii=False, indent=1)
print(len(segments), "doan,", len(broll), "canh tram,", len(items), "preset,", len(bigNumbers), "so lon")
