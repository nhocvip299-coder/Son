// Gà Đông Tảo — mẫu Phở Ngõ Vàng Đêm. Dùng: node projects/ga-dong-tao/build-plan.mjs
// Sinh plan.json (bản thường) + plan-chay-chu.json (từng chữ). W[i] = từ thứ i trong captions-dtw.json.
import fs from "node:fs";
const D = "projects/ga-dong-tao";
const rd = (f) => JSON.parse(fs.readFileSync(`${D}/${f}`, "utf8"));
const W = rd("captions-dtw.json").map((w) => ({ ...w, text: w.text.trim() }));
for (const [k, v] of Object.entries(rd("asr-fixes.json"))) if (/^\d+$/.test(k)) W[k].text = v;
for (const w of W) if (w.text === "Ủ") w.text = "ủ";
const G = [["Chào", 4820], ["quý", 4960], ["vị", 5060], ["anh", 5140], ["chị", 5220], ["nhé,", 5380], ["em", 6200]];
const g = G.map(([text, s], i) => ({ text, startMs: s, endMs: i + 1 < G.length ? Math.min(G[i + 1][1], s + 500) : 6320 }));
W[10].endMs = 4500;
const at = (i) => W[i].startMs;
const clean = (t) => t.replace(/[,.]/g, "");
/** w(a, b, [từ khóa]) = các từ a..b */
const w = (a, b, key = []) => W.slice(a, b + 1).map((x, i) => ({ t: clean(x.text), at: x.startMs, ...(key.includes(a + i) ? { v: true } : {}) }));
const pd = (small, big, endMs) => ({ type: "pd", startMs: Math.max(0, small[0].at - 60), endMs, small, big });
const DUR = 40080;
const T1 = 4560, T2 = 17040, T3 = 26640; // 3 dải quét, đặt đúng chỗ ngắt hơi
const dai = (t) => ({ type: "dai", at: t, startMs: t - 460, endMs: t + 520 });

const cues = [
  { type: "tieude", small: "Đặc sản quê hương Hưng Yên", big: "GÀ ĐÔNG TẢO Ủ MUỐI", at: at(0), startMs: 120, endMs: T1 },
  pd(w(0, 4), w(5, 10, [7, 8, 9, 10]), T1),
  { type: "so", num: "36", label: "loại thảo mộc", at: at(7), startMs: at(7) - 20, endMs: T1, x: 870, y: 520 },
  dai(T1),
  pd(g.slice(0, 6).map((x) => ({ t: clean(x.text), at: x.startMs })), [{ t: "em", at: 6200 }, ...w(12, 14, [13, 14])], 7900),
  pd(w(16, 20), w(22, 27, [23, 24, 25]), 12420),
  { type: "huyhieu", big: "MỚI RA LÒ", small: "hôm nay", at: at(18), startMs: at(18) - 20, endMs: 12420, x: 210, y: 470 },
  pd(w(30, 32), w(33, 35, [33, 34, 35]), at(36) - 40),
  pd(w(36, 41), w(42, 45, [42, 43]), T2),
  dai(T2),
  { type: "the", startMs: at(46) - 20, endMs: T3, rows: [
    { t: "Nuôi chuẩn", hand: "9 tháng – 1 năm", at: at(46) },
    { t: "Thịt vừa đủ", hand: "độ dai", at: at(61) },
    { t: "Không nhão,", hand: "da giòn", at: at(66) },
  ] },
  { type: "so", num: "9 tháng", label: "cho đến 1 năm", at: at(51), startMs: at(51) - 20, endMs: 22250, x: 540, y: 200, size: 180 },
  dai(T3),
  pd(w(73, 79), w(80, 83, [82, 83]), at(84) - 40),
  pd(w(84, 86), w(87, 92, [91, 92]), at(94) - 40),
  { type: "thanh", gold: "Hưng Yên", text: "đặc sản quê hương", at: at(91), startMs: at(91) - 20, endMs: 34700 },
  pd(w(94, 98), w(99, 103, [99, 100]), at(104) - 60),
  pd(w(104, 107), w(108, 110, [109, 110]), at(112) - 40),
  { type: "nut", text: "Liên hệ em Sơn ngay", at: at(108), startMs: at(108) - 20, endMs: DUR + 400 },
  pd([...w(112, 115)], w(116, 122, [118, 119]).filter((x) => x.t !== "những"), DUR + 400),
];
const shots = [
  { startMs: 0, endMs: T1, from: 1, to: 1.07, ox: 50, oy: 52 },
  { startMs: T1, endMs: 12600, from: 1.12, to: 1.02, ox: 62, oy: 46 },
  { startMs: 12600, endMs: T2, from: 1.02, to: 1.1, ox: 55, oy: 46 },
  { startMs: T2, endMs: 22300, from: 1, to: 1.08, ox: 45, oy: 50 },
  { startMs: 22300, endMs: at(64), from: 1.1, to: 1.14, ox: 45, oy: 48 },
  { startMs: at(64), endMs: T3, from: 1.42, to: 1.5, ox: 18, oy: 40 }, // cận con gà
  { startMs: T3, endMs: 34800, from: 1.02, to: 1.1, ox: 50, oy: 47 },
  { startMs: 34800, endMs: DUR + 500, from: 1.1, to: 1.2, ox: 45, oy: 45 },
];
const base = { source: "inputs/ga-dong-tao/src.mp4", fps: 60, durationMs: DUR, voiceVolume: 0.5, sfxVolume: 0.21, sfxKit: "d", extraSfx: [{ ms: at(64), n: "blast", vol: 0.6 }], shots };
fs.writeFileSync(`${D}/plan.json`, JSON.stringify({ plan: { ...base, cues } }, null, 1));
const words = [...W.slice(0, 11), ...g, ...W.slice(12)];
fs.writeFileSync(`${D}/plan-chay-chu.json`, JSON.stringify({ plan: { ...base, cues: cues.filter((c) => c.type !== "pd"), words, wordsY: 1235, accentRe: "^(gà|đông|tảo,?|36|chuẩn|gốc|9|tháng|năm,?|dai|giòn\\.?|sơn|hưng|yên|đặc|sản)$" } }, null, 1));
console.log(cues.length, "cue,", words.length, "tu");
