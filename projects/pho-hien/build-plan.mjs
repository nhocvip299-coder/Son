// Plan SoLonEdit (mau "So lon") — video gioi thieu Happy Home Pho Hien (voucher 30%, 303 can lien ke).
// Moc tu = Whisper DTW (work/v3/captions-dtw.json). Dung: node projects/pho-hien/build-plan.mjs
import fs from "node:fs";
const dir = "projects/pho-hien";
const caps = JSON.parse(fs.readFileSync("work/v3/captions-dtw.json", "utf8"));
const fixes = JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8"));
const words = caps.map((c) => {
  const raw = c.text.trim();
  const core = raw.replace(/[.,!?]+$/, "");
  return { text: (fixes[core] ?? core) + raw.slice(core.length), startMs: c.startMs, endMs: c.endMs };
});
const clean = (t) => t.replace(/[.,]+$/, "");
const END = 136600;
const T = (i) => words[i].startMs;
const W = (a, b, v = []) => words.slice(a, b + 1).map((w, k) => ({ t: clean(w.text), at: w.startMs, ...(v.includes(a + k) ? { v: true } : {}) }));
const OV = 200;
const card = (sm, bg, v, endMs, y) => ({ type: "card", startMs: T(sm[0]) - 80, endMs, small: W(...sm), big: W(bg[0], bg[1], v), y: y ?? 1400 });
const big = (at, text, left, right, startIdx, endMs) => ({ type: "big", startMs: T(startIdx) - 300, endMs, at: T(at), text, left, right, y: -20, size: 240 });
const px = (i) => ({ type: "pixels", startMs: T(i) - 250, endMs: T(i) + 500, at: T(i) - 250 });
const num = (text, side, at, s, e) => { const size = text.length > 2 ? 280 : 360; const x = Math.round(1040 - text.length * size * 0.7 - 90); return { type: "number", startMs: T(s) - 80, endMs: e, text, side, at: T(at), x, y: 40, size }; };
const chips = (s, e, items, y = 780) => ({ type: "chips", startMs: s - 80, endMs: e, x: 60, y, items: items.map(([t, i, icon]) => ({ t, at: T(i), icon })) });

