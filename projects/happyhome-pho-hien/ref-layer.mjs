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
  it("list", 87.2, 91.2, { title: "Tiện ích lân cận", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Bệnh viện", at: 0.5 }, { text: "Đại học", at: 1.6 }, { text: "Trung tâm hành chính", at: 2.4 }], why: "liet ke" }),
  sp(109.6, 112.6, "Nguồn khách dồi dào", "10.000+ CƯ DÂN", 110.6, { why: "so chot" }),
  sp(117.3, 120.6, "Chuẩn sống Vinhomes", "30 TIỆN ÍCH", 119.4, { why: "so chot" }),
  it("list", 120.7, 125.0, { title: "Tiện ích nội khu", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Trường học", at: 0.2 }, { text: "Bệnh viện", at: 1.0 }, { text: "Sân chơi · Bể bơi", at: 1.7 }, { text: "Sân pickleball", at: 2.8 }], why: "liet ke tien ich" }),
  sp(131.1, 133.4, "Tài chính từ", "4,5 – 10 TỶ", 131.6, { why: "so chot" }),
];

// khoi huyvid: w(chu, kieu, mau, xuong dong, giay noi tuyet doi) -> at tuong doi
const W = (text, kind, color, br, t) => ({ text, kind, color, br, t });
const huy = (a, b, x, y, align, ws, why) => ({ type: "huy", startMs: ms(a), endMs: ms(b), x, y, align, why, words: ws.map(({ t, ...r }) => ({ ...r, at: +Math.max(0, t - a).toFixed(2) })) });
const cond = (a, b, main, script, mainT, scriptT, why) => ({ type: "cond", startMs: ms(a), endMs: ms(b), main, script, y: 1130, mainAt: +(mainT - a).toFixed(2), scriptAt: +(scriptT - a).toFixed(2), why });
const mix = [
  huy(0.4, 4.2, 540, 60, "center", [W("đây là dự án", "lead", "white", false, 0.4), W("cuối cùng", "serif", "orange", true, 0.9), W("của chủ đầu tư Vinhomes", "small", "white", true, 1.7)], "hook, mat can - chu tren tran"),
  huy(6.3, 9.2, 540, 90, "center", [W("đón đầu hơn", "lead", "white", false, 6.3), W("10 vạn", "serif", "orange", true, 7.3), W("cư dân", "bold", "white", true, 7.8)], "quy mo"),
  cond(30.1, 33.5, "VINHOMES", "chủ đầu tư", 32.2, 30.7, "chu dau tu"),
  cond(69.4, 73.4, "TẦNG TRỆT", "kinh doanh", 69.4, 71.1, "cong nang tang 1"),
  cond(73.5, 76.3, "3 TẦNG TRÊN", "không gian sống", 73.6, 74.4, "cong nang tang tren"),
  huy(96.7, 100.4, 540, 70, "center", [W("bình thường", "small", "white", false, 96.7), W("khách mua", "lead", "white", true, 97.9), W("liền kề", "serif", "orange", true, 98.3), W("luôn hỏi", "small", "white", true, 100.3)], "dan cau hoi"),
  huy(107.2, 109.5, 540, 70, "center", [W("với", "small", "white", false, 107.2), W("4.400", "serif", "orange", true, 107.5), W("căn nhà ở xã hội", "bold", "white", true, 108.4)], "nguon cau"),
  huy(112.7, 115.5, 540, 70, "center", [W("nguồn khách", "lead", "white", false, 112.7), W("dồi dào", "serif", "orange", true, 113.3), W("cho anh chị kinh doanh", "small", "white", true, 114.0)], "loi ich"),
  huy(125.1, 131.0, 540, 120, "center", [W("em Sơn nhắc lại", "small", "white", false, 125.9), W("anh chị đang có", "lead", "white", true, 128.2), W("voucher", "serif", "orange", true, 129.1), W("30%", "bold", "orange", false, 129.1)], "goi dung doi tuong"),
  huy(9.4, 11.4, 70, 110, "left", [W("đến với", "lead", "white", false, 9.4), W("Happy Home", "bold", "white", true, 9.6), W("Phố Hiến", "bold", "orange", false, 9.85), W("cùng em Sơn", "small", "white", true, 10.3), W("khám phá", "serif", "orange", true, 10.9)], "ten du an, co mat"),
  cond(26.8, 30.0, "303 CĂN", "Bộ sưu tập", 27.6, 27.0, "cau dat tren canh tram"),
  huy(55.6, 59.5, 540, 120, "center", [W("toàn bộ dự án", "lead", "white", false, 55.6), W("31 hecta", "serif", "orange", true, 56.0), W("trong đó", "small", "white", true, 56.9), W("4.400 căn NOXH", "bold", "white", false, 57.5)], "so lieu, co mat"),
  huy(59.6, 62.3, 540, 120, "center", [W("nhưng đặc biệt chỉ có", "lead", "white", false, 59.6), W("303 căn", "serif", "orange", true, 61.0), W("liền kề", "bold", "white", true, 61.7)], "khan hiem"),
  cond(76.4, 80.3, "AN CƯ + KINH DOANH", "1 căn nhà, 2 giá trị", 78.4, 76.5, "loi ich cot loi"),
  huy(82.3, 86.4, 540, 130, "center", [W("kết nối", "lead", "white", false, 82.4), W("TP Hưng Yên", "bold", "white", false, 83.0), W("chỉ", "small", "white", true, 83.8), W("10 phút", "serif", "orange", false, 84.5)], "vi tri"),
  huy(93.0, 96.6, 540, 130, "center", [W("cạnh dự án", "lead", "white", false, 93.0), W("sẽ có 2 phân khu", "small", "white", true, 93.4), W("Học viện", "serif", "orange", true, 94.6), W("An Ninh", "bold", "white", true, 95.2)], "diem cong"),
  huy(100.5, 103.9, 540, 70, "center", [W("ai sẽ là", "lead", "white", false, 100.9), W("khách mua?", "serif", "orange", true, 101.4)], "cau hoi"),
  huy(104.0, 107.0, 540, 70, "center", [W("anh chị", "lead", "white", false, 104.2), W("khỏi lo", "serif", "orange", true, 104.7), W("vấn đề đấy", "small", "white", true, 105.0)], "tra loi"),
  huy(133.5, 136.6, 540, 130, "center", [W("liên hệ trực tiếp", "lead", "white", false, 134.1), W("em Sơn", "serif", "orange", true, 135.3), W("ngay", "small", "white", false, 135.6)], "CTA"),
];
// PHU DE CHAY CHU doan ke ve Pho Hien (0:40-0:54) - go tung ky tu + tieng phim
const SUBS = [[40.75, "Người xưa có câu"], [41.8, "thứ nhất Kinh Kỳ"], [42.78, "thứ nhì Phố Hiến"], [43.91, "Phố Hiến từng là"], [44.89, "thương cảng sầm uất"], [45.86, "bậc nhất Đàng Ngoài"], [47.0, "Hôm nay tinh thần"], [47.7, "giao thương ấy"], [48.37, "được đánh thức"], [49.2, "trên chính mảnh đất này"], [50.69, "Với những dãy phố"], [51.74, "mang tên Thương Cảng"], [52.63, "và Thịnh Vượng"]];
const subs = { y: 1150, size: 76, items: SUBS.map(([t, text], i) => ({ text, startMs: ms(t), endMs: ms(i + 1 < SUBS.length ? SUBS[i + 1][0] : 53.85) })) };
const mixSfx = mix.flatMap((m) => {
  const a = m.startMs / 1000;
  if (m.type === "cond") return [[a + m.scriptAt, "pack/tt-bubble"], [a + m.mainAt, "pack/tt-cyber"]]; // SFX bo TikTok tongkronganclipper
  const key = m.words.find((w) => w.kind === "serif");
  return [[a + m.words[0].at, "pack/tt-select"], ...(key ? [[a + key.at, "pack/tt-cyber"]] : [])];
}).map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 0.9, why: "chu phoi" }));
// moi tu cua khoi huyvid hien ra = 1 tieng phim (Keyboard typing, bo tongkronganclipper)
const keySfx = mix.filter((m) => m.type === "huy").flatMap((m, j) => m.words.slice(1).filter((w) => w.kind !== "serif").map((w, i) => ({ atMs: m.startMs + ms(w.at), sfx: `pack/ty${((j * 5 + i) % 16) + 1}`, volume: 0.6, why: "phim moi tu" })));
mixSfx.push(...keySfx);

