#!/usr/bin/env node
// Lop chu + SFX theo skill reference-video-edit-thinking ("chuyen gia") cho Happy Home Pho Hien.
// Truc thoi gian = video goc (khong cat). Canh tram kin giu nguyen (build_plan.py).
// Chay o goc repo: node projects/happyhome-pho-hien/ref-layer.mjs  -> projects/happyhome-pho-hien/ref-layer.json
import fs from "node:fs";
import { autoSfx, REVEAL } from "../../scripts/refedit/finalize-plan.mjs";

const ms = (s) => Math.round(s * 1000);
const it = (type, a, b, o) => ({ type, startMs: ms(a), endMs: ms(b), ...o });
const sp = (a, b, setup, punch, punchT, o = {}) => it("setupPunch", a, b, { setup, punch, setupAt: 0, punchAt: +(punchT - a).toFixed(2), ...o });

const items = [
  // --- lo mat 0-11s: chu tren nguc (khong de mat)
  sp(4.3, 7.2, "Dùng voucher", "30%", 4.75, { why: "moc cau: uu dai" }),
  sp(9.2, 11.4, "Cùng em Sơn khám phá", "HAPPY HOME PHỐ HIẾN", 9.6, { why: "ten du an" }),
  // --- canh tram kin
  sp(26.8, 30.0, "Bộ sưu tập", "303 NHÀ PHỐ", 27.6, { why: "san pham" }),
  it("list", 34.4, 40.7, { title: "Mốc dự án", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Khởi công 12/2025", at: 0.4 }, { text: "Ra mắt 18/11", at: 4.9 }], why: "2 moc thoi gian -> danh sach duoi anh" }),
  sp(41.5, 44.2, "Thứ nhất Kinh Kỳ", "THỨ NHÌ PHỐ HIẾN", 42.8, { why: "cau ca dao = dinh cam xuc" }),
  // --- lo mat 54-62s (canh dep): danh sach o nguc, mat o tren
  it("list", 55.6, 62.3, { title: "Toàn dự án", titleAt: 0, layout: "stack", y: 0.6, items: [{ text: "31 ha", at: 0.4 }, { text: "4.400 căn NOXH", at: 1.9 }, { text: "Chỉ 303 căn liền kề", at: 5.3 }], why: "chuoi 3 so lieu -> danh sach" }),
  it("list", 63.4, 69.3, { title: "Mỗi căn liền kề", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Cao 4 tầng", at: 0.2 }, { text: "Sàn 233 m²", at: 2.0 }, { text: "Đất 70 m²", at: 4.3 }], why: "thong so can -> danh sach duoi anh" }),
  sp(76.4, 80.3, "1 căn nhà, 2 giá trị", "AN CƯ + KINH DOANH", 78.4, { why: "loi ich cot loi" }),
  sp(82.3, 86.4, "Kết nối TP Hưng Yên", "CHỈ 10 PHÚT", 84.4, { why: "vi tri" }),
  it("list", 87.2, 91.2, { title: "Tiện ích lân cận", titleAt: 0, layout: "stack", y: 0.62, items: [{ text: "Bệnh viện", at: 0.5 }, { text: "Đại học", at: 1.6 }, { text: "Trung tâm hành chính", at: 2.4 }], why: "liet ke 3 tien ich" }),
  sp(93.0, 96.6, "Cạnh dự án", "HỌC VIỆN AN NINH", 94.6, { why: "diem cong lon" }),
  it("pills", 100.5, 105.8, { pills: [{ text: "Ai sẽ là khách mua?", at: 0.2 }, { text: "Khỏi lo đầu ra!", at: 2.4 }], why: "cau hoi cua nha dau tu -> the kinh" }),
  sp(109.6, 112.6, "Nguồn khách dồi dào", "10.000+ CƯ DÂN", 110.6, { why: "con so thuyet phuc" }),
  sp(117.3, 120.6, "Chuẩn sống Vinhomes", "30 TIỆN ÍCH", 119.4, { why: "tien ich" }),
  // --- lo mat cuoi: CTA
  sp(131.1, 133.4, "Tài chính từ", "4,5 – 10 TỶ", 131.6, { why: "khung gia" }),
  sp(133.5, 136.6, "Liên hệ trực tiếp", "EM SƠN", 135.3, { why: "CTA" }),
];

// [NGUOI DUNG 12/2026] SFX lay tu video TikTok @tongkronganclipper.br (bo SFX sach): Cyber/Select/Keyboard/Text bubble/Clock
const REMAP = { "pack/correct-jewel": "pack/tt-cyber", "pack/pop-bells-sang": "pack/tt-select", "pack/ui-notification": "pack/tt-bubble", "pack/ui-error": "pack/tt-clock" };
// canh giai thich voucher (b-roll "hhVoucher" 15.2s): SFX theo nhip
const sceneSfx = [[16.2, "pack/tt-select"], [19.85, "pack/tt-cyber"], [21.8, "pack/tt-select"], [22.8, "pack/tt-clock"], [25.1, "pack/tt-select"]].map(([t, n]) => ({ atMs: ms(t), sfx: n, volume: 1, why: "canh voucher" }));
const sfx = [...autoSfx({ items, segments: [] }).map((c) => ({ ...c, sfx: REMAP[c.sfx] ?? c.sfx })), ...sceneSfx].sort((a, b) => a.atMs - b.atMs);
fs.writeFileSync(new URL("./ref-layer.json", import.meta.url), JSON.stringify({ items, sfx, reveal: REVEAL }, null, 1));
const missing = [...new Set([...sfx.map((c) => c.sfx), ...REVEAL.keyFiles])].filter((n) => !fs.existsSync(`public/sfx/${n}.wav`));
console.log(`ref-layer: ${items.length} khoi chu, ${sfx.length} SFX${missing.length ? ` | THIEU ${missing.length} file SFX pack` : ""}`);
