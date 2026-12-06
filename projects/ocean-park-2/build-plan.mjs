// Tao plan cho DuoEdit (mau "Duo Word" nam tinh) tu captions Whisper + kich ban neo theo chi so tu.
// Dung: node projects/ocean-park-2/build-plan.mjs  -> projects/ocean-park-2/duo-plan.json + duo-plan-chay-chu.json
import fs from "node:fs";
const dir = "projects/ocean-park-2";
const caps = JSON.parse(fs.readFileSync("work/ocean-park-2/captions-dtw.json", "utf8"));
const fixes = JSON.parse(fs.readFileSync(`${dir}/asr-fixes.json`, "utf8"));
const words = caps.map((c) => {
  const raw = c.text.trim().replace(/[.,!?]+$/, "");
  return { text: fixes[raw] ?? raw, startMs: Math.round(c.startMs), endMs: Math.round(c.endMs) };
});
const T = (i) => words[i].startMs;
const END = 24770;

// [tu bat dau cap, tu khoa bat ra, tu ket thuc (exclusive), chu dan, tu khoa, mau, sfx?]
const S = [
  [0, 3, 5, "Tôi quyết định", "tập trung", "lime"],
  [5, 8, 14, "chuyên sâu vào", "1 thị trường", "blue"],
  [14, 21, 26, "hôm nay nơi này", "mai nơi khác", "lime"],
  [26, 29, 31, "tôi muốn hiểu", "thật sâu", "blue"],
  [31, 34, 37, "từng phân khu", "từng căn nhà", "lime"],
  [37, 39, 42, "mức giá", "ưu nhược điểm", "blue"],
  [42, 46, 50, "cơ hội", "đầu tư thực tế", "lime"],
  [50, 56, 60, "tôi sẽ chia sẻ", "nhà đáng mua", "blue"],
  [60, 64, 67, "lẫn những điều", "cần cân nhắc", "lime"],
  [67, 71, 76, "quan tâm nhà phố", "Ocean Park 2 & 3", "blue", "sparkle"],
  [76, 77, null, "hãy", "theo dõi tôi", "lime", "ding"],
];
const cues = S.map(([a, k, b, lead, key, color, sfx], i) => ({
  startMs: Math.max(0, T(a) - 60),
  keyAtMs: T(k),
  endMs: b === null ? END : T(b) - 40,
  lead,
  key,
  color,
  y: 235,
  behind: true,
  from: i % 2 ? "left" : "right",
  ...(sfx ? { sfx } : {}),
}));
const plan = {
  source: "inputs/ocean-park-2/proxy.mp4",
  matte: "inputs/ocean-park-2/person.webm",
  fps: 60,
  durationMs: END,
  topShade: 0.32,
  sfxVolume: 0.65,
  zooms: [
    { startMs: T(37), endMs: T(42), zoom: 1.08 },
    { startMs: T(67), endMs: T(76), zoom: 1.1 },
  ],
  cues,
};
fs.writeFileSync(`${dir}/duo-plan.json`, JSON.stringify({ plan }, null, 1));
fs.writeFileSync(`${dir}/duo-plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words, wordsY: 1640, accentRe: "^(Ocean|Park|2|3|sâu|đầu|tư|mua)$" } }, null, 1));
console.log(cues.map((c) => `${(c.startMs / 1000).toFixed(2)}–${(c.endMs / 1000).toFixed(2)} ${c.lead} | ${c.key}`).join("\n"));
