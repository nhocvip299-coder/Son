// Plan VangDemEdit (mau "Vang dem" = AutoSocial tich-san-vang-dem + duong cong 3 nut cua chung-khoan-chu-lon) — v4.
// Moc tu = Whisper DTW (work/v4/captions-dtw.json). Dung: node projects/happyhome-v4/build-plan-vang.mjs
import fs from "node:fs";
const dir = "projects/happyhome-v4";
const caps = JSON.parse(fs.readFileSync("work/v4/captions-dtw.json", "utf8"));
const fx = JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8"));
const words = caps.map((c, i) => {
  const raw = c.text.trim();
  const core = raw.replace(/[.,!?]+$/, "");
  const f = fx[String(i)];
  return { text: f === null ? "" : (f ?? core) + raw.slice(core.length), startMs: c.startMs, endMs: c.endMs };
});
for (let i = 1; i < words.length; i++) if (words[i].text === "") words[i - 1].endMs = words[i].endMs;
const clean = (t) => t.replace(/[.,]+$/, "");
const END = 77070;
const T = (i) => words[i].startMs;
const W = (a, b, v = []) =>
  words.slice(a, b + 1).map((w, k) => ({ t: clean(w.text), at: w.startMs, ...(v.includes(a + k) ? { v: true } : {}) })).filter((w) => w.t);
const pd = (sm, bg, v, s, e, y) => ({ type: "pd", startMs: Math.max(0, s), endMs: e, ...(sm ? { small: W(...sm) } : {}), big: W(bg[0], bg[1], v), ...(y ? { y } : {}) });
const sau = (text, at, s, e, y) => ({ type: "sau", startMs: s, endMs: e, text, at, ...(y ? { y } : {}) });
const img = (s, e, src, from, to) => ({ startMs: s, endMs: e, kind: "image", src: `inputs/hh/img/${src}`, from, to, caption: "Hình ảnh minh họa" });
const fly = (s, e, srcStartMs, bandY) => ({ startMs: s, endMs: e, kind: "video", src: "inputs/hh/flycam.mp4", srcStartMs, fit: "band", bandY, from: { x: 0.5, y: 0.5, s: 1.0 }, to: { x: 0.5, y: 0.5, s: 1.08 } });
const NODES = [
  { t: "Vị trí", at: T(52) },
  { t: "25 tòa NOXH", at: T(121) },
  { t: "Chỉ 303 căn", at: T(227) },
];
const duong = (lit, heading, at, s, e) => ({ type: "duong", startMs: s, endMs: e, title: "3 lý do nên mua liền kề", heading, lit, prevLit: lit - 1, at, nodes: NODES.map((n, i) => (i + 1 === lit ? { ...n, at } : n)) });