const cues = [
  // Mo dau: du an cuoi cung, voucher 30%
  card([0, 5], [6, 10], [10], T(11) + OV),
  num("30%", "voucher", 18, 17, T(23) + OV),
  card([11, 16], [17, 22], [17, 18, 21], T(23) + OV),
  card([23, 24], [25, 29], [26, 27], T(30) + OV),
  big(37, "Phố Hiến", "Happy Home", "", 36, T(51) + OV),
  card([30, 35], [36, 38], [36, 37, 38], T(39) + OV),
  card([39, 44], [45, 50], [], T(51) + OV),
  // Voucher 30%
  px(51),
  big(55, "Voucher", "đặc quyền", "30%", 51, T(101) + OV),
  card([51, 54], [55, 56], [55, 56], T(63) + OV),
  card([63, 66], [67, 69], [68, 69], T(75) + OV),
  chips(T(75), T(101) + OV, [["Thanh toán tới 30%", 79, "money"], ["Trừ vào giá trị căn nhà", 83, "home"]], 960),
  { type: "hand", startMs: T(86) - 80, endMs: T(101) + OV, text: "chỉ trong tháng 12", at: T(93), y: 1200 },
  // 303 can - Thinh Vuong
  px(101),
  big(106, "303 căn", "bộ sưu tập", "liền kề", 101, T(131) + OV),
  card([101, 105], [106, 109], [106, 107], T(110) + OV),
  card([110, 114], [115, 116], [115, 116], T(117) + OV),
  card([117, 121], [122, 124], [122, 123, 124], T(131) + OV),
  { type: "report", startMs: T(125) - 80, endMs: T(131) + OV, label: "Chủ đầu tư", title: "Vinhomes", at: T(126), x: 600, y: 700, tilt: 4 },
  chips(T(131), T(153) + OV, [["Khởi công 12/2025", 138, "chart"], ["Ra mắt 18/11", 150, "check"]]),
  // Lich su Pho Hien
  px(153),
  { type: "hand", startMs: T(153) - 80, endMs: T(157) + OV, text: "Người xưa có câu", at: T(153), y: 1200 },
  card([157, 160], [161, 164], [163, 164], T(165) + OV),
  big(169, "Thương cảng", "Phố Hiến", "sầm uất", 165, T(204) + OV),
  card([165, 168], [169, 172], [169, 170], T(173) + OV),
  card([173, 174], [175, 176], [175, 176], T(177) + OV),
  card([177, 183], [184, 186], [185, 186], T(193) + OV),
  chips(T(193), T(204) + OV, [["Phố Thương Cảng", 199, "pin"], ["Phố Thịnh Vượng", 202, "pin"]]),
  // Quy mo
  px(204),
  num("31", "hecta", 213, 204, T(215) + OV),
  card([204, 210], [211, 214], [213, 214], T(215) + OV),
  big(218, "4.400", "căn nhà", "ở xã hội", 215, T(224) + OV),
  card([215, 217], [218, 223], [218], T(224) + OV),
  card([224, 228], [229, 232], [229, 230], T(233) + OV),
  // San pham
  px(233),
  big(240, "4 tầng", "liền kề", "cao", 233, T(257) + OV),
  card([233, 237], [238, 241], [240, 241], T(242) + OV),
  chips(T(242), T(257) + OV, [["Tổng sàn ~233 m²", 248, "home"], ["Lô đất 70 m²", 256, "map"]]),
  card([257, 262], [263, 266], [265, 266], T(274) + OV),
  card([274, 280], [281, 286], [281, 282], T(287) + OV),
  big(291, "2 giá trị", "một căn nhà", "", 287, T(299) + OV),
  card([287, 293], [294, 298], [294, 295, 297, 298], T(299) + OV),
  // Ket noi
  px(299),
  card([299, 306], [307, 312], [311, 312], T(313) + OV),
  num("10", "phút", 316, 313, T(331) + OV),
  card([313, 315], [316, 317], [316, 317], T(318) + OV),
  card([318, 325], [326, 330], [329, 330], T(331) + OV),
  chips(T(331), T(340) + OV, [["Bệnh viện", 332, "pin"], ["Đại học", 334, "check"], ["Trung tâm hành chính", 336, "map"]]),
  big(352, "2 học viện", "Bộ Công an", "dự kiến 2/2027", 350, T(364) + OV),
  card([340, 343], [344, 349], [348, 349], T(350) + OV),
  { type: "report", startMs: T(350) - 80, endMs: T(364) + OV, label: "2 học viện Bộ Công an", title: "Dự kiến khởi công 2/2027", at: T(352), x: 600, y: 700, tilt: 4 },
  // Nguon khach
  px(364),
  card([364, 371], [380, 387], [384, 385], T(388) + OV),
  card([388, 393], [394, 398], [397, 398], T(402) + OV),
  { type: "hand", startMs: T(396) - 80, endMs: T(402) + OV, text: "khỏi lo!", at: T(397), y: 1200 },
  big(418, "10.000+", "cư dân", "đón đầu", 402, T(438) + OV),
  card([402, 407], [408, 413], [408], T(414) + OV),
  card([414, 417], [418, 420], [418, 419, 420], T(421) + OV),
  card([421, 425], [426, 428], [426, 427, 428], T(438) + OV),
  // Tien ich
  px(438),
  card([443, 447], [448, 451], [448, 449], T(452) + OV),
  num("30", "tiện ích", 454, 452, T(471) + OV),
  card([452, 453], [454, 456], [454, 455, 456], T(457) + OV),
  chips(T(457), T(471) + OV, [["Trường học", 458, "check"], ["Bệnh viện", 460, "pin"], ["Sân chơi", 462, "tree"], ["Bể bơi", 464, "home"], ["Sân pickleball", 467, "chart"]], 700),
  // CTA
  px(471),
  card([471, 476], [477, 479], [], T(485) + OV),
  card([485, 487], [488, 488], [488], T(489) + OV),
  big(501, "4,5–10 tỷ", "liền kề", "tài chính", 489, T(505) + OV),
  card([496, 499], [500, 504], [501, 504], T(505) + OV),
  card([505, 509], [510, 515], [513, 514, 515], END),
  { type: "footer", startMs: T(508) - 80, endMs: END, text: "liên hệ em Sơn", at: T(508), y: 230 },
];

