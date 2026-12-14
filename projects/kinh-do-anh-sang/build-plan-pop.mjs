// Plan CgPopEdit (mau "Chuyen Gia Pop" bo cam, KHONG tach nen) — can lien ke Kinh Do Anh Sang, Vinhomes Ocean Park 2.
// Chu khong lo dat o khoang troi tren dau (y~90), phu de cam o mat duong duoi chan (y~1360).
// Dung: node projects/kinh-do-anh-sang/build-plan-pop.mjs -> pop-plan.json + pop-plan-chay-chu.json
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
const W = (a, b) => words.slice(a, b + 1).map((w) => ({ t: clean(w.text), at: w.startMs }));
const cap = (sm, bg, s, e, y) => ({ type: "cap", startMs: Math.max(0, s), endMs: e, ...(sm ? { small: W(...sm) } : {}), big: W(...bg), ...(y ? { y } : {}) });
const kl = (lines, at, s, e, y) => ({ type: "kl", startMs: Math.max(0, s), endMs: e, lines, at, ...(y ? { y } : {}) });

const cues = [
  // Hook
  kl(["9 tỷ"], T(2), 0, E(15)),
  cap([4, 8], [9, 14], T(4) - 150, E(15)),
  cap([15, 17], [18, 21], T(15) - 60, E(28)),
  cap([28, 33], [43, 46], T(28) - 60, E(47)),
  // Thong so
  kl(["75m²"], T(50), T(47) - 60, E(63)),
  { type: "kinh", startMs: T(47) - 60, endMs: E(63), title: "Căn liền kề", rows: [{ t: "Diện tích 75m²", at: T(50) }, { t: "4 tầng + 1 tum", at: T(58) }] },
  kl(["Hầm đỗ xe"], T(69), T(63) - 60, E(72)),
  cap([63, 67], [68, 71], T(63) - 60, E(72)),
  // Loi ich ham do xe
  cap([79, 82], [89, 92], T(72) - 60, E(93)),
  cap([93, 95], [96, 102], T(93) - 60, E(103)),
  { type: "dt", startMs: T(103) - 60, endMs: E(129), title: "Cư dân Ocean Park 1", msgs: [{ t: "Hôm nay lại đỗ xe xa quá 😩", at: T(113) }, { t: "Đi bộ mỏi cả chân…", at: T(119) }, { t: "Vất vả và khổ sở!", at: T(121), ai: true }] },
  cap([129, 132], [133, 138], T(129) - 60, E(139)),
  kl(["Nhận diện"], T(145), T(139) - 60, E(156)),
  cap([143, 148], [153, 155], T(139) - 60, E(156)),
  cap([169, 176], [179, 183], T(156) - 60, E(189)),
  { type: "tia", startMs: T(179) - 100, endMs: E(189), at: T(179) },
  cap([189, 195], [196, 197], T(189) - 60, E(199)),
  // Ket noi
  { type: "kinh", startMs: T(199) - 60, endMs: E(212), title: "Đi thẳng ra", rows: [{ t: "Chung cư", at: T(207) }, { t: "Vincom Mega Mall", at: T(210) }] },
  kl(["20m"], T(216), T(212) - 60, E(220)),
  cap([212, 215], [217, 219], T(212) - 60, E(220)),
  cap([220, 222], [223, 227], T(220) - 60, E(233)),
  kl(["30m+"], T(248), T(237) - 60, E(249)),
  cap([237, 239], [240, 243], T(237) - 60, E(244)),
  cap([244, 245], [246, 248], T(244) - 60, E(249)),
  cap([253, 255], [269, 272], T(249) - 60, E(273)),
  // Gia + khan hiem
  cap([282, 285], [286, 290], T(273) - 60, E(291)),
  { type: "trang", startMs: T(291) - 60, endMs: E(302), small: "đang giao dịch với giá", smallAt: T(291), big: "hơn 20 tỷ", at: T(298) },
  kl(["Duy nhất"], T(307), T(302) - 60, E(323)),
  cap([302, 304], [305, 308], T(302) - 60, E(323)),
  { type: "tia", startMs: T(305) - 100, endMs: E(323), at: T(305) },
  cap([323, 324], [325, 325], T(323) - 60, E(326)),
  { type: "kinh", startMs: T(326) - 60, endMs: E(347), title: "Thanh toán", rows: [{ t: "Áp voucher", at: T(333) }, { t: "Đủ chương trình CĐT", at: T(341) }] },
  kl(["9 tỷ"], T(350), T(347) - 60, E(362)),
  cap([347, 349], [350, 353], T(347) - 60, E(362)),
  // CTA
  cap([369, 374], [375, 379], T(362) - 60, E(380)),
  cap([380, 383], [386, 389], T(380) - 60, E(390)),
  { type: "tk", startMs: T(390) - 60, endMs: END, text: "Em Sơn – liền kề Kinh Đô Ánh Sáng", at: T(391), y: 1360 },
];
const OVERLAP = 200;
for (const c of cues) if (c.endMs < END) c.endMs = Math.min(END, c.endMs + 40 + OVERLAP);
const head = fs.existsSync("work/mau5/head.json") ? JSON.parse(fs.readFileSync("work/mau5/head.json", "utf8")) : undefined;
const plan = { source: "inputs/mau5/hq1080.mp4", fps: 60, durationMs: END, sfx: true, sfxVolume: 0.6, ...(head ? { head } : {}), cues };
fs.writeFileSync(`${dir}/pop-plan.json`, JSON.stringify({ plan }));
const wbw = words.map((w) => ({ ...w, text: clean(w.text) }));
fs.writeFileSync(`${dir}/pop-plan-chay-chu.json`, JSON.stringify({ plan: { ...plan, words: wbw, wordsY: 1660, wordsOutline: 6, accentRe: "^(9|20|tỷ|Kinh|Đô|Ánh|Sáng|Vinhomes|Ocean|Park|hầm|75m²|voucher|Sơn|20m|30m)$" } }));
console.log(cues.length, "cue", head ? `head ${head.length}` : "chua co head");
