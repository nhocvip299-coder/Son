// Plan cho DaoPhoEdit (mau "Thue nha dao pho") tu captions Whisper DTW (scripts/pipeline/dtw_words.py — moc mac dinh lech ~2s); moi tu neo theo chi so -> hien dung luc noi.
// Dung: node projects/ocean-park-2/build-plan-daopho.mjs -> daopho-plan.json + daopho-plan-chay-chu.json
import fs from "node:fs";
const dir = "projects/ocean-park-2";
const caps = JSON.parse(fs.readFileSync("work/ocean-park-2/captions-dtw.json", "utf8"));
const fixes = JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8"));
const words = caps.map((c) => {
  const raw = c.text.trim().replace(/[.,!?]+$/, "");
  return { text: fixes[raw] ?? raw, startMs: Math.round(c.startMs), endMs: Math.round(c.endMs) };
});
const END = 24770;
const T = (i) => words[i].startMs;
const E = (i) => (i >= words.length ? END : T(i) - 40); // ket thuc ngay truoc tu i
const W = (a, b, v = []) => words.slice(a, b + 1).map((w, k) => ({ t: w.text, at: w.startMs, ...(v.includes(a + k) ? { v: true } : {}) }));

const cues = [
  { type: "duo", startMs: T(0) - 200, endMs: E(7), small: W(0, 2), big: W(3, 6, [5, 6]) },
  { type: "duo", startMs: T(7) - 60, endMs: E(14), y: 1240, small: W(7, 8), big: W(9, 10, [9, 10]), em: W(11, 13) },
  { type: "red", startMs: T(14) - 60, endMs: E(26), small: W(14, 22), red: W(23, 25), y: 210 },
  { type: "arc", startMs: T(26) - 60, endMs: E(31), label: "hiểu thật sâu", at: T(28), x: 110, y: 330 },
  { type: "duo", startMs: T(31) - 60, endMs: E(37), small: W(31, 33), big: W(34, 36, [35, 36]) },
  { type: "list", startMs: T(37) - 60, endMs: E(50), items: [{ t: "mức giá", at: T(37) }, { t: "ưu nhược điểm", at: T(39) }, { t: "cơ hội đầu tư", at: T(44) }] },
  { type: "duo", startMs: T(50) - 60, endMs: E(56), small: W(50, 51), big: W(52, 55, [52, 53]) },
  { type: "compare", startMs: T(56) - 60, endMs: E(67), left: { small: "những căn nhà", big: "đáng mua", at: T(58) }, right: { small: "điều bạn cần", big: "cân nhắc", at: T(65) } },
  { type: "duo", startMs: T(67) - 60, endMs: E(76), y: 1240, small: W(67, 70), big: W(71, 75, [71, 72]) },
  { type: "pill", startMs: T(76) - 60, endMs: END, small: "hãy", pill: "theo dõi tôi", at: T(77), x: 560, y: 820 },
];
// chong nhau 0.2s giua cac cue lien tiep -> chuyen mem, khong cat cung
const OVERLAP = 200;
for (const c of cues) if (c.endMs < END) c.endMs = Math.min(END, c.endMs + 40 + OVERLAP);
const plan = {
  source: "inputs/ocean-park-2/proxy.mp4",
  fps: 60,
  durationMs: END,
  topic: "nhà phố Ocean Park",
  introBlurMs: 450,
  sfx: false,
  zooms: [{ startMs: T(67), endMs: T(76), zoom: 1.08 }],
  cues,
};
fs.writeFileSync(`${dir}/daopho-plan.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/daopho-plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words, wordsY: 1640, accentRe: "^(Ocean|Park|sâu|mua|nhắc)$" } }, null, 1));
console.log(cues.map((c) => `${(c.startMs / 1000).toFixed(2)}–${(c.endMs / 1000).toFixed(2)} ${c.type}`).join("\n"));
