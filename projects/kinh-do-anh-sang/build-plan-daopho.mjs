// Plan DaoPhoEdit (mau "Dao pho") — can lien ke Kinh Do Anh Sang, Vinhomes Ocean Park 2.
// Moc tu = Whisper DTW (work/mau5/captions-dtw.json), sua ASR theo chi so (asr-fixes.json).
// Dung: node projects/kinh-do-anh-sang/build-plan-daopho.mjs -> daopho-plan.json + daopho-plan-chay-chu.json
import fs from "node:fs";
const dir = "projects/kinh-do-anh-sang";
const caps = JSON.parse(fs.readFileSync("work/mau5/captions-dtw.json", "utf8"));
const fx = { ...JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8")), 50: "75m²", 325: "75m²" };
const words = caps.map((c, i) => {
  const raw = c.text.trim();
  const core = raw.replace(/[.,!?]+$/, "");
  return { text: (fx[String(i)] ?? core) + raw.slice(core.length), startMs: Math.round(c.startMs), endMs: Math.round(c.endMs) };
});
const clean = (t) => t.replace(/[.,]+$/, "");
const END = 118720;
const T = (i) => words[i].startMs;
const E = (i) => (i >= words.length ? END : T(i) - 40);
const W = (a, b, v = []) => words.slice(a, b + 1).map((w, k) => ({ t: clean(w.text), at: w.startMs, ...(v.includes(a + k) ? { v: true } : {}) }));

const cues = [
  // Hook: gia + vi tri
  { type: "red", startMs: 0, endMs: E(15), small: W(0, 1), red: W(2, 3), y: 210 },
  { type: "duo", startMs: T(4) - 200, endMs: E(15), small: W(4, 8), big: W(9, 14, [12, 13, 14]) },
  { type: "duo", startMs: T(15) - 60, endMs: E(28), y: 1240, small: W(15, 17), big: W(18, 21, [18, 19, 20, 21]), em: W(22, 27) },
  { type: "duo", startMs: T(28) - 60, endMs: E(47), small: W(28, 33), big: W(43, 46, [44, 45]) },
  // Thong so
  { type: "list", startMs: T(47) - 60, endMs: E(63), items: [{ t: "Diện tích 75m²", at: T(50) }, { t: "Xây 4 tầng", at: T(58) }, { t: "+ 1 tum", at: T(61) }] },
  { type: "arc", startMs: T(63) - 60, endMs: E(72), label: "hầm đỗ xe", at: T(69), x: 110, y: 330 },
  // Loi ich ham do xe
  { type: "duo", startMs: T(72) - 60, endMs: E(103), y: 1240, small: W(79, 82), big: W(89, 92, [91, 92]), em: W(96, 102) },
  { type: "red", startMs: T(103) - 60, endMs: E(129), small: W(112, 118), red: W(121, 125), size: 110, y: 210 },
  { type: "duo", startMs: T(129) - 60, endMs: E(139), small: W(129, 132), big: W(133, 138, [134, 135]) },
  { type: "duo", startMs: T(139) - 60, endMs: E(156), y: 1240, small: W(143, 148), big: W(153, 155, [153, 154, 155]) },
  { type: "duo", startMs: T(156) - 60, endMs: E(189), small: W(169, 176), big: W(179, 183, [181, 182, 183]), em: W(184, 188) },
  { type: "duo", startMs: T(189) - 60, endMs: E(199), y: 1240, small: W(189, 192), big: W(193, 197, [196, 197]) },
  // Ket noi
  { type: "list", startMs: T(199) - 60, endMs: E(212), items: [{ t: "Chung cư", at: T(207) }, { t: "Vincom Mega Mall", at: T(210) }] },
  { type: "red", startMs: T(212) - 60, endMs: E(220), small: W(212, 215), red: W(216, 216), y: 210 },
  { type: "arc", startMs: T(220) - 60, endMs: E(237), label: "khám phá", at: T(226), x: 110, y: 330 },
  { type: "duo", startMs: T(237) - 60, endMs: E(244), small: W(237, 239), big: W(240, 243, [242, 243]) },
  { type: "compare", startMs: T(244) - 60, endMs: E(249), left: { small: "trục đường lớn", big: "20m", at: T(244) }, right: { small: "đại lộ Đại Dương", big: "30m+", at: T(248) } },
  { type: "duo", startMs: T(249) - 60, endMs: E(273), y: 1240, small: W(253, 255), big: W(269, 272, [271, 272]) },
  // Gia + khan hiem
  { type: "duo", startMs: T(273) - 60, endMs: E(302), small: W(286, 290), big: W(295, 300, [298, 299, 300]) },
  { type: "red", startMs: T(302) - 60, endMs: E(323), small: W(302, 304), red: W(305, 308), size: 110, y: 210 },
  { type: "duo", startMs: T(323) - 60, endMs: E(326), y: 1240, small: W(323, 324), big: W(325, 325, [325]) },
  { type: "list", startMs: T(326) - 60, endMs: E(347), items: [{ t: "Áp voucher", at: T(333) }, { t: "Đủ chương trình CĐT", at: T(341) }] },
  { type: "red", startMs: T(347) - 60, endMs: E(362), small: W(347, 349), red: W(350, 351), y: 210 },
  // CTA
  { type: "duo", startMs: T(362) - 60, endMs: E(390), small: W(369, 374), big: W(375, 379, [378, 379]), em: W(380, 382) },
  { type: "pill", startMs: T(390) - 60, endMs: END, small: "liên hệ trực tiếp", pill: "em Sơn", at: T(394), x: 560, y: 820 },
];
const OVERLAP = 200;
for (const c of cues) if (c.endMs < END) c.endMs = Math.min(END, c.endMs + 40 + OVERLAP);
const plan = {
  source: "inputs/mau5/hq1080.mp4",
  fps: 60,
  durationMs: END,
  topic: "Kinh Đô Ánh Sáng",
  introBlurMs: 450,
  sfx: false,
  cues,
};
fs.writeFileSync(`${dir}/daopho-plan.json`, JSON.stringify({ plan }, null, 1));
const wbw = words.map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/daopho-plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1640, wordsOutline: 6, accentRe: "^(9|20|tỷ|Kinh|Đô|Ánh|Sáng|Vinhomes|Ocean|Park|hầm|75m²|voucher|Sơn)$" } }, null, 1));
console.log(cues.map((c) => `${(c.startMs / 1000).toFixed(1)}–${(c.endMs / 1000).toFixed(1)} ${c.type}`).join(" | "));