// Canh tram (nguoi dung duyet 12/2026): giu mat 0-13.2, 62.4-69.7, 76.8-80.6, 96.7-107.9, 112.9-119.2, 133.9-het
const FLY = "inputs/hh/flycam.mp4";
const fly = (a, b, s, note, from, to) => ({ kind: "video", src: FLY, startMs: a, endMs: b, srcStartMs: s, note, from, to });
const img = (n, a, b, from, to, note) => ({ kind: "image", src: `inputs/hh/img/${n}.jpg`, startMs: a, endMs: b, from: { ...from, y: Math.min(from.y, 0.3), s: from.s + 0.22 }, to: { ...to, y: Math.min(to.y, 0.32), s: to.s + 0.22 }, caption: "Hình ảnh minh họa", note: note ?? n });
const ph = (a, b, s, note) => ({ kind: "video", src: "inputs/hh/phohien-band.mp4", fit: "band", bandY: 880, startMs: a, endMs: b, srcStartMs: s, note, from: { x: 0.5, y: 0.5, s: 1.0 }, to: { x: 0.5, y: 0.5, s: 1.06 } });
const V = (x, y, s) => ({ x, y, s });
const broll = [
  { ...fly(T(51) - 100, T(57), 300, "A7 logo Happy Home Pho Hien", V(0.5, 0.5, 1.0), V(0.5, 0.5, 1.06)), fit: "band", bandY: 880 },
  { kind: "scene", scene: "voucher", startMs: T(57), endMs: T(101), cues: { stamp: T(94) }, note: "S1 voucher 30%" },
  img("TMB_ThinhVuong", T(101), T(117), V(0.62, 0.5, 1.0), V(0.66, 0.56, 1.35), "A10 mat bang Thinh Vuong"),
  img("V1_PCTT", T(117), T(131), V(0.3, 0.5, 1.0), V(0.62, 0.5, 1.06), "A8 V1 tong the"),
  fly(T(131), T(141), 29000, "A7 cong truong", V(0.5, 0.5, 1.0), V(0.5, 0.5, 1.08)),
  fly(T(141), T(153), 23800, "A7 nha dieu hanh", V(0.5, 0.5, 1.0), V(0.5, 0.5, 1.06)),
  ph(T(153), T(163), 300, "A5 tieu de Pho Hien"),
  ph(T(163), T(167), 4000, "A5 song nuoc"),
  ph(T(167), T(177), 8000, "A5 thuong cang"),
  ph(T(177), T(187), 32000, "A5 pho den long"),
  ph(T(187), T(193), 34500, "A5 pho dem"),
  img("V2_PCTT", T(193), T(204), V(0.2, 0.55, 1.05), V(0.48, 0.55, 1.1), "A8 V2 day pho"),
  img("V1_PCTT", T(204), T(233), V(0.5, 0.45, 1.0), V(0.42, 0.62, 1.5), "A8 V1 zoom vao lien ke"),
  { kind: "scene", scene: "house", startMs: T(257), endMs: T(287), cues: { shopLight: T(263), shop: T(265), office: T(267), rent: T(270), live: T(277) }, note: "S2 nha 4 tang" },
  fly(T(299), T(331), 6500, "A7 duong ket noi", V(0.45, 0.5, 1.0), V(0.55, 0.5, 1.05)),
  fly(T(331), T(340), 61000, "A7 ha tang (tam cho G13)", V(0.5, 0.5, 1.0), V(0.5, 0.5, 1.06)),
  fly(T(340), T(364), 72000, "A7 khu dat trong nut giao", V(0.4, 0.5, 1.0), V(0.6, 0.5, 1.05)),
  fly(T(407), T(425), 33000, "A7 toa NOXH dang len", V(0.5, 0.5, 1.0), V(0.5, 0.5, 1.08)),
  img("PC_2", T(452), T(458), V(0.5, 0.5, 1.0), V(0.55, 0.5, 1.08), "A9 tong quan tien ich"),
  img("PC_1", T(458), T(461), V(0.4, 0.5, 1.0), V(0.5, 0.5, 1.08), "A9 truong hoc/benh vien"),
  img("PC_KID", T(461), T(464), V(0.5, 0.5, 1.0), V(0.55, 0.5, 1.08), "A9 san choi"),
  img("PC_4", T(464), T(466), V(0.5, 0.5, 1.0), V(0.45, 0.5, 1.08), "A9 canh quan"),
  img("PC_SAN_TT", T(466), T(468), V(0.65, 0.6, 1.0), V(0.7, 0.62, 1.12), "A9 san pickleball"),
  img("PC_BBQ", T(468), T(471), V(0.4, 0.5, 1.0), V(0.5, 0.5, 1.08), "A9 BBQ"),
  { kind: "scene", scene: "voucher", startMs: T(471), endMs: T(489), note: "S1 voucher nhac lai" },
  img("V2_PCTT", T(489), T(505), V(0.55, 0.5, 1.0), V(0.75, 0.55, 1.12), "A8 V2 lien ke"),
];
const plan = { source: "inputs/v3/proxy.mp4", matte: "inputs/v3/person.webm", fps: 60, durationMs: END, broll, sfx: true, sfxSound: "mouse", sfxVolume: 0.3, cues };
const wbw = words.map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/plan.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1690, accentRe: "^(30%|303|31|4\\.400|10\\.000|4|2|10|30|4,5 tỷ|10 tỷ|Happy Home|Phố|Hiến|voucher)$" } }, null, 1));
console.log(cues.length, "cue");
