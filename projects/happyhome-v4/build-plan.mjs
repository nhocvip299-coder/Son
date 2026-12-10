// Plan PhapLyEdit (mau "Phap Ly Xanh Dem") — v4: vi sao nen mua lien ke Happy Home Pho Hien (3 dieu).
// Moc tu = Whisper DTW (work/v4/captions-dtw.json). Dung: node projects/happyhome-v4/build-plan.mjs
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
const pd = (sm, bg, v, s, e) => ({ type: "pd", startMs: Math.max(0, s), endMs: e, ...(sm ? { small: W(...sm) } : {}), big: W(bg[0], bg[1], v) });
const man = (ws, s, e) => ({ type: "man", startMs: s, endMs: e, words: ws });
const img = (s, e, src, from, to) => ({ startMs: s, endMs: e, kind: "image", src: `inputs/hh/img/${src}`, from, to, caption: "Hình ảnh minh họa" });
const fly = (s, e, srcStartMs, bandY, note) => ({ startMs: s, endMs: e, kind: "video", src: "inputs/hh/flycam.mp4", srcStartMs, fit: "band", bandY, from: { x: 0.5, y: 0.5, s: 1.0 }, to: { x: 0.5, y: 0.5, s: 1.08 }, note });

const cues = [
  // Hook: cau hoi inbox
  pd([0, 12], [13, 19], [13, 14, 16, 17], 0, T(20) - 40),
  pd([21, 24], [25, 29], [26, 27, 29], T(20) - 40, T(30) + 200),
  // Dieu 1: vi tri
  man([{ t: "Vấn đề", at: T(41) }, { t: "thứ nhất", at: T(43) }, { t: "là", at: T(51) }, { t: "vị trí", at: T(52), v: true }], T(40) - 100, T(54) - 60),
  pd([54, 60], [61, 70], [65, 66], T(54) - 60, T(71) - 80),
  pd([71, 77], [78, 85], [82], T(71) - 80, T(86) - 200),
  pd([86, 92], [93, 99], [98, 99], T(86) - 80, T(100) - 60),
  { type: "dau", startMs: T(86) - 80, endMs: T(100) - 60, at: T(92), b: "Pháp lý", s: "lợi thế lớn", x: 40, y: 300 },
  // Dieu 2: 25 toa NOXH, 1 van cu dan
  man([{ t: "Điều thứ 2:", at: T(100) }, { t: "giá trị", at: T(108) }, { t: "nhất", at: T(110), v: true }], T(100) - 100, T(115) - 60),
  { type: "nua", startMs: T(115) - 60, endMs: T(136) - 100, cards: [
    { big: "25", small: "tòa nhà ở xã hội", em: "Có sẵn", at: T(121) },
    { big: "1 vạn+", small: "cư dân sinh sống", em: "Nhu cầu lớn", at: T(133) },
  ] },
  { type: "ds", startMs: T(136) - 80, endMs: T(164) - 150, title: "Nhu cầu mỗi ngày của cư dân", y: 1000, rows: [
    { t: "Ăn sáng", at: T(149) }, { t: "Mua sắm", at: T(151) }, { t: "Cho con đi học", at: T(154) }, { t: "Cắt tóc", at: T(158) },
  ] },
  pd([164, 170], [171, 178], [177, 178], T(164) - 80, T(179) - 80),
  pd([179, 183], [184, 190], [187, 188], T(179) - 80, T(195) - 80),
  pd([198, 206], [207, 212], [207, 208], T(195) - 80, T(213) - 60),
  // Dieu 3: so luong, so do
  man([{ t: "Điều thứ 3:", at: T(213) }, { t: "số lượng", at: T(219), v: true }], T(213) - 100, T(221) - 40),
  { type: "gia", startMs: T(221) - 40, endMs: T(231) - 60, at: T(227), text: "Chỉ 303 căn liền kề", y: 1400 },
  pd(null, [231, 238], [236, 237], T(231) - 60, T(239) - 80),
  { type: "dau", startMs: T(231) - 60, endMs: T(239) - 80, at: T(234), b: "Đã bán", s: "hơn 200 căn", x: 40, y: 300 },
  pd([239, 244], [245, 252], [249, 250, 251, 252], T(239) - 80, T(253) - 80),
  { type: "so", startMs: T(239) - 80, endMs: T(253) - 80, at: T(249), b: "Sổ đỏ", s: "lâu dài", x: 720, y: 300 },
  { type: "ds", startMs: T(253) - 80, endMs: T(272) - 80, title: "Tầng 1 linh hoạt", y: 1000, rows: [
    { t: "Tự kinh doanh tầng 1", at: T(257) }, { t: "Cho thuê tầng 1", at: T(264) }, { t: "Ở các tầng trên", at: T(269) },
  ] },
  // CTA
  pd([272, 279], [280, 282], [281, 282], T(272) - 80, T(283) - 80),
  pd([283, 290], [291, 298], [294, 295], T(283) - 80, END),
];

const broll = [
  fly(T(54) - 60, T(71) - 80, 7000, 620, "Flycam A7: cao tốc / đường kết nối"),
  img(T(71) - 80, T(86) - 200, "V1_PCTT.jpg", { x: 0.45, y: 0.3, s: 1.22 }, { x: 0.6, y: 0.3, s: 1.3 }),
  fly(T(115) - 60, T(136) - 100, 30000, 1120, "Flycam A7: công trường các tòa NOXH"),
  img(T(184) - 80, T(195) - 80, "V2_PCTT.jpg", { x: 0.55, y: 0.3, s: 1.22 }, { x: 0.45, y: 0.3, s: 1.3 }),
  img(T(221) - 40, T(231) - 60, "TMB_ThinhVuong.jpg", { x: 0.72, y: 0.4, s: 1.05 }, { x: 0.74, y: 0.5, s: 1.18 }),
];

const plan = { source: "inputs/v4/hq1080.mp4", fps: 60, durationMs: END, broll, sfx: true, sfxVolume: 0.6, cues };
const wbw = words.filter((w) => w.text).map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/plan.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1690, accentRe: "^(25|303|200|1|vạn|Happy|Home|Phố|Hiến|Vinhomes|liền|kề|sổ|đỏ)$" } }, null, 1));
console.log("cues", cues.length, "broll", broll.length, "words", wbw.length);
