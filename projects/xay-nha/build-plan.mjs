// Plan cho SoLonEdit (mau "Xay Nha So Lon") — video "5 dieu can kiem tra khi mua nha pho Vin Ocean Park 2".
// Moc tu = Whisper DTW (work/xay-nha/captions-dtw.json). Dung: node projects/xay-nha/build-plan.mjs
import fs from "node:fs";
const dir = "projects/xay-nha";
const caps = JSON.parse(fs.readFileSync("work/xay-nha/captions-dtw.json", "utf8"));
const fixes = JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8"));
const words = caps.map((c) => {
  const raw = c.text.trim();
  const core = raw.replace(/[.,!?]+$/, "");
  return { text: (fixes[core] ?? core) + raw.slice(core.length), startMs: c.startMs, endMs: c.endMs };
});
const clean = (t) => t.replace(/[.,]+$/, "");
const END = 67360;
const T = (i) => words[i].startMs;
const W = (a, b, v = [], keepPunct = false) => words.slice(a, b + 1).map((w, k) => ({ t: keepPunct ? w.text : clean(w.text), at: w.startMs, ...(v.includes(a + k) ? { v: true } : {}) }));
const OV = 200; // chong nhau -> chuyen mem
const card = (s, e, sm, bg, v, endMs) => ({ type: "card", startMs: T(s) - 80, endMs: endMs ?? T(e + 1) + OV, small: W(...sm), big: W(bg[0], bg[1], v, true) });
// tu khong lo giu suot muc (lam tieu de muc) toi luc chuyen y tiep theo
const big = (word, text, left, right, endIdx) => ({ type: "big", startMs: T(word) - 300, endMs: T(endIdx) + OV, at: T(word), text, left, right, y: -20, size: 240 });
const px = (i) => ({ type: "pixels", startMs: T(i) - 250, endMs: T(i) + 500, at: T(i) - 250 });

const cues = [
  // Mo dau
  big(4, "Nhà phố", "định mua", "OCP 2?", 17),
  card(0, 7, [0, 3], [4, 7], [5, 6, 7]),
  card(8, 16, [8, 10], [11, 16], [12, 13, 15, 16]),
  { type: "number", startMs: T(17) - 80, endMs: T(35) + OV, text: "5", side: "điều", at: T(18), x: 690, y: 40, size: 360 },
  card(17, 23, [17, 21], [22, 23], [22, 23], T(24) + OV),
  card(24, 34, [24, 27], [28, 34], [32, 33, 34]),
  { type: "hand", startMs: T(32) - 80, endMs: T(35) + OV, text: "thiếu thông tin", at: T(32), y: 1440 },
  // 1. Vi tri
  px(35),
  big(39, "Vị trí", "điều 1", "", 72),
  card(41, 49, [41, 43], [44, 49], [46, 48, 49]),
  card(50, 55, [50, 51], [52, 55], [53, 54, 55], T(56)),
  { type: "chips", startMs: T(56) - 80, endMs: T(72) + OV, x: 60, y: 780, items: [{ t: "Gần trục đường", at: T(56), icon: "map" }, { t: "Thuận tiện di chuyển", at: T(60), icon: "pin" }, { t: "Tiếp cận khách hàng", at: T(66), icon: "chart" }] },
  // 2. Cong nang
  px(72),
  big(76, "Công năng", "điều 2", "", 107),
  { type: "chips", startMs: T(78) - 80, endMs: T(87) + OV, x: 60, y: 780, items: [{ t: "Để ở", at: T(80), icon: "home" }, { t: "Kinh doanh", at: T(82), icon: "money" }, { t: "Cho thuê", at: T(85), icon: "key" }] },
  card(87, 98, [87, 93], [94, 98], [95, 96, 97, 98], T(99)),
  card(99, 106, [99, 102], [103, 106], [105, 106]),
  // 3. Phap ly
  px(107),
  big(111, "Pháp lý", "điều 3", "", 140),
  card(113, 118, [113, 116], [117, 118], [117, 118]),
  { type: "chips", startMs: T(119) - 80, endMs: T(140) + OV, x: 60, y: 780, items: [{ t: "Giấy tờ sở hữu", at: T(122), icon: "check" }, { t: "Tình trạng thế chấp", at: T(126), icon: "key" }, { t: "Điều kiện chuyển nhượng", at: T(132), icon: "map" }] },
  { type: "report", startMs: T(136) - 80, endMs: T(140) + OV, label: "Hồ sơ pháp lý", title: "Kiểm tra trước khi cọc", at: T(136), x: 600, y: 1240, tilt: 4 },
  // 4. Gia va dong tien
  px(140),
  big(146, "Dòng tiền", "điều 4", "giá và", 174),
  card(148, 155, [148, 150], [151, 155], [153, 154, 155]),
  { type: "chips", startMs: T(156) - 80, endMs: T(174) + OV, x: 60, y: 780, items: [{ t: "Thuế phí", at: T(159), icon: "money" }, { t: "Chi phí vay", at: T(161), icon: "chart" }, { t: "Khả năng tài chính", at: T(165), icon: "check" }] },
  // 5. Thanh khoan
  px(174),
  big(178, "Thanh khoản", "điều cuối", "", 206),
  card(180, 186, [180, 182], [183, 186], [185, 186]),
  card(187, 195, [187, 190], [191, 195], [193, 194]),
  card(196, 205, [196, 200], [201, 205], [204, 205], T(206)),
  { type: "hand", startMs: T(201) - 80, endMs: T(206) + OV, text: "nghĩ cả lúc bán", at: T(202), y: 1440 },
  // Tom tat
  px(206),
  { type: "number", startMs: T(208) - 80, endMs: T(227) + OV, text: "5", side: "yếu tố", at: T(213), x: 690, y: 40, size: 360 },
  { type: "chips", startMs: T(216) - 80, endMs: T(227) + OV, x: 60, y: 700, items: [{ t: "Vị trí", at: T(216), icon: "pin" }, { t: "Công năng", at: T(218), icon: "home" }, { t: "Pháp lý", at: T(220), icon: "check" }, { t: "Tài chính", at: T(222), icon: "money" }, { t: "Thanh khoản", at: T(225), icon: "chart" }] },
  // CTA
  card(227, 237, [227, 232], [233, 237], [234, 235, 236, 237], END),
  { type: "footer", startMs: T(238) - 80, endMs: END, text: "nhận tư vấn", at: T(238), y: 1470 },
];
const plan = {
  source: "inputs/xay-nha/proxy.mp4",
  matte: "inputs/xay-nha/person.webm",
  fps: 60,
  durationMs: END,
  sfx: true,
  sfxSound: "mouse", // nguoi dung: khong thich tieng xoet, dung click chuot, nho hon
  sfxVolume: 0.3,
  cues,
};
const wbw = words.map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/plan.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1690, accentRe: "^(Ocean|Park|5|trí|năng|lý|tiền|khoản|cọc)$" } }, null, 1));
for (const k of ["plan", "plan-chay-chu"]) {
  const j = JSON.parse(fs.readFileSync(`${dir}/${k}.json`, "utf8"));
  j.plan.source = "inputs/xay-nha/src4k.mp4";
  fs.writeFileSync(`${dir}/${k}-4k.json`, JSON.stringify(j, null, 1));
}
console.log(cues.length, "cue;", cues.map((c) => `${(c.startMs / 1000).toFixed(1)}-${(c.endMs / 1000).toFixed(1)} ${c.type}`).join(" | "));