const cues = [
  // Hook
  sau("Liền kề", T(13), T(13) - 300, T(30) + 200),
  pd([0, 12], [13, 19], [13, 14, 16, 17], 0, T(20) - 40),
  pd([21, 24], [25, 29], [26, 27, 29], T(20) - 40, T(30) + 200),
  // Dieu 1: vi tri
  duong(1, "Điều thứ nhất", T(52), T(40) - 100, T(54) - 60),
  pd([54, 57], [58, 60], [59, 60], T(54) - 60, T(61) - 60, 1100),
  pd([61, 66], [67, 70], [67, 68, 69, 70], T(61) - 60, T(71) - 80, 1100),
  pd([71, 77], [78, 85], [82], T(71) - 80, T(86) - 200),
  pd([86, 92], [93, 95], [93, 94, 95], T(86) - 80, T(96) - 30),
  { type: "the", startMs: T(96) - 30, endMs: T(108) - 60, small: "lợi thế cực lớn về", smallAt: T(96) - 30, big: "Pháp lý", at: T(98) },
  // Dieu 2: 25 toa NOXH, 1 van cu dan
  duong(2, "Điều thứ 2", T(110), T(108) - 60, T(115) - 60),
  pd([115, 120], [121, 126], [121, 122], T(115) - 60, T(127) - 60, 1100),
  pd([127, 132], [133, 135], [134, 135], T(127) - 60, T(136) - 100, 1100),
  sau("Nhu cầu", T(146), T(136) - 200, T(164) - 150),
  { type: "ds", startMs: T(146) - 80, endMs: T(164) - 150, title: "Nhu cầu mỗi ngày của cư dân", y: 1000, rows: [
    { t: "Ăn sáng", at: T(149) }, { t: "Mua sắm", at: T(151) }, { t: "Cho con đi học", at: T(154) }, { t: "Cắt tóc", at: T(158) },
  ] },
  pd([136, 141], [142, 147], [146, 147], T(136) - 80, T(146) - 80),
  sau("Liền kề", T(177), T(164) - 150, T(184) - 80),
  pd([164, 170], [171, 178], [177, 178], T(164) - 80, T(179) - 80),
  pd([179, 183], [184, 190], [187, 188], T(179) - 80, T(195) - 80),
  sau("1 vạn", T(207), T(195) - 150, T(213) - 60),
  pd([198, 206], [207, 212], [207, 208], T(195) - 80, T(213) - 60),
  // Dieu 3: so luong, da ban, so do
  duong(3, "Điều thứ 3", T(219), T(213) - 100, T(221) - 40),
  pd([221, 226], [227, 230], [227], T(221) - 40, T(231) - 60, 1100),
  { type: "vong", startMs: T(231) - 60, endMs: T(239) - 80, label: "Đã bán", num: "200+", sub: "trên tổng 303 căn", pct: 66, at: T(235), y: 1060 },
  sau("Sổ đỏ", T(249), T(239) - 150, T(253) - 80),
  pd([239, 244], [245, 252], [249, 250, 251, 252], T(239) - 80, T(253) - 80),
  sau("Tầng 1", T(261), T(253) - 150, T(272) - 80),
  { type: "ds", startMs: T(253) - 80, endMs: T(272) - 80, title: "Tầng 1 linh hoạt", y: 1000, rows: [
    { t: "Tự kinh doanh", at: T(257) }, { t: "Cho thuê tầng 1", at: T(264) }, { t: "Ở các tầng trên", at: T(269) },
  ] },
  // CTA
  sau("Nhắn em", T(281), T(272) - 150, T(283) - 60),
  pd([272, 279], [280, 282], [281, 282], T(272) - 80, T(283) - 80),
  sau("Dòng tiền", T(294), T(283) - 150, END),
  pd([283, 293], [294, 298], [294, 295], T(283) - 80, END),
];

const broll = [
  fly(T(54) - 60, T(71) - 80, 7000, 620),
  img(T(71) - 80, T(86) - 200, "V1_PCTT.jpg", { x: 0.45, y: 0.3, s: 1.22 }, { x: 0.6, y: 0.3, s: 1.3 }),
  fly(T(115) - 60, T(136) - 100, 30000, 620),
  img(T(184) - 80, T(195) - 80, "V2_PCTT.jpg", { x: 0.55, y: 0.3, s: 1.22 }, { x: 0.45, y: 0.3, s: 1.3 }),
  img(T(221) - 40, T(231) - 60, "TMB_ThinhVuong.jpg", { x: 0.72, y: 0.4, s: 1.05 }, { x: 0.74, y: 0.5, s: 1.18 }),
];

const matte = fs.existsSync("public/inputs/v4/person.webm") && process.env.NOMATTE !== "1" ? { matte: "inputs/v4/person.webm" } : {};
const plan = { source: "inputs/v4/hq1080.mp4", ...matte, fps: 60, durationMs: END, broll, sfx: true, sfxVolume: 0.6, ...(process.env.SFXKIT === "cu" ? {} : { sfxKit: process.env.SFXKIT || "c" }), cues };
const wbw = words.filter((w) => w.text).map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/plan-vang.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/plan-vang-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1690, accentRe: "^(25|303|200|1|vạn|Happy|Home|Phố|Hiến|Vinhomes|liền|kề|sổ|đỏ)$" } }, null, 1));
console.log("cues", cues.length, "broll", broll.length, "words", wbw.length, matte);
