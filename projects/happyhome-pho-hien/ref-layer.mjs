#!/usr/bin/env node
// Lop chu + SFX theo skill reference-video-edit-thinking ("chuyen gia") cho Happy Home Pho Hien.
// Truc thoi gian = video goc (khong cat). Canh tram kin giu nguyen (build_plan.py).
// Chay o goc repo: node projects/happyhome-pho-hien/ref-layer.mjs  -> projects/happyhome-pho-hien/ref-layer.json
import fs from "node:fs";
import { autoSfx, REVEAL } from "../../scripts/refedit/finalize-plan.mjs";

const ms = (s) => Math.round(s * 1000);
const it = (type, a, b, o) => ({ type, startMs: ms(a), endMs: ms(b), ...o });
const sp = (a, b, setup, punch, punchT, o = {}) => it("setupPunch", a, b, { setup, punch, setupAt: 0, punchAt: +(punchT - a).toFixed(2), ...o });

// PHOI 3 KIEU (nguoi dung 12/2026): chuyen gia (so chot) + huyvid (khoi tren dau khi co mat) + lopphovlog (cau dat tren canh tram)
const items = [
  sp(4.3, 7.2, "Dùng voucher", "30%", 4.75, { why: "so chot -> chuyen gia" }),
  it("list", 34.4, 40.7, { title: "Mốc dự án", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Khởi công 12/2025", at: 0.4 }, { text: "Ra mắt 18/11", at: 4.9 }], why: "thong so -> danh sach" }),
  it("list", 63.4, 69.3, { title: "Mỗi căn liền kề", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Cao 4 tầng", at: 0.2 }, { text: "Sàn 233 m²", at: 2.0 }, { text: "Đất 70 m²", at: 4.3 }], why: "thong so -> danh sach" }),
  sp(109.6, 112.6, "Nguồn khách dồi dào", "10.000+ CƯ DÂN", 110.6, { why: "so chot" }),
  sp(117.3, 120.6, "Chuẩn sống Vinhomes", "30 TIỆN ÍCH", 119.4, { why: "so chot" }),
  sp(131.1, 133.4, "Tài chính từ", "4,5 – 10 TỶ", 131.6, { why: "so chot" }),
];

// khoi huyvid: w(chu, kieu, mau, xuong dong, giay noi tuyet doi) -> at tuong doi
const W = (text, kind, color, br, t, size) => ({ text, kind, color, br, t, ...(size ? { size } : {}) });
const huy = (a, b, x, y, align, ws, why, o = {}) => ({ type: "huy", startMs: ms(a), endMs: ms(b), x, y, align, why, words: ws.map(({ t, ...r }) => ({ ...r, at: +Math.max(0, t - a).toFixed(2), ...(o.soft ? { dur: 0.5 } : {}) })), ...o });
const cond = (a, b, main, script, mainT, scriptT, why, o = {}) => ({ type: "cond", startMs: ms(a), endMs: ms(b), main, script, y: 1110, mainAt: +(mainT - a).toFixed(2), scriptAt: +(scriptT - a).toFixed(2), why, ...o });
// so do tu duy (tien ich): o trung tam + cac nhanh hien theo loi noi
const mind = (a, b, center, nodes, y, why) => ({ type: "mind", startMs: ms(a), endMs: ms(b), center, y, why, nodes: nodes.map(([text, t]) => ({ text, at: +(t - a).toFixed(2) })) });
// DOAN KE VE PHO HIEN (0:40-0:54): 4 khoi chu, tung tu troi len nhe nhang (dur 0.5s), dat duoi khung anh
const soft = { soft: true, width: 1000 };
const phoHien = [
  huy(40.75, 43.85, 540, 1040, "center", [W("Người xưa có câu", "small", "white", false, 40.8), W("thứ nhất Kinh Kỳ", "serif", "white", true, 41.85, 92), W("thứ nhì Phố Hiến", "serif", "orange", true, 42.83, 92)], "ca dao", soft),
  huy(43.9, 46.95, 540, 1040, "center", [W("Phố Hiến từng là", "small", "white", false, 43.96), W("thương cảng sầm uất", "serif", "orange", true, 44.94, 86), W("bậc nhất Đàng Ngoài", "lead", "white", true, 45.91, 56)], "thuong cang", soft),
  huy(47.0, 50.65, 540, 1040, "center", [W("hôm nay tinh thần", "small", "white", false, 47.06), W("giao thương", "serif", "orange", true, 47.76, 110), W("được đánh thức", "lead", "white", true, 48.42, 56), W("trên chính mảnh đất này", "small", "white", true, 49.26)], "danh thuc", soft),
  huy(50.7, 53.85, 540, 1040, "center", [W("với những dãy phố mang tên", "small", "white", false, 50.74), W("Thương Cảng", "serif", "orange", true, 51.95, 104), W("& Thịnh Vượng", "serif", "white", true, 52.8, 104)], "ten pho", soft),
];
const mix = [
  huy(115.6, 117.25, 540, 70, "center", [W("khi sống tại đây", "small", "white", false, 115.6), W("anh chị được", "lead", "white", true, 116.8)], "mat do: dan vao 30 tien ich"),
  ...phoHien,
  mind(87.2, 91.2, "Tiện ích lân cận", [["Bệnh viện", 87.7], ["Đại học", 88.8], ["TT hành chính", 89.6]], 1350, "lien ket tien ich -> so do"),
  mind(120.7, 125.0, "30 tiện ích", [["Trường học", 120.9], ["Bệnh viện", 121.7], ["Sân chơi", 122.4], ["Bể bơi", 123.0], ["Pickleball", 123.5]], 1400, "tien ich noi khu -> so do"),
  huy(0.4, 4.2, 540, 60, "center", [W("đây là dự án", "lead", "white", false, 0.4), W("cuối cùng", "serif", "orange", true, 0.9), W("của chủ đầu tư Vinhomes", "small", "white", true, 1.7)], "hook, mat can - chu tren tran"),
  huy(6.3, 9.2, 540, 90, "center", [W("đón đầu hơn", "lead", "white", false, 6.3), W("10 vạn", "serif", "orange", true, 7.3), W("cư dân", "bold", "white", true, 7.8)], "quy mo"),
  cond(30.1, 33.5, "VINHOMES", "chủ đầu tư", 32.2, 30.7, "chu dau tu", { font: "wide" }),
  cond(69.4, 73.4, "TẦNG TRỆT", "kinh doanh", 69.4, 71.1, "cong nang tang 1", { font: "slant", scriptPos: "above" }),
  cond(73.5, 76.3, "3 TẦNG TRÊN", "không gian sống", 73.6, 74.4, "cong nang tang tren", { font: "bebas" }),
  huy(96.7, 101.1, 540, 70, "center", [W("bình thường", "small", "white", false, 96.7), W("khách mua", "lead", "white", true, 97.9), W("liền kề", "serif", "orange", true, 98.3), W("luôn hỏi", "bold", "orange", true, 99.9)], "doi lap: LUON HOI <-> khoi lo"),
  huy(107.2, 109.5, 540, 70, "center", [W("với", "small", "white", false, 107.2), W("4.400", "serif", "orange", true, 107.5), W("căn nhà ở xã hội", "bold", "white", true, 108.4)], "nguon cau"),
  huy(112.7, 115.5, 540, 70, "center", [W("nguồn khách", "lead", "white", false, 112.7), W("dồi dào", "serif", "orange", true, 113.3), W("cho anh chị kinh doanh", "small", "white", true, 114.0)], "loi ich"),
  huy(125.1, 131.0, 540, 120, "center", [W("em Sơn nhắc lại", "small", "white", false, 125.9), W("anh chị đang có", "lead", "white", true, 128.2), W("voucher", "serif", "orange", true, 129.1, 195), W("30%", "bold", "orange", false, 129.1)], "goi dung doi tuong"),
  huy(9.4, 11.4, 70, 110, "left", [W("đến với", "lead", "white", false, 9.4), W("Happy Home", "bold", "white", true, 9.6), W("Phố Hiến", "bold", "orange", false, 9.85), W("cùng em Sơn", "small", "white", true, 10.3), W("khám phá", "serif", "orange", true, 10.9)], "ten du an, co mat"),
  cond(26.8, 30.0, "303 CĂN", "Bộ sưu tập", 27.6, 27.0, "cau dat tren canh tram", { font: "tall" }),
  huy(55.6, 59.5, 540, 120, "center", [W("toàn bộ dự án", "lead", "white", false, 55.6), W("31 hecta", "serif", "orange", true, 56.0), W("trong đó", "small", "white", true, 56.9), W("4.400 căn NOXH", "bold", "white", false, 57.5)], "so lieu, co mat"),
  huy(59.6, 62.3, 540, 120, "center", [W("nhưng đặc biệt chỉ có", "lead", "white", false, 59.6), W("303 căn", "serif", "orange", true, 61.0), W("liền kề", "bold", "white", true, 61.7)], "khan hiem"),
  cond(76.4, 80.3, "AN CƯ + KINH DOANH", "1 căn nhà, 2 giá trị", 78.4, 76.5, "loi ich cot loi", { font: "impact" }),
  huy(82.3, 86.4, 540, 130, "center", [W("kết nối", "lead", "white", false, 82.4), W("TP Hưng Yên", "bold", "white", false, 83.0), W("chỉ", "small", "white", true, 83.8), W("", "clock", "white", false, 84.4), W("10 phút", "serif", "orange", false, 84.5)], "vi tri + dong ho minh hoa nghia"),
  huy(91.25, 93.3, 540, 130, "center", [W("đặc biệt hơn nữa", "lead", "white", false, 91.25), W("cạnh dự án", "serif", "orange", true, 91.7, 120)], "mat do: lap quang trong"),
  huy(93.35, 96.6, 540, 130, "center", [W("sẽ có 2 phân khu", "small", "white", false, 93.4), W("Học viện", "serif", "orange", true, 94.6), W("An Ninh", "bold", "white", true, 95.2)], "diem cong"),
  huy(101.15, 102.35, 540, 70, "center", [W("ai sẽ là", "lead", "white", false, 100.9), W("khách mua?", "serif", "orange", true, 101.4)], "cau hoi"),
  huy(102.4, 107.0, 540, 70, "center", [W("nhưng đến với Phố Hiến", "small", "white", false, 102.4), W("anh chị", "lead", "white", true, 104.2), W("khỏi lo", "serif", "orange", true, 104.7), W("vấn đề đấy", "small", "white", true, 105.0)], "tra loi"),
  huy(133.5, 136.6, 540, 130, "center", [W("liên hệ trực tiếp", "lead", "white", false, 134.1), W("em Sơn", "serif", "orange", true, 135.3), W("ngay", "small", "white", false, 135.6)], "CTA"),
];
// PHU DE CHAY CHU doan ke ve Pho Hien (0:40-0:54) - go tung ky tu + tieng phim
const subs = { y: 0, items: [] }; // [12/2026] bo phu de go phim -> khoi chu nhe nhang (pho)
const mixSfx = mix.filter((m) => !m.soft).flatMap((m) => {
  const a = m.startMs / 1000;
  if (m.type === "mind") return [[a, "pack/tt-cyber"], ...m.nodes.map((nd) => [a + nd.at + 0.1, "pack/tt-select"])];
  if (m.type === "cond") return [[a + m.scriptAt, "pack/tt-bubble"], [a + m.mainAt, "pack/tt-cyber"]]; // SFX bo TikTok tongkronganclipper
  const key = m.words.find((w) => w.kind === "serif");
  return [[a + m.words[0].at, "pack/tt-select"], ...(key ? [[a + key.at, "pack/tt-cyber"]] : [])];
}).map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 0.9, why: "chu phoi" }));
// moi tu cua khoi huyvid hien ra = 1 tieng phim (Keyboard typing, bo tongkronganclipper)
const keySfx = mix.filter((m) => m.type === "huy" && !m.soft).flatMap((m, j) => m.words.slice(1).filter((w) => w.kind !== "serif").map((w, i) => ({ atMs: m.startMs + ms(w.at), sfx: `pack/ty${((j * 5 + i) % 16) + 1}`, volume: 0.6, why: "phim moi tu" })));
mixSfx.push(...keySfx);
// [NGUOI DUNG 12/2026] doan ke Pho Hien (40.7-53.9s): KHONG SFX chu de nguoi nghe cam xuc
// mixSfx.push(...phoHien.flatMap((m) => m.words.filter((w, i) => i === 0 || w.br).map((w) => ({ atMs: m.startMs + ms(w.at), sfx: "pack/tt-select", volume: 0.55, why: "pho hien nhe" }))));

// [NGUOI DUNG 12/2026] SFX lay tu video TikTok @tongkronganclipper.br (bo SFX sach): Cyber/Select/Keyboard/Text bubble/Clock
const REMAP = { "pack/correct-jewel": "pack/tt-cyber", "pack/pop-bells-sang": "pack/tt-select", "pack/ui-notification": "pack/tt-bubble", "pack/ui-error": "pack/tt-clock" };
// canh giai thich voucher (b-roll "hhVoucher" 15.2s): SFX theo nhip
const sceneSfx = [[16.2, "pack/tt-select"], [19.85, "pack/tt-cyber"], [21.8, "pack/tt-select"], [22.8, "pack/tt-clock"], [25.1, "pack/tt-select"]].map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 1, why: "canh voucher" }));
const QUIET = [40700, 53900]; // doan ke Pho Hien: im SFX
const sfx = [...autoSfx({ items, segments: [] }).map((c) => ({ ...c, sfx: REMAP[c.sfx] ?? c.sfx })), ...sceneSfx, ...mixSfx].filter((c) => c.atMs < QUIET[0] || c.atMs > QUIET[1]).sort((a, b) => a.atMs - b.atMs);
// [NGUOI DUNG 12/2026] SFX hoi to -> giam ~6 dB toan bo (x0.5), tieng phim go 0.45 -> 0.3
for (const c of sfx) c.volume = +((c.volume ?? 1) * 0.5).toFixed(2);
REVEAL.keyVolume = 0.3;
fs.writeFileSync(new URL("./ref-layer.json", import.meta.url), JSON.stringify({ items, sfx, reveal: REVEAL, mix, subs }, null, 1));
const missing = [...new Set([...sfx.map((c) => c.sfx), ...REVEAL.keyFiles])].filter((n) => !fs.existsSync(`public/sfx/${n}.wav`));
console.log(`ref-layer: ${items.length} khoi chu, ${sfx.length} SFX${missing.length ? ` | THIEU ${missing.length} file SFX pack` : ""}`);