// [NGUOI DUNG 12/2026] SFX lay tu video TikTok @tongkronganclipper.br (bo SFX sach): Cyber/Select/Keyboard/Text bubble/Clock
const REMAP = { "pack/correct-jewel": "pack/tt-cyber", "pack/pop-bells-sang": "pack/tt-select", "pack/ui-notification": "pack/tt-bubble", "pack/ui-error": "pack/tt-clock" };
// canh giai thich voucher (b-roll "hhVoucher" 15.2s): SFX theo nhip
const sceneSfx = [[16.2, "pack/tt-select"], [19.85, "pack/tt-cyber"], [21.8, "pack/tt-select"], [22.8, "pack/tt-clock"], [25.1, "pack/tt-select"]].map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 1, why: "canh voucher" }));
const sfx = [...autoSfx({ items, segments: [] }).map((c) => ({ ...c, sfx: REMAP[c.sfx] ?? c.sfx })), ...sceneSfx, ...mixSfx].sort((a, b) => a.atMs - b.atMs);
fs.writeFileSync(new URL("./ref-layer.json", import.meta.url), JSON.stringify({ items, sfx, reveal: REVEAL, mix, subs }, null, 1));
const missing = [...new Set([...sfx.map((c) => c.sfx), ...REVEAL.keyFiles])].filter((n) => !fs.existsSync(`public/sfx/${n}.wav`));
console.log(`ref-layer: ${items.length} khoi chu, ${sfx.length} SFX${missing.length ? ` | THIEU ${missing.length} file SFX pack` : ""}`);
